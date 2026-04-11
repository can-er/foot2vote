import type { VercelRequest, VercelResponse } from "@vercel/node"
import bcrypt from "bcryptjs"
import { prisma } from "../_lib/prisma"
import { signToken } from "../_lib/auth"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" })

  const { email, password } = req.body || {}

  if (!email || !password) {
    return res.status(400).json({ message: "Email et mot de passe requis" })
  }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.passwordHash) {
    return res.status(401).json({ message: "Email ou mot de passe incorrect" })
  }

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) {
    return res.status(401).json({ message: "Email ou mot de passe incorrect" })
  }

  const token = signToken(user.id)
  return res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      mustChangePassword: user.mustChangePassword,
    },
    token,
  })
}
