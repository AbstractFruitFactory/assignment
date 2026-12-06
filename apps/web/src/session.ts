import type { CurrentSession } from '@app/shared'
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { getSession, signIn, signOut, signUp } from './api/auth'
import { ApiError } from './api/client'

const sessionKey = ['session'] as const

export const endSession = (queryClient: QueryClient) => {
	queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== sessionKey[0] })
	queryClient.setQueryData<CurrentSession | null>(sessionKey, null)
}

const startSession = (queryClient: QueryClient, session: CurrentSession) => {
	queryClient.setQueryData<CurrentSession | null>(sessionKey, session)
}

export const useSession = () =>
	useQuery({
		queryKey: sessionKey,
		queryFn: async (): Promise<CurrentSession | null> => {
			try {
				return await getSession()
			} catch (error) {
				if (
					error instanceof ApiError &&
					(error.code === 'UNAUTHENTICATED' || error.code === 'SESSION_ENDED')
				) {
					return null
				}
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
		onSettled: () => endSession(queryClient)
	})
}
