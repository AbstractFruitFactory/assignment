import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import Fastify from 'fastify'
import {
	jsonSchemaTransform,
	serializerCompiler,
	validatorCompiler,
	type ZodTypeProvider
} from 'fastify-type-provider-zod'
import { z } from 'zod'
import { authRoutes } from './auth/routes'
import { createAuth } from './auth'
import { pingDatabase, type Database } from './db/client'
import { createStore } from './db/store'
import { errorResponse, sendErrorResponse, toErrorResponse } from './http/error-response'
import { usersRoutes } from './users/routes'
import { createUsers } from './users'

type AppOptions = {
	db: Database
	sessionTtlMs: number
	logger?: boolean
}

export const buildApp = async ({ db, sessionTtlMs, logger = true }: AppOptions) => {
	const app = Fastify({ logger, trustProxy: true }).withTypeProvider<ZodTypeProvider>()
	app.setValidatorCompiler(validatorCompiler)
	app.setSerializerCompiler(serializerCompiler)

	app.setErrorHandler((error, request, reply) => {
		const body = toErrorResponse(error)
		if (body.status >= 500) request.log.error(error)
		return sendErrorResponse(reply, body)
	})
	app.setNotFoundHandler((request, reply) =>
		sendErrorResponse(
			reply,
			errorResponse('NOT_FOUND', `Route ${request.method} ${request.url} not found`)
		)
	)

	await app.register(swagger, {
		openapi: {
			info: { title: 'User Admin API', version: '1.0.0' },
			components: {
				securitySchemes: {
					session: {
						type: 'apiKey',
						in: 'cookie',
						name: 'session',
						description: 'The HttpOnly session cookie set by sign-up and sign-in'
					}
				}
			}
		},
		transform: jsonSchemaTransform
	})
	await app.register(swaggerUi, { routePrefix: '/api/docs' })

	const store = createStore(db)
	const auth = createAuth(store, sessionTtlMs)
	const users = createUsers(store)

	app.get(
		'/api/health',
		{
			schema: {
				tags: ['health'],
				response: {
					200: z.object({ status: z.literal('ok') }),
					503: z.object({ status: z.string() })
				}
			}
		},
		async (request, reply) => {
			try {
				await pingDatabase(db)
				return { status: 'ok' as const }
			} catch (error) {
				request.log.error(error, 'database health check failed')
				return reply.code(503).send({ status: 'unavailable' })
			}
		}
	)
	await app.register(authRoutes, { prefix: '/api/auth', auth })
	await app.register(usersRoutes, { prefix: '/api/users', auth, users })

	return app
}
