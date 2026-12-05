import Fastify from 'fastify'
import { sql } from 'drizzle-orm'
import type { Database } from './db/client'

export const buildApp = (db: Database) => {
	const app = Fastify({ logger: true })

	app.get('/api/health', async (request, reply) => {
		try {
			await db.execute(sql`select 1`)
			return { status: 'ok' }
		} catch (error) {
			request.log.error(error, 'database health check failed')
			return reply.code(503).send({ status: 'unavailable' })
		}
	})

	return app
}
