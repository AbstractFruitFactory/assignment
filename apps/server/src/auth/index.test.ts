import { describe, expect, it, vi } from 'vitest'
import type { Store } from '../store'
import type { User } from '../users/user'
import { createAuth } from '.'
import { hashPassword } from './password'

const user = (overrides: Partial<User> = {}): User => ({
	id: 'user-1',
	firstName: 'Ada',
	lastName: 'Lovelace',
	email: 'ada@example.com',
	passwordHash: '',
	status: 'active',
	loginCount: 0,
	createdAt: new Date(),
	updatedAt: new Date(),
	...overrides
})

describe('signIn', () => {
	it('checks the status of the locked user row, not the one read before the transaction', async () => {
		const passwordHash = await hashPassword('correct-horse')
		const insertSession = vi.fn()
		const store = {
			users: { findByEmail: async () => user({ passwordHash }) },
			transaction: (work: (tx: unknown) => Promise<unknown>) =>
				work({
					inTransaction: true,
					users: { findByIdForUpdate: async () => user({ passwordHash, status: 'inactive' }) },
					sessions: { insert: insertSession }
				})
		} as unknown as Store

		const signIn = createAuth(store, 60_000).signIn({
			email: 'ada@example.com',
			password: 'correct-horse'
		})

		await expect(signIn).rejects.toMatchObject({ code: 'USER_INACTIVE' })
		expect(insertSession).not.toHaveBeenCalled()
	})
})
