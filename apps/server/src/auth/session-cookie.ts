import type { FastifyReply, FastifyRequest } from 'fastify'

const NAME = 'session'

const attributes = (request: FastifyRequest) =>
	`Path=/api; HttpOnly; SameSite=Strict${request.protocol === 'https' ? '; Secure' : ''}`

export const readSessionCookie = (request: FastifyRequest) => {
	for (const pair of request.headers.cookie?.split(';') ?? []) {
		const [name, value] = pair.trim().split('=', 2)
		if (name === NAME && value) return value
	}
	return undefined
}

export const setSessionCookie = (
	request: FastifyRequest,
	reply: FastifyReply,
	token: string,
	expiresAt: Date
) => {
	const maxAge = Math.round((expiresAt.getTime() - Date.now()) / 1000)
	reply.header('set-cookie', `${NAME}=${token}; Max-Age=${maxAge}; ${attributes(request)}`)
}

export const clearSessionCookie = (request: FastifyRequest, reply: FastifyReply) => {
	reply.header('set-cookie', `${NAME}=; Max-Age=0; ${attributes(request)}`)
}
