import { PostgreSqlContainer } from '@testcontainers/postgresql'
import type { TestProject } from 'vitest/node'
import { createDatabase } from '../src/db/client'
import { runMigrations } from '../src/db/migrate'

declare module 'vitest' {
	export interface ProvidedContext {
		databaseUrl: string
	}
}

export default async function setup(project: TestProject) {
	const container = await new PostgreSqlContainer('postgres:18-alpine').start()
	const databaseUrl = container.getConnectionUri()
	const { db, close } = createDatabase(databaseUrl)
	await runMigrations(db)
	await close()
	project.provide('databaseUrl', databaseUrl)
	return () => container.stop()
}
