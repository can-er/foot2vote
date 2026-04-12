import type { User, Group, Match, MatchPlayer, PlayerStats, MatchResult } from "./types"

class ApiClient {
  private token: string | null = null

  setToken(token: string | null) {
    this.token = token
    if (token) localStorage.setItem("f2v_token", token)
    else localStorage.removeItem("f2v_token")
  }

  getToken(): string | null {
    if (!this.token) this.token = localStorage.getItem("f2v_token")
    return this.token
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = { "Content-Type": "application/json" }
    const token = this.getToken()
    if (token) headers["Authorization"] = `Bearer ${token}`

    const res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })

    if (res.status === 401) {
      this.setToken(null)
      window.location.href = "/auth/login"
      throw new Error("Unauthorized")
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: "Erreur serveur" }))
      throw new Error(err.message || `HTTP ${res.status}`)
    }

    if (res.status === 204) return undefined as T
    return res.json()
  }

  // Auth
  register(data: { name: string; email: string; password: string; inviteCode?: string }) {
    return this.request<{ user: User; token: string; group?: Group }>("POST", "/auth/register", data)
  }

  login(data: { email: string; password: string }) {
    return this.request<{ user: User; token: string }>("POST", "/auth/login", data)
  }

  googleAuth(credential: string) {
    return this.request<{ user: User; token: string; isNewUser: boolean }>("POST", "/auth/google", { credential })
  }

  changePassword(data: { currentPassword?: string; newPassword: string }) {
    return this.request<{ success: boolean }>("POST", "/auth/change-password", data)
  }

  resetDemoDatabase() {
    return this.request<{
      success: boolean
      users: number
      matches: number
      adminEmail: string
      playerEmail: string
    }>("POST", "/admin/reset-db")
  }

  getMe() {
    return this.request<{ user: User; groups: (Group & { role: string })[] }>("GET", "/auth/me")
  }

  // Groups
  getGroup(id: string) {
    return this.request<{ group: Group & { members: { id: string; userId: string; role: string; user: User }[] } }>("GET", `/groups/${id}`)
  }

  updateGroup(id: string, data: { name?: string; autoEval?: boolean; teamSize?: number }) {
    return this.request<{ group: Group }>("PATCH", `/groups/${id}`, data)
  }

  createMember(groupId: string, data: { name: string; nickname?: string; email: string }) {
    return this.request<{ user: User; tempPassword: string | null; linked: boolean }>("POST", `/groups/${groupId}/members`, data)
  }

  deleteGroup(id: string) {
    return this.request<void>("DELETE", `/groups/${id}`)
  }

  joinGroup(inviteCode: string) {
    return this.request<{ group: Group }>("POST", "/groups/join", { inviteCode })
  }

  regenerateCode(groupId: string) {
    return this.request<{ inviteCode: string }>("POST", `/groups/${groupId}/regenerate-code`)
  }

  removeMember(groupId: string, memberId: string) {
    return this.request<void>("DELETE", `/groups/${groupId}/members/${memberId}`)
  }

  // Matches
  getMatches(groupId: string) {
    return this.request<{ matches: Match[] }>("GET", `/matches?groupId=${groupId}`)
  }

  getMatch(id: string) {
    return this.request<{ match: Match & { players: MatchPlayer[] } }>("GET", `/matches/${id}`)
  }

  createMatch(data: {
    groupId: string
    date: string
    location: string
    playerIds?: string[]
    teams?: { A: string[]; B: string[] }
    substituteIds?: string[]
  }) {
    return this.request<{ match: Match }>("POST", "/matches", data)
  }

  updateMatch(
    id: string,
    data: { status?: string; scoreTeamA?: number; scoreTeamB?: number; date?: string; location?: string; cancellationReason?: string }
  ) {
    return this.request<{ match: Match }>("PATCH", `/matches/${id}`, data)
  }

  deleteMatch(id: string) {
    return this.request<void>("DELETE", `/matches/${id}`)
  }

  duplicateMatch(id: string) {
    return this.request<{ match: Match }>("POST", `/matches/${id}/duplicate`)
  }

  updateSubstitutes(matchId: string, userIds: string[]) {
    return this.request<{ substitutes: MatchPlayer[] }>("POST", `/matches/${matchId}/substitutes`, { userIds })
  }

  replacePlayer(matchId: string, outUserId: string, inUserId: string) {
    return this.request<{ match: Match & { players: MatchPlayer[] } }>("POST", `/matches/${matchId}/replace-player`, {
      outUserId,
      inUserId,
    })
  }

  declareForfait(matchId: string, reason?: string) {
    return this.request<{ success: boolean }>("POST", `/matches/${matchId}/forfait`, { reason })
  }

  cancelForfait(matchId: string) {
    return this.request<{ success: boolean }>("DELETE", `/matches/${matchId}/forfait`)
  }

  // Voting
  submitVotes(matchId: string, ratings: { ratedId: string; score: number }[]) {
    return this.request<{ success: boolean }>("POST", `/matches/${matchId}/vote`, { ratings })
  }

  getMyVotes(matchId: string) {
    return this.request<{ hasVoted: boolean; ratings?: { ratedId: string; score: number }[] }>("GET", `/matches/${matchId}/vote`)
  }

  getMatchResults(matchId: string) {
    return this.request<{ results: MatchResult[] }>("GET", `/matches/${matchId}/results`)
  }

  // Players
  getPlayers(groupId: string) {
    return this.request<{ players: PlayerStats[] }>("GET", `/groups/${groupId}/players`)
  }

  getPlayer(groupId: string, userId: string) {
    return this.request<{ player: PlayerStats }>("GET", `/groups/${groupId}/players/${userId}`)
  }

  // Balance
  balanceTeams(groupId: string, playerIds: string[]) {
    return this.request<{ teamA: PlayerStats[]; teamB: PlayerStats[]; avgA: number; avgB: number }>("POST", `/groups/${groupId}/balance`, { playerIds })
  }
}

export const api = new ApiClient()
