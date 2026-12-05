import { count, desc, eq, sql } from 'drizzle-orm'
import { AppError } from '../errors'
import type { UsersRepository } from '../users/user'
import { violatedUniqueConstraint, type Executor } from './client'
import { USERS_EMAIL_UNIQUE, users } from './schema'

const isEmailTaken = (error: unknown) => violatedUniqueConstraint(error) === USERS_EMAIL_UNIQUE

export const createUsersRepository = (db: Executor): UsersRepository => ({
	findById: async (id) => {
		const [user] = await db.select().from(users).where(eq(users.id, id))
		return user
	},

	findByIdForUpdate: async (id) => {
		const [user] = await db.select().from(users).where(eq(users.id, id)).for('update')
		return user
	},

	findByEmail: async (email) => {
		const [user] = await db.select().from(users).where(eq(users.email, email))
		return user
	},

	list: async (page, pageSize) => {
		const [items, [totals]] = await Promise.all([
			db
				.select()
				.from(users)
				.orderBy(desc(users.createdAt), desc(users.id))
				.limit(pageSize)
				.offset((page - 1) * pageSize),
			db.select({ total: count() }).from(users)
		])
		return { items, total: totals?.total ?? 0 }
	},

	insert: async (values) => {
		try {
			const [user] = await db.insert(users).values(values).returning()
			return user!
		} catch (error) {
			if (isEmailTaken(error)) throw new AppError('EMAIL_TAKEN', 'This email is already in use')
			throw error
		}
	},

	update: async (id, changes) => {
		try {
			const [user] = await db
				.update(users)
				.set({ ...changes, updatedAt: new Date() })
				.where(eq(users.id, id))
				.returning()
			return user
		} catch (error) {
			if (isEmailTaken(error)) throw new AppError('EMAIL_TAKEN', 'This email is already in use')
			throw error
		}
	},

	incrementLoginCount: async (id) => {
		const [user] = await db
			.update(users)
			.set({ loginCount: sql`${users.loginCount} + 1`, updatedAt: new Date() })
			.where(eq(users.id, id))
			.returning()
		return user!
	},

	delete: async (id) => {
		const deleted = await db.delete(users).where(eq(users.id, id)).returning({ id: users.id })
		return deleted.length > 0
	}
})
