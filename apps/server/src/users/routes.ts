import {
	createUserSchema,
	listUsersQuerySchema,
	errorResponseSchema,
	updateUserSchema,
	userIdParamsSchema,
	userPageSchema,
	userSchema
} from '@app/shared'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import type { Auth } from '../auth'
import { authenticate } from '../auth/authenticate'
import type { Users } from '.'

const security = [{ session: [] }]

export const usersRoutes: FastifyPluginAsyncZod<{
	auth: Auth
	users: Users
}> = async (app, { auth, users }) => {
	app.addHook('onRequest', authenticate(auth))

	app.get(
		'/',
		{
			schema: {
				tags: ['users'],
				summary: 'List users, newest first',
				security,
				querystring: listUsersQuerySchema,
				response: { 200: userPageSchema, 400: errorResponseSchema, 401: errorResponseSchema }
			}
		},
		async (request) => users.list(request.query)
	)

	app.get(
		'/:id',
		{
			schema: {
				tags: ['users'],
				summary: 'Get a user',
				security,
				params: userIdParamsSchema,
				response: { 200: userSchema, 401: errorResponseSchema, 404: errorResponseSchema }
			}
		},
		async (request) => users.get(request.params.id)
	)

	app.post(
		'/',
		{
			schema: {
				tags: ['users'],
				summary: 'Create a user',
				security,
				body: createUserSchema,
				response: {
					201: userSchema,
					400: errorResponseSchema,
					401: errorResponseSchema,
					409: errorResponseSchema
				}
			}
		},
		async (request, reply) => reply.code(201).send(await users.create(request.body))
	)

	app.patch(
		'/:id',
		{
			schema: {
				tags: ['users'],
				summary: 'Update a user',
				security,
				params: userIdParamsSchema,
				body: updateUserSchema,
				response: {
					200: userSchema,
					400: errorResponseSchema,
					401: errorResponseSchema,
					404: errorResponseSchema,
					409: errorResponseSchema
				}
			}
		},
		async (request) => users.update(request.auth.user.id, request.params.id, request.body)
	)

	app.delete(
		'/:id',
		{
			schema: {
				tags: ['users'],
				summary: 'Delete a user',
				security,
				params: userIdParamsSchema,
				response: {
					204: z.null(),
					401: errorResponseSchema,
					404: errorResponseSchema,
					409: errorResponseSchema
				}
			}
		},
		async (request, reply) => {
			await users.remove(request.auth.user.id, request.params.id)
			return reply.code(204).send(null)
		}
	)
}
