import type { VercelRequest, VercelResponse } from "@vercel/node"
import { OAuth2Client } from "google-auth-library"
import { prisma } from "../_lib/prisma"
import { signToken } from "../_lib/auth"

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" })

  const { credential } = req.body || {}
  if (!credential) return res.status(400).json({ message: "Credential manquant" })

  let payload
  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    })
    payload = ticket.getPayload()
  } catch {
    return res.status(401).json({ message: "Token Google invalide" })
  }

  if (!payload?.email) return res.status(401).json({ message: "Email non fourni par Google" })

  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId: payload.sub }, { email: payload.email }] },
  })

  let isNewUser = false

  if (user) {
    if (!user.googleId) {
      await prisma.user.update({ where: { id: user.id }, data: { googleId: payload.sub } })
    }
  } else {
    isNewUser = true
    user = await prisma.user.create({
      data: {
        email: payload.email,
        name: payload.name || payload.email.split("@")[0],
        avatarUrl: payload.picture,
        googleId: payload.sub,
      },
    })
    const slug = user.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
    await prisma.group.create({
      data: {
        name: `Groupe de ${user.name}`,
        slug: `${slug}-${Date.now()}`,
        members: { create: { userId: user.id, role: "ADMIN" } },
      },
    })
  }

  const token = signToken(user.id)
  return res.json({
    user: { id: user.id, email: user.email, name: user.name, nickname: user.nickname, avatarUrl: user.avatarUrl },
    token,
    isNewUser,
  })
}
