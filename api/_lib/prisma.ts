import { PrismaNeonHttp } from "@prisma/adapter-neon"
import { PrismaClient } from "@prisma/client"

const connectionString = process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING || ""

// @ts-ignore — adapter/driver type mismatch between versions
const adapter = new PrismaNeonHttp(connectionString)

export const prisma = new PrismaClient({ adapter })
