import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

export const createDatabase = (url: string) => {
	const client = postgres(url, { onnotice: () => {} })
	return { db: drizzle(client, { schema }), close: () => client.end() }
}

export type Database = ReturnType<typeof createDatabase>['db']
