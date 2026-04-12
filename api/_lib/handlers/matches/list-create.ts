import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate, requireGroupMember } from "../../auth.js"
import { prisma } from "../../prisma.js"

export async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const user = await authenticate(req)

    if (req.method === "GET") {
      const groupId = req.query.groupId as string
      if (!groupId) return res.status(400).json({ message: "groupId requis" })
      await requireGroupMember(user.id, groupId)

      const matches = await prisma.match.findMany({
        where: { groupId },
        orderBy: { date: "desc" },
      })
      return res.json({ matches })
    }

    if (req.method === "POST") {
      const { groupId, date, location, playerIds = [], teams, substituteIds = [] } = req.body || {}
      if (!groupId || !date || !location) {
        return res.status(400).json({ message: "groupId, date et location requis" })
      }
      await requireGroupMember(user.id, groupId)

      // Create match first, then players one by one (Neon HTTP mode doesn't support transactions/nested creates)
      const match = await prisma.match.create({
        data: { groupId, date: new Date(date), location },
      })

      for (const userId of playerIds) {
        await prisma.matchPlayer.create({
          data: {
            matchId: match.id,
            userId,
            role: "STARTER",
            team: teams?.A?.includes(userId) ? "A" : teams?.B?.includes(userId) ? "B" : null,
          },
        })
      }

      for (let i = 0; i < substituteIds.length; i++) {
        await prisma.matchPlayer.create({
          data: {
            matchId: match.id,
            userId: substituteIds[i],
            role: "SUBSTITUTE",
            substituteOrder: i,
            team: null,
          },
        })
      }

      const result = await prisma.match.findUnique({
        where: { id: match.id },
        include: {
          players: {
            include: { user: { select: { id: true, email: true, name: true, nickname: true, avatarUrl: true } } },
          },
        },
      })
      return res.status(201).json({ match: result })
    }

    return res.status(405).json({ message: "Method not allowed" })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
