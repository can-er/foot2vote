import type { VercelRequest, VercelResponse } from "@vercel/node"
import crypto from "crypto"
import { authenticate, requireGroupAdmin } from "../../_lib/auth"
import { prisma } from "../../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)
    const groupId = req.query.id as string
    await requireGroupAdmin(user.id, groupId)

    const inviteCode = crypto.randomBytes(8).toString("hex")
    await prisma.group.update({ where: { id: groupId }, data: { inviteCode } })

    return res.json({ inviteCode })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
