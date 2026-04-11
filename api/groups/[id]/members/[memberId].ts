import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate, requireGroupAdmin } from "../../../_lib/auth"
import { prisma } from "../../../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "DELETE") return res.status(405).json({ message: "Method not allowed" })

  try {
    const user = await authenticate(req)
    const groupId = req.query.id as string
    const memberId = req.query.memberId as string
    await requireGroupAdmin(user.id, groupId)

    await prisma.groupMember.delete({ where: { id: memberId } })
    return res.status(204).end()
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
