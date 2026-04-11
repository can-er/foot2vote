import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate, requireGroupAdmin } from "../../_lib/auth"
import { prisma } from "../../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)
    const matchId = req.query.id as string
    const { outUserId, inUserId } = req.body || {}

    if (!outUserId || !inUserId) {
      return res.status(400).json({ message: "outUserId et inUserId requis" })
    }

    const match = await prisma.match.findUnique({ where: { id: matchId } })
    if (!match) return res.status(404).json({ message: "Match introuvable" })
    await requireGroupAdmin(user.id, match.groupId)

    const outPlayer = await prisma.matchPlayer.findUnique({
      where: { matchId_userId: { matchId, userId: outUserId } },
    })
    if (!outPlayer || outPlayer.role !== "STARTER") {
      return res.status(404).json({ message: "Joueur titulaire introuvable dans ce match" })
    }

    const inPlayer = await prisma.matchPlayer.findUnique({
      where: { matchId_userId: { matchId, userId: inUserId } },
    })

    // The replacement inherits the team of the player leaving
    const targetTeam = outPlayer.team

    await prisma.$transaction(async (tx) => {
      // Mark the leaving player as forfait + switch his role to substitute so he keeps a trace but isn't a starter
      await tx.matchPlayer.update({
        where: { id: outPlayer.id },
        data: { forfait: true, role: "SUBSTITUTE", team: null, substituteOrder: 999 },
      })

      if (inPlayer) {
        // Promote an existing substitute to starter
        await tx.matchPlayer.update({
          where: { id: inPlayer.id },
          data: { role: "STARTER", team: targetTeam, substituteOrder: null },
        })
      } else {
        // Or add a new player as starter directly
        await tx.matchPlayer.create({
          data: { matchId, userId: inUserId, role: "STARTER", team: targetTeam },
        })
      }
    })

    const updated = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        players: {
          include: { user: { select: { id: true, email: true, name: true, nickname: true, avatarUrl: true } } },
        },
      },
    })

    return res.json({ match: updated })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
