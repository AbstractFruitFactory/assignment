import type { UpdateUserInput } from '@app/shared'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createUser, deleteUser, listUsers, updateUser } from './api/users'
import { sessionKey, type SessionState } from './session'

const usersKey = ['users'] as const

export const useUsers = (page: number) =>
	useQuery({
		queryKey: [...usersKey, page],
		queryFn: () => listUsers(page),
		placeholderData: keepPreviousData
	})

export const useCreateUser = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: createUser,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKey })
	})
}

export const useUpdateUser = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: ({ id, changes }: { id: string; changes: UpdateUserInput }) =>
			updateUser(id, changes),
		onSuccess: (user) => {
			queryClient.setQueryData<SessionState>(sessionKey, (state) =>
				state?.status === 'signed-in' && state.session.user.id === user.id
					? { ...state, session: { ...state.session, user } }
					: state
			)
			return queryClient.invalidateQueries({ queryKey: usersKey })
		}
	})
}

export const useDeleteUser = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: deleteUser,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKey })
	})
}
