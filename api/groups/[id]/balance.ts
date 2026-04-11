import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate, requireGroupMember } from "../../_lib/auth"
import { prisma } from "../../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)
    const groupId = req.query.id as string
    await requireGroupMember(user.id, groupId)

    const { playerIds } = req.body || {}
    if (!playerIds?.length) return res.status(400).json({ message: "playerIds requis" })

    // Get stats for selected players
    const matchIds = await prisma.match.findMany({
      where: { groupId, status: "VOTING_CLOSED" },
      select: { id: true },
    })

    const players = await Promise.all(
      playerIds.map(async (userId: string) => {
        const userData = await prisma.user.findUnique({
          where: { id: userId },
          select: { id: true, email: true, name: true, nickname: true, avatarUrl: true },
        })

        const ratings = await prisma.rating.findMany({
          where: { ratedId: userId, matchId: { in: matchIds.map((m) => m.id) } },
        })

        const allScores = ratings.map((r) => r.score)
        const averageRating = allScores.length > 0
          ? Number((allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1))
          : 5.0

        const matchesPlayed = await prisma.matchPlayer.count({
          where: { userId, match: { groupId } },
        })

        return {
          user: userData,
          averageRating,
          rollingAverage: averageRating,
          matchesPlayed,
          trend: "stable" as const,
          ratingHistory: [],
        }
      })
    )

    // Greedy balancing algorithm
    players.sort((a, b) => b.averageRating - a.averageRating)

    const teamA: typeof players = []
    const teamB: typeof players = []
    let sumA = 0
    let sumB = 0
    const halfSize = Math.ceil(playerIds.length / 2)

    for (const player of players) {
      if (sumA <= sumB && teamA.length < halfSize) {
        teamA.push(player)
        sumA += player.averageRating
      } else if (teamB.length < halfSize) {
        teamB.push(player)
        sumB += player.averageRating
      } else {
        teamA.push(player)
        sumA += player.averageRating
      }
    }

    const avgA = teamA.length ? Number((sumA / teamA.length).toFixed(2)) : 0
    const avgB = teamB.length ? Number((sumB / teamB.length).toFixed(2)) : 0

    return res.json({ teamA, teamB, avgA, avgB })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
