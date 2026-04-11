import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate } from "../_lib/auth"
import { prisma } from "../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)
    const memberships = await prisma.groupMember.findMany({
      where: { userId: user.id },
      include: { group: true },
    })
    const groups = memberships.map((m) => ({
      ...m.group,
      role: m.role,
    }))
    return res.json({ user, groups })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
