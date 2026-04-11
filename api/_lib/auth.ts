import type { VercelRequest } from "@vercel/node"
import jwt from "jsonwebtoken"
import { prisma } from "./prisma.js"

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me"

export function signToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "30d" })
}

export function verifyToken(token: string): { userId: string } {
  return jwt.verify(token, JWT_SECRET) as { userId: string }
}

export async function authenticate(req: VercelRequest) {
  const header = req.headers.authorization
  if (!header?.startsWith("Bearer ")) {
    throw { status: 401, message: "Token manquant" }
  }

  try {
    const { userId } = verifyToken(header.slice(7))
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        nickname: true,
        avatarUrl: true,
        mustChangePassword: true,
      },
    })
    if (!user) throw { status: 401, message: "Utilisateur introuvable" }
    return user
  } catch (err: any) {
    if (err.status) throw err
    throw { status: 401, message: "Token invalide" }
  }
}

export async function requireGroupAdmin(userId: string, groupId: string) {
  const member = await prisma.groupMember.findUnique({
    where: { userId_groupId: { userId, groupId } },
  })
  if (!member || member.role !== "ADMIN") {
    throw { status: 403, message: "Admin requis" }
  }
}

export async function requireGroupMember(userId: string, groupId: string) {
  const member = await prisma.groupMember.findUnique({
    where: { userId_groupId: { userId, groupId } },
  })
  if (!member) {
    throw { status: 403, message: "Vous ne faites pas partie de ce groupe" }
  }
  return member
}
