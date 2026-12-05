import { currentSessionSchema, type SignUpInput } from '@app/shared'
import { sql } from 'drizzle-orm'
import { afterAll, beforeEach, inject } from 'vitest'
import { buildApp } from '../src/app'
import { createDatabase } from '../src/db/client'

export const setupTestApp = async () => {
	const { db, close } = createDatabase(inject('databaseUrl'))
	const app = await buildApp({ db, sessionTtlMs: 60 * 60 * 1000, logger: false })

	beforeEach(async () => {
		await db.execute(sql`truncate table users cascade`)
	})
	afterAll(async () => {
		await app.close()
		await close()
	})

	return { app, db }
}

type TestApp = Awaited<ReturnType<typeof setupTestApp>>['app']

let counter = 0

export const signUpInput = (overrides: Partial<SignUpInput> = {}): SignUpInput => ({
	firstName: 'Ada',
	lastName: 'Lovelace',
	email: `user${++counter}@example.com`,
	password: 'correct-horse-battery',
	...overrides
})

export const signUp = async (app: TestApp, overrides: Partial<SignUpInput> = {}) => {
	const response = await app.inject({
		method: 'POST',
		url: '/api/auth/sign-up',
		payload: signUpInput(overrides)
	})
	if (response.statusCode !== 201) throw new Error(`sign-up failed: ${response.body}`)
	return { token: sessionToken(response), ...currentSessionSchema.decode(response.json()) }
}

export const sessionToken = (response: { cookies: { name: string; value: string }[] }) => {
	const cookie = response.cookies.find(({ name }) => name === 'session')
	if (!cookie) throw new Error('no session cookie set')
	return cookie.value
}

export const sessionCookie = (token: string) => ({ cookie: `session=${token}` })
