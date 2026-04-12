import type { VercelRequest, VercelResponse } from "@vercel/node"

// Auth
import { handler as authLogin } from "./_lib/handlers/auth/login.js"
import { handler as authRegister } from "./_lib/handlers/auth/register.js"
import { handler as authGoogle } from "./_lib/handlers/auth/google.js"
import { handler as authMe } from "./_lib/handlers/auth/me.js"
import { handler as authChangePassword } from "./_lib/handlers/auth/change-password.js"

// Groups
import { handler as groupsJoin } from "./_lib/handlers/groups/join.js"
import { handler as groupsCrud } from "./_lib/handlers/groups/crud.js"
import { handler as groupsBalance } from "./_lib/handlers/groups/balance.js"
import { handler as groupsMembersCreate } from "./_lib/handlers/groups/members-create.js"
import { handler as groupsMembersDelete } from "./_lib/handlers/groups/members-delete.js"
import { handler as groupsPlayersList } from "./_lib/handlers/groups/players-list.js"
import { handler as groupsPlayerGet } from "./_lib/handlers/groups/player-get.js"
import { handler as groupsRegenerateCode } from "./_lib/handlers/groups/regenerate-code.js"

// Admin
import { handler as adminResetDb } from "./_lib/handlers/admin/reset-db.js"

// Matches
import { handler as matchesListCreate } from "./_lib/handlers/matches/list-create.js"
import { handler as matchesCrud } from "./_lib/handlers/matches/crud.js"
import { handler as matchesDuplicate } from "./_lib/handlers/matches/duplicate.js"
import { handler as matchesVote } from "./_lib/handlers/matches/vote.js"
import { handler as matchesResults } from "./_lib/handlers/matches/results.js"
import { handler as matchesSubstitutes } from "./_lib/handlers/matches/substitutes.js"
import { handler as matchesReplacePlayer } from "./_lib/handlers/matches/replace-player.js"
import { handler as matchesForfait } from "./_lib/handlers/matches/forfait.js"

function notFound(res: VercelResponse) {
  return res.status(404).json({ message: "Not found" })
}

function extractSegments(req: VercelRequest): string[] {
  // Parse from req.url so it works whether vercel.json uses a rewrite
  // (/api/auth/login → /api) or the function is hit directly.
  const url = req.url || ""
  const pathname = url.split("?")[0] || ""
  const cleaned = pathname.replace(/^\/+/, "").replace(/\/+$/, "")
  if (!cleaned) return []
  const parts = cleaned.split("/")
  if (parts[0] === "api") parts.shift()
  return parts.filter(Boolean)
}

export default async function dispatcher(req: VercelRequest, res: VercelResponse) {
  const segments = extractSegments(req)

  if (segments.length === 0) return notFound(res)

  const [resource, ...rest] = segments

  try {
    switch (resource) {
      case "auth":
        return dispatchAuth(rest, req, res)
      case "groups":
        return dispatchGroups(rest, req, res)
      case "matches":
        return dispatchMatches(rest, req, res)
      case "admin":
        return dispatchAdmin(rest, req, res)
      default:
        return notFound(res)
    }
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || "Erreur serveur" })
  }
}

function dispatchAuth(segments: string[], req: VercelRequest, res: VercelResponse) {
  const [action] = segments
  switch (action) {
    case "login":
      return authLogin(req, res)
    case "register":
      return authRegister(req, res)
    case "google":
      return authGoogle(req, res)
    case "me":
      return authMe(req, res)
    case "change-password":
      return authChangePassword(req, res)
    default:
      return notFound(res)
  }
}

function dispatchGroups(segments: string[], req: VercelRequest, res: VercelResponse) {
  if (segments.length === 0) return notFound(res)

  // /api/groups/join
  if (segments.length === 1 && segments[0] === "join") {
    return groupsJoin(req, res)
  }

  // /api/groups/:id or /api/groups/:id/...
  const [id, sub, extra] = segments
  req.query.id = id

  // /api/groups/:id
  if (!sub) {
    return groupsCrud(req, res)
  }

  // /api/groups/:id/regenerate-code
  if (sub === "regenerate-code" && !extra) {
    return groupsRegenerateCode(req, res)
  }

  // /api/groups/:id/balance
  if (sub === "balance" && !extra) {
    return groupsBalance(req, res)
  }

  // /api/groups/:id/members (POST) or /api/groups/:id/members/:memberId (DELETE)
  if (sub === "members") {
    if (extra) {
      req.query.memberId = extra
      return groupsMembersDelete(req, res)
    }
    return groupsMembersCreate(req, res)
  }

  // /api/groups/:id/players or /api/groups/:id/players/:userId
  if (sub === "players") {
    if (extra) {
      req.query.userId = extra
      return groupsPlayerGet(req, res)
    }
    return groupsPlayersList(req, res)
  }

  return notFound(res)
}

function dispatchMatches(segments: string[], req: VercelRequest, res: VercelResponse) {
  // /api/matches (GET list, POST create)
  if (segments.length === 0) {
    return matchesListCreate(req, res)
  }

  const [id, sub] = segments
  req.query.id = id

  // /api/matches/:id (GET/PATCH/DELETE)
  if (!sub) {
    return matchesCrud(req, res)
  }

  switch (sub) {
    case "duplicate":
      return matchesDuplicate(req, res)
    case "vote":
      return matchesVote(req, res)
    case "results":
      return matchesResults(req, res)
    case "substitutes":
      return matchesSubstitutes(req, res)
    case "replace-player":
      return matchesReplacePlayer(req, res)
    case "forfait":
      return matchesForfait(req, res)
    default:
      return notFound(res)
  }
}

function dispatchAdmin(segments: string[], req: VercelRequest, res: VercelResponse) {
  const [action] = segments
  switch (action) {
    case "reset-db":
      return adminResetDb(req, res)
    default:
      return notFound(res)
  }
}
