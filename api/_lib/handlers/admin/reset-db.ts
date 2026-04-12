import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate } from "../../auth.js"
import { prisma } from "../../prisma.js"
import { seedDatabase } from "../../seed.js"

export async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)

    // Only the seed admin (yassine@example.com) is allowed to reset the demo DB
    if (user.email !== "yassine@example.com") {
      return res.status(403).json({ message: "Reserve au compte de demo (yassine@example.com)" })
    }

    const result = await seedDatabase(prisma)
    return res.json({
      success: true,
      users: result.users,
      matches: result.matches,
      adminEmail: result.adminEmail,
      playerEmail: result.playerEmail,
    })
  } catch (err: any) {
    console.error("[reset-db]", err)
    return res.status(err.status || 500).json({ message: err.message || "Erreur reset" })
  }
}
