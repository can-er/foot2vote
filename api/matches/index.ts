import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate, requireGroupMember } from "../_lib/auth"
import { prisma } from "../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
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

      const match = await prisma.match.create({
        data: {
          groupId,
          date: new Date(date),
          location,
          players: {
            create: [
              ...playerIds.map((userId: string) => ({
                userId,
                role: "STARTER" as const,
                team: teams?.A?.includes(userId) ? ("A" as const) : teams?.B?.includes(userId) ? ("B" as const) : null,
              })),
              ...substituteIds.map((userId: string, idx: number) => ({
                userId,
                role: "SUBSTITUTE" as const,
                substituteOrder: idx,
                team: null,
              })),
            ],
          },
        },
        include: {
          players: {
            include: { user: { select: { id: true, email: true, name: true, nickname: true, avatarUrl: true } } },
          },
        },
      })
      return res.status(201).json({ match })
    }

    return res.status(405).json({ message: "Method not allowed" })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
