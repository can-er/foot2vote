import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate, requireGroupMember } from "../../_lib/auth"
import { prisma } from "../../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)
    const groupId = req.query.id as string
    await requireGroupMember(user.id, groupId)

    const members = await prisma.groupMember.findMany({
      where: { groupId },
      include: { user: { select: { id: true, email: true, name: true, nickname: true, avatarUrl: true } } },
    })

    const matchIds = await prisma.match.findMany({
      where: { groupId, status: "VOTING_CLOSED" },
      select: { id: true, date: true },
      orderBy: { date: "desc" },
    })

    const players = await Promise.all(
      members.map(async (m) => {
        const ratings = await prisma.rating.findMany({
          where: { ratedId: m.userId, matchId: { in: matchIds.map((mi) => mi.id) } },
          include: { match: { select: { date: true, id: true } } },
        })

        const matchesPlayed = await prisma.matchPlayer.count({
          where: { userId: m.userId, match: { groupId } },
        })

        // Group ratings by match
        const byMatch: Record<string, { date: string; scores: number[] }> = {}
        for (const r of ratings) {
          const mid = r.matchId
          if (!byMatch[mid]) byMatch[mid] = { date: r.match.date.toISOString(), scores: [] }
          byMatch[mid].scores.push(r.score)
        }

        const matchAverages = Object.entries(byMatch)
          .map(([, data]) => ({
            matchDate: data.date.substring(0, 10),
            average: Number((data.scores.reduce((a, b) => a + b, 0) / data.scores.length).toFixed(1)),
          }))
          .sort((a, b) => a.matchDate.localeCompare(b.matchDate))

        const allScores = ratings.map((r) => r.score)
        const averageRating = allScores.length > 0
          ? Number((allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1))
          : 0

        const last5 = matchAverages.slice(-5)
        const rollingAverage = last5.length > 0
          ? Number((last5.reduce((a, b) => a + b.average, 0) / last5.length).toFixed(1))
          : averageRating

        let trend: "up" | "down" | "stable" = "stable"
        if (last5.length >= 2) {
          const recent = last5[last5.length - 1].average
          const previous = last5[last5.length - 2].average
          if (recent > previous + 0.2) trend = "up"
          else if (recent < previous - 0.2) trend = "down"
        }

        return {
          user: m.user,
          averageRating,
          rollingAverage,
          matchesPlayed,
          trend,
          ratingHistory: matchAverages,
        }
      })
    )

    players.sort((a, b) => b.averageRating - a.averageRating)
    return res.json({ players })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
