import { PrismaNeonHttp } from "@prisma/adapter-neon"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const connectionString = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL || ""
// @ts-ignore
const adapter = new PrismaNeonHttp(connectionString)
const prisma = new PrismaClient({ adapter })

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

async function main() {
  console.log("Seeding database...")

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

  console.log(`Created ${users.length} users`)

  // Create group
  const group = await prisma.group.create({
    data: {
      name: "Futsal du Jeudi",
      slug: "futsal-du-jeudi",
      inviteCode: "FOOT2VOTE-2026",
    },
  })

  console.log(`Created group: ${group.name}`)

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
      date: new Date(now + DAY * 2),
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

  console.log("Created 4 matches")

  // Add 10 players to match2, match3, match4
  const matchPlayers = users.slice(0, 10)
  for (const match of [match2, match3, match4]) {
    for (let i = 0; i < matchPlayers.length; i++) {
      await prisma.matchPlayer.create({
        data: {
          matchId: match.id,
          userId: matchPlayers[i].id,
          team: i < 5 ? "A" : "B",
        },
      })
    }
  }

  console.log("Added players to matches")

  // Add ratings for VOTING_CLOSED matches
  for (const match of [match3, match4]) {
    for (const voter of matchPlayers) {
      for (const rated of matchPlayers) {
        if (voter.id === rated.id) continue
        const score = Math.round((4 + Math.random() * 6) * 2) / 2 // 4.0 to 10.0, step 0.5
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

  console.log("Added ratings for closed matches")
  console.log("Seed complete!")
  console.log(`\nLogin: yassine@example.com / password123`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
