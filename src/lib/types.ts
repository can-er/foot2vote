export type User = {
  id: string
  email: string
  name: string
  nickname?: string
  avatarUrl?: string
  mustChangePassword?: boolean
}

export type Group = {
  id: string
  name: string
  slug: string
  inviteCode: string
  autoEval: boolean
  teamSize: number
}

export type GroupMember = {
  id: string
  userId: string
  groupId: string
  role: "ADMIN" | "PLAYER"
  user: User
}

export type MatchStatus = "PLANNED" | "IN_PROGRESS" | "FINISHED" | "VOTING_CLOSED" | "CANCELLED"

export type Match = {
  id: string
  groupId: string
  date: string
  location: string
  status: MatchStatus
  scoreTeamA?: number
  scoreTeamB?: number
  cancellationReason?: string
}

export type MatchPlayer = {
  id: string
  matchId: string
  userId: string
  team: "A" | "B" | null
  role: "STARTER" | "SUBSTITUTE"
  forfait: boolean
  forfaitReason?: string | null
  substituteOrder?: number | null
  user: User
}

export type PlayerStats = {
  user: User
  averageRating: number
  rollingAverage: number
  matchesPlayed: number
  trend: "up" | "down" | "stable"
  ratingHistory: { matchDate: string; average: number }[]
}

export type MatchResult = {
  userId: string
  user: User
  averageRating: number
  voteCount: number
}
