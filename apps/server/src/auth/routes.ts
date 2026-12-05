import { currentSessionSchema, errorResponseSchema, signInSchema, signUpSchema } from '@app/shared'
import type { FastifyReply, FastifyRequest } from 'fastify'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import type { Auth } from '.'
import { authenticate } from './authenticate'
import { clearSessionCookie, setSessionCookie } from './session-cookie'

type Started = Awaited<ReturnType<Auth['signIn']>>

const startSession = (
	request: FastifyRequest,
	reply: FastifyReply,
	{ token, ...session }: Started
) => {
	setSessionCookie(request, reply, token, session.expiresAt)
	return session
}

export const authRoutes: FastifyPluginAsyncZod<{ auth: Auth }> = async (app, { auth }) => {
	app.post(
		'/sign-up',
		{
			schema: {
				tags: ['auth'],
				summary: 'Register a new user and start a session',
				body: signUpSchema,
				response: { 201: currentSessionSchema, 400: errorResponseSchema, 409: errorResponseSchema }
			}
		},
		async (request, reply) =>
			reply.code(201).send(startSession(request, reply, await auth.signUp(request.body)))
	)

	app.post(
		'/sign-in',
		{
			schema: {
				tags: ['auth'],
				summary: 'Start a session',
				body: signInSchema,
				response: { 200: currentSessionSchema, 401: errorResponseSchema, 403: errorResponseSchema }
			}
		},
		async (request, reply) => startSession(request, reply, await auth.signIn(request.body))
	)

	app.register(async (protectedApp) => {
		protectedApp.addHook('onRequest', authenticate(auth))

		protectedApp.get(
			'/session',
			{
				schema: {
					tags: ['auth'],
					summary: 'Get the current session',
					security: [{ session: [] }],
					response: { 200: currentSessionSchema, 401: errorResponseSchema }
				}
			},
			async (request) => ({ expiresAt: request.auth.expiresAt, user: request.auth.user })
		)

		protectedApp.post(
			'/sign-out',
			{
				schema: {
					tags: ['auth'],
					summary: 'Terminate the current session',
					security: [{ session: [] }],
					response: { 204: z.null(), 401: errorResponseSchema }
				}
			},
			async (request, reply) => {
				await auth.signOut(request.auth.sessionId)
				clearSessionCookie(request, reply)
				return reply.code(204).send(null)
			}
		)
	})
}
