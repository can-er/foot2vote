import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate, requireGroupAdmin } from "../_lib/auth"
import { prisma } from "../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const user = await authenticate(req)
    const id = req.query.id as string

    if (req.method === "GET") {
      const match = await prisma.match.findUnique({
        where: { id },
        include: {
          players: {
            include: { user: { select: { id: true, email: true, name: true, nickname: true, avatarUrl: true } } },
          },
        },
      })
      if (!match) return res.status(404).json({ message: "Match introuvable" })
      return res.json({ match })
    }

    if (req.method === "PATCH") {
      const match = await prisma.match.findUnique({ where: { id } })
      if (!match) return res.status(404).json({ message: "Match introuvable" })
      await requireGroupAdmin(user.id, match.groupId)

      const { status, scoreTeamA, scoreTeamB, date, location, cancellationReason } = req.body || {}
      const updated = await prisma.match.update({
        where: { id },
        data: {
          ...(status && { status }),
          ...(scoreTeamA !== undefined && { scoreTeamA }),
          ...(scoreTeamB !== undefined && { scoreTeamB }),
          ...(date && { date: new Date(date) }),
          ...(location !== undefined && { location }),
          ...(cancellationReason !== undefined && { cancellationReason }),
        },
      })
      return res.json({ match: updated })
    }

    if (req.method === "DELETE") {
      const match = await prisma.match.findUnique({ where: { id } })
      if (!match) return res.status(404).json({ message: "Match introuvable" })
      await requireGroupAdmin(user.id, match.groupId)
      await prisma.match.delete({ where: { id } })
      return res.status(204).end()
    }

    return res.status(405).json({ message: "Method not allowed" })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
