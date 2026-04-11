import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate, requireGroupAdmin } from "../../_lib/auth"
import { prisma } from "../../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)
    const sourceId = req.query.id as string

    const source = await prisma.match.findUnique({ where: { id: sourceId } })
    if (!source) return res.status(404).json({ message: "Match introuvable" })
    await requireGroupAdmin(user.id, source.groupId)

    // New date: same weekday + 7 days, same hour
    const newDate = new Date(source.date.getTime() + 7 * 24 * 60 * 60 * 1000)

    // Do NOT duplicate players: each week the lineup changes (WhatsApp poll flow)
    const newMatch = await prisma.match.create({
      data: {
        groupId: source.groupId,
        date: newDate,
        location: source.location,
        status: "PLANNED",
      },
    })

    return res.status(201).json({ match: newMatch })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
