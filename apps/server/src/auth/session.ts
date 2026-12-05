import type { User } from '../users/user'

export type Session = {
	id: string
	userId: string
	createdAt: Date
	expiresAt: Date
	terminatedAt: Date | null
}

export type NewSession = Pick<Session, 'id' | 'userId' | 'expiresAt'>

export type SessionWithUser = { session: Session; user: User }

export interface SessionsRepository {
	insert(values: NewSession): Promise<Session>
	findActive(id: string, now: Date): Promise<SessionWithUser | undefined>
	terminate(id: string): Promise<void>
	terminateAllForUser(userId: string): Promise<void>
}
