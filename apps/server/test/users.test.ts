import { userPageSchema, userSchema, type ErrorResponse } from '@app/shared'
import { describe, expect, it } from 'vitest'
import { sessions } from '../src/db/schema'
import { sessionCookie, setupTestApp, signUp, signUpInput } from './helpers'

const { app, db } = await setupTestApp()

const createUser = async (token: string, overrides: Record<string, unknown> = {}) => {
	const response = await app.inject({
		method: 'POST',
		url: '/api/users',
		headers: sessionCookie(token),
		payload: { ...signUpInput(), ...overrides }
	})
	return response
}

const updateUser = (token: string, id: string, payload: Record<string, unknown>) =>
	app.inject({ method: 'PATCH', url: `/api/users/${id}`, headers: sessionCookie(token), payload })

describe('authorization', () => {
	it('requires a session for every user route', async () => {
		const id = crypto.randomUUID()
		for (const [method, url] of [
			['GET', '/api/users'],
			['GET', `/api/users/${id}`],
			['POST', '/api/users'],
			['PATCH', `/api/users/${id}`],
			['DELETE', `/api/users/${id}`]
		] as const) {
			const response = await app.inject({ method, url })
			expect(response.statusCode, `${method} ${url}`).toBe(401)
		}
	})
})

describe('password hashes', () => {
	it('never appear in any user response', async () => {
		const { token, user } = await signUp(app)
		const created = userSchema.decode((await createUser(token)).json())

		const responses = await Promise.all([
			app.inject({ method: 'GET', url: '/api/users', headers: sessionCookie(token) }),
			app.inject({ method: 'GET', url: `/api/users/${user.id}`, headers: sessionCookie(token) }),
			app.inject({ method: 'GET', url: '/api/auth/session', headers: sessionCookie(token) }),
			updateUser(token, created.id, { firstName: 'Grace' })
		])

		for (const response of responses) {
			expect(response.statusCode).toBe(200)
			expect(response.body).not.toContain('passwordHash')
			expect(response.body).not.toContain('$argon2')
		}
	})
})

describe('list users', () => {
	it('returns 6 users per page by default, newest first', async () => {
		const { token } = await signUp(app)
		for (let i = 0; i < 7; i++) expect((await createUser(token)).statusCode).toBe(201)

		const first = await app.inject({
			method: 'GET',
			url: '/api/users',
			headers: sessionCookie(token)
		})
		const second = await app.inject({
			method: 'GET',
			url: '/api/users?page=2',
			headers: sessionCookie(token)
		})

		const page1 = userPageSchema.decode(first.json())
		const page2 = userPageSchema.decode(second.json())
		expect(page1).toMatchObject({ page: 1, pageSize: 6, total: 8, totalPages: 2 })
		expect(page1.items).toHaveLength(6)
		expect(page2.items).toHaveLength(2)
		const all = [...page1.items, ...page2.items]
		expect(new Set(all.map((user) => user.id)).size).toBe(8)
		const created = all.map((user) => user.createdAt.getTime())
		expect(created).toEqual([...created].sort((a, b) => b - a))
	})

	it('rejects invalid pagination parameters', async () => {
		const { token } = await signUp(app)
		for (const query of ['page=0', 'pageSize=500', 'page=abc']) {
			const response = await app.inject({
				method: 'GET',
				url: `/api/users?${query}`,
				headers: sessionCookie(token)
			})
			expect(response.statusCode, query).toBe(400)
		}
	})
})

describe('create user', () => {
	it('creates a user that has not logged in yet', async () => {
		const { token } = await signUp(app)

		const response = await createUser(token, { email: 'grace@example.com', status: 'inactive' })

		expect(response.statusCode).toBe(201)
		const user = userSchema.decode(response.json())
		expect(user).toMatchObject({ email: 'grace@example.com', status: 'inactive', loginCount: 0 })
		expect(response.json()).not.toHaveProperty('password')
		expect(response.json()).not.toHaveProperty('passwordHash')
	})

	it('rejects a duplicate email', async () => {
		const { token } = await signUp(app, { email: 'ada@example.com' })
		const response = await createUser(token, { email: 'ada@example.com' })
		expect(response.statusCode).toBe(409)
		expect(response.json<ErrorResponse>().code).toBe('EMAIL_TAKEN')
	})
})

describe('get user', () => {
	it('returns 404 for an unknown user', async () => {
		const { token } = await signUp(app)
		const response = await app.inject({
			method: 'GET',
			url: `/api/users/${crypto.randomUUID()}`,
			headers: sessionCookie(token)
		})
		expect(response.statusCode).toBe(404)
		expect(response.json<ErrorResponse>().code).toBe('USER_NOT_FOUND')
	})
})

describe('update user', () => {
	it('updates fields, always bumps updatedAt and never changes createdAt', async () => {
		const { token } = await signUp(app)
		const target = userSchema.decode((await createUser(token)).json())

		const response = await updateUser(token, target.id, { firstName: 'Grace', lastName: 'Hopper' })

		expect(response.statusCode).toBe(200)
		const updated = userSchema.decode(response.json())
		expect(updated).toMatchObject({ firstName: 'Grace', lastName: 'Hopper' })
		expect(updated.createdAt).toEqual(target.createdAt)
		expect(updated.updatedAt.getTime()).toBeGreaterThan(target.updatedAt.getTime())
	})

	it('rejects attempts to set createdAt or other unknown fields', async () => {
		const { token } = await signUp(app)
		const target = userSchema.decode((await createUser(token)).json())

		for (const payload of [
			{ createdAt: '2000-01-01T00:00:00.000Z' },
			{ loginCount: 99 },
			{ firstName: 'Grace', updatedAt: '2000-01-01T00:00:00.000Z' }
		]) {
			const response = await updateUser(token, target.id, payload)
			expect(response.statusCode).toBe(400)
			expect(response.json<ErrorResponse>().code).toBe('VALIDATION_FAILED')
		}
	})

	it('does not allow renaming an inactive user', async () => {
		const { token } = await signUp(app)
		const target = userSchema.decode((await createUser(token, { status: 'inactive' })).json())

		const rename = await updateUser(token, target.id, { firstName: 'Grace' })
		expect(rename.statusCode).toBe(409)
		expect(rename.json<ErrorResponse>().code).toBe('INACTIVE_USER_NAME_CHANGE')

		const reactivate = await updateUser(token, target.id, {
			status: 'active',
			firstName: target.firstName
		})
		expect(reactivate.statusCode).toBe(200)

		const renameAfter = await updateUser(token, target.id, { firstName: 'Grace' })
		expect(renameAfter.statusCode).toBe(200)
	})

	it('ends the sessions of a user who is deactivated', async () => {
		const admin = await signUp(app)
		const other = await signUp(app)

		const response = await updateUser(admin.token, other.user.id, { status: 'inactive' })
		expect(response.statusCode).toBe(200)

		const session = await app.inject({
			method: 'GET',
			url: '/api/auth/session',
			headers: sessionCookie(other.token)
		})
		expect(session.statusCode).toBe(401)
		expect(session.json<ErrorResponse>().code).toBe('SESSION_ENDED')
	})

	it('does not let you deactivate yourself', async () => {
		const { token, user } = await signUp(app)
		const response = await updateUser(token, user.id, { status: 'inactive' })
		expect(response.statusCode).toBe(409)
		expect(response.json<ErrorResponse>().code).toBe('SELF_MODIFICATION')
	})

	it('rejects an email already used by someone else', async () => {
		const { token } = await signUp(app, { email: 'ada@example.com' })
		const target = userSchema.decode((await createUser(token)).json())
		const response = await updateUser(token, target.id, { email: 'ADA@example.com' })
		expect(response.statusCode).toBe(409)
		expect(response.json<ErrorResponse>().code).toBe('EMAIL_TAKEN')
	})

	it('returns 404 for an unknown user', async () => {
		const { token } = await signUp(app)
		const response = await updateUser(token, crypto.randomUUID(), { firstName: 'Grace' })
		expect(response.statusCode).toBe(404)
	})
})

describe('delete user', () => {
	it('deletes the user and their sessions', async () => {
		const admin = await signUp(app)
		const other = await signUp(app)

		const response = await app.inject({
			method: 'DELETE',
			url: `/api/users/${other.user.id}`,
			headers: sessionCookie(admin.token)
		})

		expect(response.statusCode).toBe(204)
		const lookup = await app.inject({
			method: 'GET',
			url: `/api/users/${other.user.id}`,
			headers: sessionCookie(admin.token)
		})
		expect(lookup.statusCode).toBe(404)
		expect(await db.select().from(sessions)).toHaveLength(1)
	})

	it('does not let you delete yourself', async () => {
		const { token, user } = await signUp(app)
		const response = await app.inject({
			method: 'DELETE',
			url: `/api/users/${user.id}`,
			headers: sessionCookie(token)
		})
		expect(response.statusCode).toBe(409)
		expect(response.json<ErrorResponse>().code).toBe('SELF_MODIFICATION')
	})
})
