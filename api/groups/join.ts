import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate } from "../_lib/auth"
import { prisma } from "../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)
    const { inviteCode } = req.body || {}
    if (!inviteCode) return res.status(400).json({ message: "Code d'invitation requis" })

    const group = await prisma.group.findUnique({ where: { inviteCode } })
    if (!group) return res.status(404).json({ message: "Code d'invitation invalide" })

    const existing = await prisma.groupMember.findUnique({
      where: { userId_groupId: { userId: user.id, groupId: group.id } },
    })
    if (existing) return res.status(409).json({ message: "Vous etes deja membre de ce groupe" })

    await prisma.groupMember.create({
      data: { userId: user.id, groupId: group.id, role: "PLAYER" },
    })

    return res.json({ group })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
