import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate, requireGroupAdmin, requireGroupMember } from "../_lib/auth"
import { prisma } from "../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const user = await authenticate(req)
    const id = req.query.id as string

    if (req.method === "GET") {
      await requireGroupMember(user.id, id)
      const group = await prisma.group.findUnique({
        where: { id },
        include: {
          members: {
            include: { user: { select: { id: true, email: true, name: true, nickname: true, avatarUrl: true } } },
            orderBy: { role: "asc" },
          },
        },
      })
      if (!group) return res.status(404).json({ message: "Groupe introuvable" })
      return res.json({ group })
    }

    if (req.method === "PATCH") {
      await requireGroupAdmin(user.id, id)
      const { name, autoEval, teamSize } = req.body || {}
      const group = await prisma.group.update({
        where: { id },
        data: {
          ...(name !== undefined && { name }),
          ...(autoEval !== undefined && { autoEval }),
          ...(teamSize !== undefined && { teamSize }),
        },
      })
      return res.json({ group })
    }

    if (req.method === "DELETE") {
      await requireGroupAdmin(user.id, id)
      await prisma.group.delete({ where: { id } })
      return res.status(204).end()
    }

    return res.status(405).json({ message: "Method not allowed" })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
