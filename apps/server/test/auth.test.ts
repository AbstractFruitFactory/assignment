import { currentSessionSchema, type ErrorResponse } from '@app/shared'
import { eq } from 'drizzle-orm'
import { describe, expect, it } from 'vitest'
import { sessions, users } from '../src/db/schema'
import { hashSessionToken } from '../src/auth/tokens'
import { sessionCookie, sessionToken, setupTestApp, signUp, signUpInput } from './helpers'

const { app, db } = await setupTestApp()

const signIn = (email: string, password: string) =>
	app.inject({ method: 'POST', url: '/api/auth/sign-in', payload: { email, password } })

describe('sign-up', () => {
	it('creates an active user, starts a session and counts it as a login', async () => {
		const response = await app.inject({
			method: 'POST',
			url: '/api/auth/sign-up',
			payload: signUpInput({ email: '  Ada@Example.COM ' })
		})

		expect(response.statusCode).toBe(201)
		const body = currentSessionSchema.decode(response.json())
		expect(body.user).toMatchObject({ email: 'ada@example.com', status: 'active', loginCount: 1 })
		expect(response.json().user).not.toHaveProperty('passwordHash')
	})

	it('sets the session token in an HttpOnly cookie, not in the body', async () => {
		const response = await app.inject({
			method: 'POST',
			url: '/api/auth/sign-up',
			payload: signUpInput()
		})

		const token = sessionToken(response)
		expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/)
		expect(response.body).not.toContain(token)
		expect(response.cookies[0]).toMatchObject({
			name: 'session',
			path: '/api',
			httpOnly: true,
			sameSite: 'Strict',
			maxAge: 3600
		})
	})

	it('marks the cookie Secure behind HTTPS', async () => {
		const response = await app.inject({
			method: 'POST',
			url: '/api/auth/sign-up',
			headers: { 'x-forwarded-proto': 'https' },
			payload: signUpInput()
		})
		expect(response.cookies[0]?.secure).toBe(true)
	})

	it('stores only a hash of the session token', async () => {
		const { token } = await signUp(app)
		const [stored] = await db.select().from(sessions)
		expect(stored?.id).toBe(hashSessionToken(token))
		expect(stored?.id).not.toBe(token)
	})

	it('rejects a duplicate email', async () => {
		await signUp(app, { email: 'taken@example.com' })
		const response = await app.inject({
			method: 'POST',
			url: '/api/auth/sign-up',
			payload: signUpInput({ email: 'TAKEN@example.com' })
		})
		expect(response.statusCode).toBe(409)
		expect(response.json<ErrorResponse>().code).toBe('EMAIL_TAKEN')
	})

	it('validates the payload', async () => {
		const response = await app.inject({
			method: 'POST',
			url: '/api/auth/sign-up',
			payload: { ...signUpInput(), email: 'not-an-email', password: 'short' }
		})
		expect(response.statusCode).toBe(400)
		expect(response.headers['content-type']).toContain('application/problem+json')
		const body = response.json<ErrorResponse>()
		expect(body.code).toBe('VALIDATION_FAILED')
		expect(body.issues?.map((issue) => issue.path)).toEqual(
			expect.arrayContaining(['body.email', 'body.password'])
		)
	})
})

describe('sign-in', () => {
	it('starts a new session and increments the login counter', async () => {
		const { user } = await signUp(app, { email: 'ada@example.com', password: 'correct-horse' })

		const response = await signIn('ada@example.com', 'correct-horse')

		expect(response.statusCode).toBe(200)
		expect(sessionToken(response)).toMatch(/^[A-Za-z0-9_-]{43}$/)
		const body = currentSessionSchema.decode(response.json())
		expect(body.user.loginCount).toBe(2)
		expect(body.user.createdAt).toEqual(user.createdAt)
		expect(body.user.updatedAt.getTime()).toBeGreaterThan(user.updatedAt.getTime())
	})

	it('rejects a wrong password and an unknown email the same way', async () => {
		await signUp(app, { email: 'ada@example.com', password: 'correct-horse' })

		for (const response of [
			await signIn('ada@example.com', 'wrong-password'),
			await signIn('nobody@example.com', 'correct-horse')
		]) {
			expect(response.statusCode).toBe(401)
			expect(response.json<ErrorResponse>().code).toBe('INVALID_CREDENTIALS')
		}
	})

	it('does not let inactive users create sessions', async () => {
		const { user } = await signUp(app, { email: 'ada@example.com', password: 'correct-horse' })
		await db.update(users).set({ status: 'inactive' }).where(eq(users.id, user.id))

		const response = await signIn('ada@example.com', 'correct-horse')

		expect(response.statusCode).toBe(403)
		expect(response.json<ErrorResponse>().code).toBe('USER_INACTIVE')
		expect(await db.select().from(sessions).where(eq(sessions.userId, user.id))).toHaveLength(1)
	})
})

describe('current session and sign-out', () => {
	const getSession = (token: string) =>
		app.inject({ method: 'GET', url: '/api/auth/session', headers: sessionCookie(token) })

	it('returns the signed-in user', async () => {
		const { token, user } = await signUp(app, { firstName: 'Grace' })

		const response = await getSession(token)

		expect(response.statusCode).toBe(200)
		expect(currentSessionSchema.decode(response.json()).user).toEqual(user)
	})

	it('requires a session cookie', async () => {
		for (const headers of [{}, { authorization: 'Bearer nope' }, { cookie: 'other=value' }]) {
			const response = await app.inject({ method: 'GET', url: '/api/auth/session', headers })
			expect(response.statusCode).toBe(401)
			expect(response.json<ErrorResponse>().code).toBe('UNAUTHENTICATED')
		}
	})

	it('rejects an unknown session and clears its cookie', async () => {
		const response = await getSession('a'.repeat(43))

		expect(response.statusCode).toBe(401)
		expect(response.json<ErrorResponse>().code).toBe('SESSION_ENDED')
		expect(response.cookies[0]).toMatchObject({ name: 'session', value: '', maxAge: 0 })
	})

	it('terminates the session and clears the cookie on sign-out', async () => {
		const { token } = await signUp(app)

		const signOut = await app.inject({
			method: 'POST',
			url: '/api/auth/sign-out',
			headers: sessionCookie(token)
		})
		expect(signOut.statusCode).toBe(204)
		expect(signOut.cookies[0]).toMatchObject({ name: 'session', value: '', maxAge: 0 })

		const [stored] = await db.select().from(sessions)
		expect(stored?.terminatedAt).toBeInstanceOf(Date)
		const after = await getSession(token)
		expect(after.statusCode).toBe(401)
		expect(after.json<ErrorResponse>().code).toBe('SESSION_ENDED')
	})

	it('rejects expired sessions', async () => {
		const { token } = await signUp(app)
		await db.update(sessions).set({ expiresAt: new Date(Date.now() - 1000) })

		const response = await getSession(token)

		expect(response.statusCode).toBe(401)
		expect(response.json<ErrorResponse>().code).toBe('SESSION_ENDED')
	})
})
