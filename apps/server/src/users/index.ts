import type { CreateUserInput, ListUsersQuery, UpdateUserInput } from '@app/shared'
import { hashPassword } from '../auth/password'
import { AppError } from '../errors'
import type { Store } from '../store'
import { assertCanDeleteUser, assertCanUpdateUser } from './rules'

const userNotFound = () => new AppError('USER_NOT_FOUND', 'User not found')

export const createUsers = (store: Store) => ({
	list: async ({ page, pageSize }: ListUsersQuery) => {
		const { items, total } = await store.users.list(page, pageSize)
		return { items, page, pageSize, total, totalPages: Math.ceil(total / pageSize) }
	},

	get: async (id: string) => {
		const user = await store.users.findById(id)
		if (!user) throw userNotFound()
		return user
	},

	create: async ({ password, ...input }: CreateUserInput) =>
		store.users.insert({ ...input, passwordHash: await hashPassword(password) }),

	update: (actorId: string, id: string, changes: UpdateUserInput) =>
		store.transaction(async ({ users, sessions }) => {
			const current = await users.findByIdForUpdate(id)
			if (!current) throw userNotFound()
			assertCanUpdateUser(actorId, current, changes)
			const updated = await users.update(id, changes)
			if (current.status === 'active' && changes.status === 'inactive') {
				await sessions.terminateAllForUser(id)
			}
			return updated!
		}),

	remove: async (actorId: string, id: string) => {
		assertCanDeleteUser(actorId, id)
		if (!(await store.users.delete(id))) throw userNotFound()
	}
})

export type Users = ReturnType<typeof createUsers>
