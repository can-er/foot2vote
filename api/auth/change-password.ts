import type { VercelRequest, VercelResponse } from "@vercel/node"
import bcrypt from "bcryptjs"
import { authenticate } from "../_lib/auth"
import { prisma } from "../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)
    const { currentPassword, newPassword } = req.body || {}

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: "Le nouveau mot de passe doit faire au moins 8 caracteres" })
    }

    const dbUser = await prisma.user.findUnique({ where: { id: user.id } })
    if (!dbUser) return res.status(404).json({ message: "Utilisateur introuvable" })

    // Skip currentPassword check only when user has no password hash yet (should never happen if flow is right)
    if (dbUser.passwordHash) {
      if (!currentPassword) {
        return res.status(400).json({ message: "Mot de passe actuel requis" })
      }
      const valid = await bcrypt.compare(currentPassword, dbUser.passwordHash)
      if (!valid) return res.status(401).json({ message: "Mot de passe actuel incorrect" })

      if (currentPassword === newPassword) {
        return res.status(400).json({ message: "Le nouveau mot de passe doit etre different de l'ancien" })
      }
    }

    const passwordHash = await bcrypt.hash(newPassword, 10)
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, mustChangePassword: false },
    })

    return res.json({ success: true })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
