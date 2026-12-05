import { createDatabase } from './db/client'
import { runMigrations } from './db/migrate'
import { parseEnv } from './env'

const env = parseEnv(process.env)
const { db, close } = createDatabase(env.DATABASE_URL)

await runMigrations(db)
await close()
