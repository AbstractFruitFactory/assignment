import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { createDatabase } from './db/client'
import { parseEnv } from './env'

const env = parseEnv(process.env)
const { db, close } = createDatabase(env.DATABASE_URL)

await migrate(db, { migrationsFolder: 'drizzle' })
await close()
