import type { FastifyReply, FastifyRequest } from 'fastify'
import { AppError } from '../errors'
import type { AuthContext, Auth } from '.'
import { clearSessionCookie, readSessionCookie } from './session-cookie'

declare module 'fastify' {
	interface FastifyRequest {
		auth: AuthContext
	}
}

export const authenticate =
	(auth: Auth) => async (request: FastifyRequest, reply: FastifyReply) => {
		const token = readSessionCookie(request)
		if (!token) throw new AppError('UNAUTHENTICATED', 'A session is required')
		const context = await auth.authenticate(token)
		if (!context) {
			clearSessionCookie(request, reply)
			throw new AppError('SESSION_ENDED', 'The session has expired or was terminated')
		}
		request.auth = context
	}
