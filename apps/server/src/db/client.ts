import { sql } from 'drizzle-orm'
import { drizzle, type PostgresJsQueryResultHKT } from 'drizzle-orm/postgres-js'
import type { PgDatabase } from 'drizzle-orm/pg-core'
import postgres from 'postgres'
import * as schema from './schema'

export const createDatabase = (url: string) => {
	const client = postgres(url, { onnotice: () => {} })
	return { db: drizzle(client, { schema }), close: () => client.end() }
}

export type Database = ReturnType<typeof createDatabase>['db']

export const pingDatabase = (db: Database) => db.execute(sql`select 1`)

export type Executor = PgDatabase<PostgresJsQueryResultHKT, typeof schema>

const UNIQUE_VIOLATION = '23505'

export const violatedUniqueConstraint = (error: unknown): string | undefined => {
	if (typeof error !== 'object' || error === null) return undefined
	if ('code' in error && error.code === UNIQUE_VIOLATION && 'constraint_name' in error) {
		return String(error.constraint_name)
	}
	return 'cause' in error ? violatedUniqueConstraint(error.cause) : undefined
}
