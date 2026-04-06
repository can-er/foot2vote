export type User = {
  id: string
  email: string
  name: string
  nickname?: string
  avatarUrl?: string
}

export type Group = {
  id: string
  name: string
  slug: string
  inviteCode: string
  settings: { autoEval: boolean }
}

export type Match = {
  id: string
  groupId: string
  date: string
  location: string
  status: "PLANNED" | "IN_PROGRESS" | "FINISHED" | "VOTING_CLOSED"
  scoreTeamA?: number
  scoreTeamB?: number
}

export type MatchPlayer = {
  id: string
  matchId: string
  userId: string
  team: "A" | "B" | null
  user: User
}

export type PlayerStats = {
  user: User
  averageRating: number
  rollingAverage: number // 5 derniers matchs
  matchesPlayed: number
  trend: "up" | "down" | "stable"
  ratingHistory: { matchDate: string; average: number }[]
}

export const mockUsers: User[] = [
  { id: "u1", email: "yassine@example.com", name: "Yassine", nickname: "Yass" },
  { id: "u2", email: "kevin@example.com", name: "Kevin", nickname: "Kev" },
  { id: "u3", email: "diogo@example.com", name: "Diogo", nickname: "El Maestro" },
  { id: "u4", email: "mehdi@example.com", name: "Mehdi", nickname: "Mido" },
  { id: "u5", email: "thomas@example.com", name: "Thomas", nickname: "Tom" },
  { id: "u6", email: "amadou@example.com", name: "Amadou", nickname: "Doums" },
  { id: "u7", email: "lucas@example.com", name: "Lucas", nickname: "Lulu" },
  { id: "u8", email: "karim@example.com", name: "Karim", nickname: "K" },
  { id: "u9", email: "julien@example.com", name: "Julien", nickname: "Ju" },
  { id: "u10", email: "omar@example.com", name: "Omar", nickname: "Oms" },
  { id: "u11", email: "samir@example.com", name: "Samir", nickname: "Sam" },
  { id: "u12", email: "alex@example.com", name: "Alexandre", nickname: "Alex" },
]

export const mockGroup: Group = {
  id: "g1",
  name: "Futsal du Jeudi",
  slug: "futsal-du-jeudi",
  inviteCode: "FOOT2VOTE-2026",
  settings: { autoEval: false }
}

export const mockMatches: Match[] = [
  {
    id: "m1",
    groupId: "g1",
    date: new Date(Date.now() + 86400000 * 2).toISOString(), // in 2 days
    location: "UrbanSoccer Courbevoie",
    status: "PLANNED",
  },
  {
    id: "m2",
    groupId: "g1",
    date: new Date(Date.now() - 86400000 * 1).toISOString(), // 1 day ago
    location: "Le Five Paris 18",
    status: "FINISHED",
    scoreTeamA: 12,
    scoreTeamB: 10,
  },
  {
    id: "m3",
    groupId: "g1",
    date: new Date(Date.now() - 86400000 * 8).toISOString(), // 8 days ago
    location: "UrbanSoccer Courbevoie",
    status: "VOTING_CLOSED",
    scoreTeamA: 8,
    scoreTeamB: 8,
  },
  {
    id: "m4",
    groupId: "g1",
    date: new Date(Date.now() - 86400000 * 15).toISOString(),
    location: "Le Five Paris 18",
    status: "VOTING_CLOSED",
    scoreTeamA: 15,
    scoreTeamB: 9,
  }
]

export const mockMatchPlayers: MatchPlayer[] = mockUsers.slice(0, 10).map((u, i) => ({
  id: `mp_${u.id}`,
  matchId: "m2",
  userId: u.id,
  team: i < 5 ? "A" : "B",
  user: u
}))

export const mockPlayerStats: PlayerStats[] = mockUsers.map((u, i) => {
  const avg = 5 + Math.random() * 4; // between 5 and 9
  const rolling = avg + (Math.random() * 1 - 0.5);
  return {
    user: u,
    averageRating: Number(avg.toFixed(1)),
    rollingAverage: Number(rolling.toFixed(1)),
    matchesPlayed: 10 + Math.floor(Math.random() * 20),
    trend: rolling > avg ? "up" : rolling < avg ? "down" : "stable",
    ratingHistory: [
      { matchDate: "2026-03-01", average: Number((avg - 0.5).toFixed(1)) },
      { matchDate: "2026-03-08", average: Number((avg + 0.2).toFixed(1)) },
      { matchDate: "2026-03-15", average: Number((avg - 0.1).toFixed(1)) },
      { matchDate: "2026-03-22", average: Number((avg + 0.4).toFixed(1)) },
      { matchDate: "2026-03-29", average: Number(avg.toFixed(1)) },
    ]
  }
}).sort((a, b) => b.averageRating - a.averageRating);

export const currentUser = mockUsers[0];
