import { migrate } from 'drizzle-orm/postgres-js/migrator'
import type { Database } from './client'

export const runMigrations = (db: Database) => migrate(db, { migrationsFolder: 'drizzle' })
