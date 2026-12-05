import { describe, expect, it } from 'vitest'
import type { User } from './user'
import { AppError } from '../errors'
import { assertCanCreateSession, assertCanDeleteUser, assertCanUpdateUser } from './rules'

const user = (overrides: Partial<User> = {}): User => ({
	id: 'target',
	firstName: 'Ada',
	lastName: 'Lovelace',
	email: 'ada@example.com',
	passwordHash: 'hash',
	status: 'active',
	loginCount: 0,
	createdAt: new Date(),
	updatedAt: new Date(),
	...overrides
})

const codeOf = (fn: () => void) => {
	try {
		fn()
		return null
	} catch (error) {
		return error instanceof AppError ? error.code : error
	}
}

describe('assertCanUpdateUser', () => {
	it('allows renaming an active user', () => {
		expect(codeOf(() => assertCanUpdateUser('actor', user(), { firstName: 'Grace' }))).toBeNull()
	})

	it('rejects renaming an inactive user', () => {
		const inactive = user({ status: 'inactive' })
		expect(codeOf(() => assertCanUpdateUser('actor', inactive, { firstName: 'Grace' }))).toBe(
			'INACTIVE_USER_NAME_CHANGE'
		)
		expect(codeOf(() => assertCanUpdateUser('actor', inactive, { lastName: 'Hopper' }))).toBe(
			'INACTIVE_USER_NAME_CHANGE'
		)
	})

	it('checks the stored status, so renaming while reactivating is rejected', () => {
		const inactive = user({ status: 'inactive' })
		expect(
			codeOf(() => assertCanUpdateUser('actor', inactive, { status: 'active', firstName: 'Grace' }))
		).toBe('INACTIVE_USER_NAME_CHANGE')
	})

	it('allows unchanged names and other fields on an inactive user', () => {
		const inactive = user({ status: 'inactive' })
		expect(
			codeOf(() =>
				assertCanUpdateUser('actor', inactive, {
					firstName: 'Ada',
					lastName: 'Lovelace',
					email: 'new@example.com',
					status: 'active'
				})
			)
		).toBeNull()
	})

	it('rejects deactivating yourself', () => {
		expect(codeOf(() => assertCanUpdateUser('target', user(), { status: 'inactive' }))).toBe(
			'SELF_MODIFICATION'
		)
	})
})

describe('assertCanDeleteUser', () => {
	it('rejects deleting yourself', () => {
		expect(codeOf(() => assertCanDeleteUser('me', 'me'))).toBe('SELF_MODIFICATION')
		expect(codeOf(() => assertCanDeleteUser('me', 'other'))).toBeNull()
	})
})

describe('assertCanCreateSession', () => {
	it('rejects inactive users', () => {
		expect(codeOf(() => assertCanCreateSession(user({ status: 'inactive' })))).toBe('USER_INACTIVE')
		expect(codeOf(() => assertCanCreateSession(user()))).toBeNull()
	})
})
