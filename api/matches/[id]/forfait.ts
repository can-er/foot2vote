import type { VercelRequest, VercelResponse } from "@vercel/node"
import { authenticate } from "../../_lib/auth"
import { prisma } from "../../_lib/prisma"

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const user = await authenticate(req)
    const matchId = req.query.id as string

    const match = await prisma.match.findUnique({ where: { id: matchId } })
    if (!match) return res.status(404).json({ message: "Match introuvable" })
    if (match.status !== "PLANNED") {
      return res.status(400).json({ message: "Le forfait n'est possible que sur un match a venir" })
    }

    const mp = await prisma.matchPlayer.findUnique({
      where: { matchId_userId: { matchId, userId: user.id } },
    })
    if (!mp) return res.status(403).json({ message: "Vous n'etes pas convoque a ce match" })

    if (req.method === "POST") {
      const { reason } = req.body || {}
      await prisma.matchPlayer.update({
        where: { id: mp.id },
        data: { forfait: true, forfaitReason: reason || null },
      })

      // TODO: real push notification to admins. For now, log server-side so ops can grep if needed.
      console.log(`[FORFAIT] user=${user.id} match=${matchId} reason=${reason || "n/a"}`)

      return res.json({ success: true })
    }

    if (req.method === "DELETE") {
      // Undo forfait (only if match still PLANNED)
      await prisma.matchPlayer.update({
        where: { id: mp.id },
        data: { forfait: false, forfaitReason: null },
      })
      return res.json({ success: true })
    }

    return res.status(405).json({ message: "Method not allowed" })
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message })
  }
}
