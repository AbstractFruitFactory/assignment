import { describe, expect, it } from 'vitest'
import { createStore } from '../src/db/store'
import { AppError } from '../src/errors'
import { setupTestApp, signUp } from './helpers'

const { app, db } = await setupTestApp()
const store = createStore(db)

describe('unique violations', () => {
	it('maps only the email constraint to EMAIL_TAKEN', async () => {
		const { user } = await signUp(app, { email: 'ada@example.com' })

		const duplicateEmail = store.users.insert({
			firstName: 'Grace',
			lastName: 'Hopper',
			email: 'ada@example.com',
			passwordHash: 'hash'
		})
		await expect(duplicateEmail).rejects.toMatchObject({ code: 'EMAIL_TAKEN' })

		const duplicateId = store.users.insert({
			id: user.id,
			firstName: 'Grace',
			lastName: 'Hopper',
			email: 'grace@example.com',
			passwordHash: 'hash'
		} as Parameters<typeof store.users.insert>[0])
		const error = await duplicateId.catch((caught: unknown) => caught)
		expect(error).not.toBeInstanceOf(AppError)
	})
})
