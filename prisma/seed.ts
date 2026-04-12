import { PrismaNeonHttp } from "@prisma/adapter-neon"
import { PrismaClient } from "@prisma/client"
import { seedDatabase } from "../api/_lib/seed"

const connectionString = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL || ""
// @ts-ignore
const adapter = new PrismaNeonHttp(connectionString)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("Seeding database...")
  const result = await seedDatabase(prisma)
  console.log(`Created ${result.users} users, ${result.matches} matches`)
  console.log("Seed complete!")
  console.log(`\nAdmin login: ${result.adminEmail} / password123`)
  console.log(`Player login: ${result.playerEmail} / password123`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
