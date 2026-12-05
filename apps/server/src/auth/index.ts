import type { SignInInput, SignUpInput } from '@app/shared'
import { AppError } from '../errors'
import type { Store, Transaction } from '../store'
import type { User } from '../users/user'
import { assertCanCreateSession } from '../users/rules'
import { hashPassword, verifyAgainstDummyHash, verifyPassword } from './password'
import { generateSessionToken, hashSessionToken } from './tokens'

export type AuthContext = { sessionId: string; expiresAt: Date; user: User }

const invalidCredentials = () => new AppError('INVALID_CREDENTIALS', 'Invalid email or password')

export const createAuth = (store: Store, sessionTtlMs: number) => {
	const startSession = async ({ users, sessions }: Transaction, userId: string) => {
		const user = await users.findByIdForUpdate(userId)
		if (!user) throw invalidCredentials()
		assertCanCreateSession(user)
		const token = generateSessionToken()
		const session = await sessions.insert({
			id: hashSessionToken(token),
			userId: user.id,
			expiresAt: new Date(Date.now() + sessionTtlMs)
		})
		const loggedInUser = await users.incrementLoginCount(user.id)
		return { token, expiresAt: session.expiresAt, user: loggedInUser }
	}

	return {
		signUp: async ({ password, ...input }: SignUpInput) => {
			const passwordHash = await hashPassword(password)
			return store.transaction(async (tx) => {
				const user = await tx.users.insert({ ...input, passwordHash })
				return startSession(tx, user.id)
			})
		},

		signIn: async ({ email, password }: SignInInput) => {
			const user = await store.users.findByEmail(email)
			const valid = user
				? await verifyPassword(user.passwordHash, password)
				: await verifyAgainstDummyHash(password)
			if (!user || !valid) throw invalidCredentials()
			return store.transaction((tx) => startSession(tx, user.id))
		},

		authenticate: async (token: string): Promise<AuthContext | null> => {
			const found = await store.sessions.findActive(hashSessionToken(token), new Date())
			if (!found || found.user.status !== 'active') return null
			return { sessionId: found.session.id, expiresAt: found.session.expiresAt, user: found.user }
		},

		signOut: (sessionId: string) => store.sessions.terminate(sessionId)
	}
}

export type Auth = ReturnType<typeof createAuth>
