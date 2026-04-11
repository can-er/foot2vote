import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate } from "../../_lib/auth"
import { prisma } from "../../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)
    const matchId = req.query.id as string

    const match = await prisma.match.findUnique({ where: { id: matchId } })
    if (!match) return res.status(404).json({ message: "Match introuvable" })
    if (match.status !== "VOTING_CLOSED") {
      return res.status(400).json({ message: "Les votes ne sont pas encore clotures" })
    }

    const ratings = await prisma.rating.findMany({
      where: { matchId },
      include: { rated: { select: { id: true, email: true, name: true, nickname: true, avatarUrl: true } } },
    })

    const grouped: Record<string, { user: any; scores: number[] }> = {}
    for (const r of ratings) {
      if (!grouped[r.ratedId]) {
        grouped[r.ratedId] = { user: r.rated, scores: [] }
      }
      grouped[r.ratedId].scores.push(r.score)
    }

    const results = Object.entries(grouped).map(([userId, data]) => ({
      userId,
      user: data.user,
      averageRating: Number((data.scores.reduce((a, b) => a + b, 0) / data.scores.length).toFixed(1)),
      voteCount: data.scores.length,
    }))

    results.sort((a, b) => b.averageRating - a.averageRating)
    return res.json({ results })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
