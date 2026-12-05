import { and, eq, gt, isNull } from 'drizzle-orm'
import type { SessionsRepository } from '../auth/session'
import type { Executor } from './client'
import { sessions, users } from './schema'

export const createSessionsRepository = (db: Executor): SessionsRepository => ({
	insert: async (values) => {
		const [session] = await db.insert(sessions).values(values).returning()
		return session!
	},

	findActive: async (id, now) => {
		const [row] = await db
			.select({ session: sessions, user: users })
			.from(sessions)
			.innerJoin(users, eq(users.id, sessions.userId))
			.where(and(eq(sessions.id, id), isNull(sessions.terminatedAt), gt(sessions.expiresAt, now)))
		return row
	},

	terminate: async (id) => {
		await db
			.update(sessions)
			.set({ terminatedAt: new Date() })
			.where(and(eq(sessions.id, id), isNull(sessions.terminatedAt)))
	},

	terminateAllForUser: async (userId) => {
		await db
			.update(sessions)
			.set({ terminatedAt: new Date() })
			.where(and(eq(sessions.userId, userId), isNull(sessions.terminatedAt)))
	}
})
