import type { VercelRequest, VercelResponse } from "@vercel/node"
import bcrypt from "bcryptjs"
import { prisma } from "../_lib/prisma"
import { signToken } from "../_lib/auth"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" })

  const { name, email, password, inviteCode } = req.body || {}

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Nom, email et mot de passe requis" })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return res.status(409).json({ message: "Cet email est deja utilise" })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, email: true, name: true, nickname: true, avatarUrl: true },
  })

  let group = null

  if (inviteCode) {
    const found = await prisma.group.findUnique({ where: { inviteCode } })
    if (found) {
      await prisma.groupMember.create({
        data: { userId: user.id, groupId: found.id, role: "PLAYER" },
      })
      group = found
    }
  }

  if (!group) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
    group = await prisma.group.create({
      data: {
        name: `Groupe de ${name}`,
        slug: `${slug}-${Date.now()}`,
        members: { create: { userId: user.id, role: "ADMIN" } },
      },
    })
  }

  const token = signToken(user.id)
  return res.status(201).json({ user, token, group })
}
