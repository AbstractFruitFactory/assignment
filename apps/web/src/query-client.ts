import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from './api/client'
import { endSession } from './session'

const isUnauthenticated = (error: unknown) =>
	error instanceof ApiError && (error.code === 'UNAUTHENTICATED' || error.code === 'SESSION_ENDED')

export const createQueryClient = () => {
	const queryClient: QueryClient = new QueryClient({
		queryCache: new QueryCache({
			onError: (error) => {
				if (isUnauthenticated(error)) endSession(queryClient, { expired: true })
			}
		}),
		mutationCache: new MutationCache({
			onError: (error) => {
				if (isUnauthenticated(error)) endSession(queryClient, { expired: true })
			}
		}),
		defaultOptions: {
			queries: {
				retry: (failureCount, error) =>
					!(error instanceof ApiError && error.status < 500) && failureCount < 2
			}
		}
	})
	return queryClient
}
