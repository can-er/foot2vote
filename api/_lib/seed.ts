import type { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const players = [
  { name: "Yassine", nickname: "Yass", email: "yassine@example.com" },
  { name: "Kevin", nickname: "Kev", email: "kevin@example.com" },
  { name: "Diogo", nickname: "El Maestro", email: "diogo@example.com" },
  { name: "Mehdi", nickname: "Mido", email: "mehdi@example.com" },
  { name: "Thomas", nickname: "Tom", email: "thomas@example.com" },
  { name: "Amadou", nickname: "Doums", email: "amadou@example.com" },
  { name: "Lucas", nickname: "Lulu", email: "lucas@example.com" },
  { name: "Karim", nickname: "K", email: "karim@example.com" },
  { name: "Julien", nickname: "Ju", email: "julien@example.com" },
  { name: "Omar", nickname: "Oms", email: "omar@example.com" },
  { name: "Samir", nickname: "Sam", email: "samir@example.com" },
  { name: "Alexandre", nickname: "Alex", email: "alex@example.com" },
]

export async function seedDatabase(prisma: PrismaClient) {
  // Clean existing data
  await prisma.rating.deleteMany()
  await prisma.matchPlayer.deleteMany()
  await prisma.match.deleteMany()
  await prisma.groupMember.deleteMany()
  await prisma.group.deleteMany()
  await prisma.user.deleteMany()

  const passwordHash = await bcrypt.hash("password123", 10)

  // Create users
  const users = await Promise.all(
    players.map((p) =>
      prisma.user.create({
        data: { ...p, passwordHash },
      })
    )
  )

  // Create group
  const group = await prisma.group.create({
    data: {
      name: "Futsal du Jeudi",
      slug: "futsal-du-jeudi",
      inviteCode: "FOOT2VOTE-2026",
    },
  })

  // Add all users to group (first one as admin)
  for (let i = 0; i < users.length; i++) {
    await prisma.groupMember.create({
      data: {
        userId: users[i].id,
        groupId: group.id,
        role: i === 0 ? "ADMIN" : "PLAYER",
      },
    })
  }

  // Create matches
  const now = Date.now()
  const DAY = 86400000

  const match1 = await prisma.match.create({
    data: {
      groupId: group.id,
      date: new Date(now + DAY * 3),
      location: "UrbanSoccer Courbevoie",
      status: "PLANNED",
    },
  })

  const match2 = await prisma.match.create({
    data: {
      groupId: group.id,
      date: new Date(now - DAY),
      location: "Le Five Paris 18",
      status: "FINISHED",
      scoreTeamA: 12,
      scoreTeamB: 10,
    },
  })

  const match3 = await prisma.match.create({
    data: {
      groupId: group.id,
      date: new Date(now - DAY * 8),
      location: "UrbanSoccer Courbevoie",
      status: "VOTING_CLOSED",
      scoreTeamA: 8,
      scoreTeamB: 8,
    },
  })

  const match4 = await prisma.match.create({
    data: {
      groupId: group.id,
      date: new Date(now - DAY * 15),
      location: "Le Five Paris 18",
      status: "VOTING_CLOSED",
      scoreTeamA: 15,
      scoreTeamB: 9,
    },
  })

  const starters = users.slice(0, 10)
  const substitutes = users.slice(10, 12)

  for (const match of [match1, match2, match3, match4]) {
    for (let i = 0; i < starters.length; i++) {
      await prisma.matchPlayer.create({
        data: {
          matchId: match.id,
          userId: starters[i].id,
          role: "STARTER",
          team: i < 5 ? "A" : "B",
        },
      })
    }
    if (match.id === match1.id) {
      for (let i = 0; i < substitutes.length; i++) {
        await prisma.matchPlayer.create({
          data: {
            matchId: match.id,
            userId: substitutes[i].id,
            role: "SUBSTITUTE",
            substituteOrder: i,
            team: null,
          },
        })
      }
    }
  }

  // Ratings for VOTING_CLOSED matches (integer scores 4..10)
  for (const match of [match3, match4]) {
    for (const voter of starters) {
      for (const rated of starters) {
        if (voter.id === rated.id) continue
        const score = 4 + Math.floor(Math.random() * 7)
        await prisma.rating.create({
          data: {
            matchId: match.id,
            voterId: voter.id,
            ratedId: rated.id,
            score,
          },
        })
      }
    }
  }

  return {
    users: users.length,
    matches: 4,
    adminEmail: "yassine@example.com",
    playerEmail: "kevin@example.com",
  }
}
