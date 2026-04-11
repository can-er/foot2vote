import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate, requireGroupAdmin } from "../../_lib/auth"
import { prisma } from "../../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const user = await authenticate(req)
    const matchId = req.query.id as string

    const match = await prisma.match.findUnique({ where: { id: matchId } })
    if (!match) return res.status(404).json({ message: "Match introuvable" })
    await requireGroupAdmin(user.id, match.groupId)

    if (req.method === "POST") {
      const { userIds } = req.body || {}
      if (!Array.isArray(userIds)) {
        return res.status(400).json({ message: "userIds (array) requis" })
      }

      // Replace the full substitutes list for this match
      await prisma.matchPlayer.deleteMany({
        where: { matchId, role: "SUBSTITUTE" },
      })

      if (userIds.length > 0) {
        await prisma.matchPlayer.createMany({
          data: userIds.map((userId: string, idx: number) => ({
            matchId,
            userId,
            role: "SUBSTITUTE" as const,
            substituteOrder: idx,
            team: null,
          })),
          skipDuplicates: true,
        })
      }

      const updated = await prisma.matchPlayer.findMany({
        where: { matchId, role: "SUBSTITUTE" },
        include: { user: { select: { id: true, email: true, name: true, nickname: true, avatarUrl: true } } },
        orderBy: { substituteOrder: "asc" },
      })

      return res.json({ substitutes: updated })
    }

    return res.status(405).json({ message: "Method not allowed" })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
