import type { CurrentSession } from '@app/shared'
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { getSession, signIn, signOut, signUp } from './api/auth'
import { ApiError } from './api/client'

export type SessionState =
	{ status: 'signed-in'; session: CurrentSession } | { status: 'signed-out'; expired: boolean }

export const sessionKey = ['session'] as const

export const endSession = (queryClient: QueryClient, { expired }: { expired: boolean }) => {
	queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== sessionKey[0] })
	const state: SessionState = { status: 'signed-out', expired }
	queryClient.setQueryData(sessionKey, state)
}

const startSession = (queryClient: QueryClient, session: CurrentSession) => {
	const state: SessionState = { status: 'signed-in', session }
	queryClient.setQueryData(sessionKey, state)
}

export const useSession = () =>
	useQuery({
		queryKey: sessionKey,
		queryFn: async (): Promise<SessionState> => {
			try {
				return { status: 'signed-in', session: await getSession() }
			} catch (error) {
				if (!(error instanceof ApiError)) throw error
				if (error.code === 'UNAUTHENTICATED') return { status: 'signed-out', expired: false }
				if (error.code === 'SESSION_ENDED') return { status: 'signed-out', expired: true }
				throw error
			}
		},
		staleTime: Infinity
	})

export const useSignIn = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: signIn,
		onSuccess: (session) => startSession(queryClient, session)
	})
}

export const useSignUp = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: signUp,
		onSuccess: (session) => startSession(queryClient, session)
	})
}

export const useSignOut = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: () => signOut().catch(() => undefined),
		onSettled: () => endSession(queryClient, { expired: false })
	})
}
