import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate } from "../../_lib/auth"
import { prisma } from "../../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const user = await authenticate(req)
    const matchId = req.query.id as string

    if (req.method === "GET") {
      const ratings = await prisma.rating.findMany({
        where: { matchId, voterId: user.id },
        select: { ratedId: true, score: true },
      })
      return res.json({ hasVoted: ratings.length > 0, ratings })
    }

    if (req.method === "POST") {
      const { ratings } = req.body || {}
      if (!ratings?.length) return res.status(400).json({ message: "Ratings requis" })

      const match = await prisma.match.findUnique({ where: { id: matchId } })
      if (!match) return res.status(404).json({ message: "Match introuvable" })
      if (match.status !== "FINISHED" && match.status !== "VOTING_CLOSED") {
        return res.status(400).json({ message: "Le match n'est pas en phase de vote" })
      }

      const isPlayer = await prisma.matchPlayer.findUnique({
        where: { matchId_userId: { matchId, userId: user.id } },
      })
      if (!isPlayer) return res.status(403).json({ message: "Vous n'avez pas participe a ce match" })

      for (const r of ratings) {
        await prisma.rating.upsert({
          where: { matchId_voterId_ratedId: { matchId, voterId: user.id, ratedId: r.ratedId } },
          update: { score: r.score },
          create: { matchId, voterId: user.id, ratedId: r.ratedId, score: r.score },
        })
      }

      return res.json({ success: true })
    }

    return res.status(405).json({ message: "Method not allowed" })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
