import type { VercelRequest, VercelResponse } from "@vercel/node"
import bcrypt from "bcryptjs"
import crypto from "crypto"
import { authenticate, requireGroupAdmin } from "../../_lib/auth"
import { prisma } from "../../_lib/prisma"

function generateTempPassword(): string {
  // 12 chars, readable (no ambiguous 0/O/1/l)
  const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  const bytes = crypto.randomBytes(12)
  let out = ""
  for (let i = 0; i < 12; i++) out += chars[bytes[i] % chars.length]
  return out
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)
    const groupId = req.query.id as string
    await requireGroupAdmin(user.id, groupId)

    const { name, nickname, email } = req.body || {}
    if (!name || !email) {
      return res.status(400).json({ message: "Nom et email requis" })
    }

    // If user already exists, attach it to the group instead
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      const alreadyMember = await prisma.groupMember.findUnique({
        where: { userId_groupId: { userId: existing.id, groupId } },
      })
      if (alreadyMember) {
        return res.status(409).json({ message: "Ce joueur est deja membre du groupe" })
      }
      await prisma.groupMember.create({
        data: { userId: existing.id, groupId, role: "PLAYER" },
      })
      return res.status(200).json({
        user: {
          id: existing.id,
          email: existing.email,
          name: existing.name,
          nickname: existing.nickname,
        },
        tempPassword: null,
        linked: true,
      })
    }

    const tempPassword = generateTempPassword()
    const passwordHash = await bcrypt.hash(tempPassword, 10)

    const newUser = await prisma.user.create({
      data: {
        name,
        nickname: nickname || null,
        email,
        passwordHash,
        mustChangePassword: true,
        memberships: {
          create: { groupId, role: "PLAYER" },
        },
      },
      select: { id: true, email: true, name: true, nickname: true },
    })

    // Return the temp password ONE TIME ONLY (not stored in clear anywhere else)
    return res.status(201).json({
      user: newUser,
      tempPassword,
      linked: false,
    })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
