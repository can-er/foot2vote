import { Pool } from "@neondatabase/serverless"
import { PrismaNeon } from "@prisma/adapter-neon"
import { PrismaClient } from "@prisma/client"

const connectionString = process.env.POSTGRES_URL

const pool = new Pool({ connectionString })
// @ts-ignore - Pool type mismatch between neon and prisma adapter versions
const adapter = new PrismaNeon(pool)

export const prisma = new PrismaClient({ adapter })
