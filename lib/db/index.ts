import { drizzle } from "drizzle-orm/node-postgres"
import * as schema from "./schema"

let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null

export function getDb() {
  if (!dbInstance) {
    const connectionString = process.env.DATABASE_URL ?? "postgresql://localhost/learninghub"
    dbInstance = drizzle(connectionString, { schema })
  }
  return dbInstance
}

export type Db = ReturnType<typeof getDb>
