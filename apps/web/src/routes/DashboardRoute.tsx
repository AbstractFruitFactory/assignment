import type { UpdateUserInput, User } from '@app/shared'
import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { AppShell } from '../components/app-shell/AppShell'
import { DashboardPage, type DashboardDialog } from '../pages/dashboard/DashboardPage'
import { useSession, useSignOut } from '../session'
import { useCreateUser, useDeleteUser, useUpdateUser, useUsers } from '../users'

const parsePage = (value: string | null) => {
	const page = Number(value)
	return Number.isInteger(page) && page >= 1 ? page : 1
}

export const DashboardRoute = () => {
	const { data: state } = useSession()
	const signOut = useSignOut()
	const navigate = useNavigate()
	const [searchParams, setSearchParams] = useSearchParams()
	const page = parsePage(searchParams.get('page'))
	const users = useUsers(page)
	const [dialog, setDialog] = useState<DashboardDialog>(null)
	const createUser = useCreateUser()
	const updateUser = useUpdateUser()
	const deleteUser = useDeleteUser()

	if (state?.status !== 'signed-in') return null
	const { session } = state

	const totalPages = users.data?.totalPages ?? 0
	if (!users.isPlaceholderData && totalPages > 0 && page > totalPages) {
		return <Navigate to={`/?page=${totalPages}`} replace />
	}

	const activeMutation =
		dialog?.kind === 'create' ? createUser : dialog?.kind === 'edit' ? updateUser : deleteUser
	const closeDialog = () => setDialog(null)

	return (
		<AppShell
			firstName={session.user.firstName}
			signingOut={signOut.isPending}
			onSignOut={() =>
				signOut.mutate(undefined, {
					onSettled: () => navigate('/sign-in', { replace: true, flushSync: true })
				})
			}
		>
			<DashboardPage
				currentUserId={session.user.id}
				users={users.data}
				loading={users.isPending}
				refreshing={users.isPlaceholderData}
				error={users.error}
				onRetry={() => users.refetch()}
				onPageChange={(next) => setSearchParams(next === 1 ? {} : { page: String(next) })}
				dialog={dialog}
				onOpenDialog={(next) => {
					createUser.reset()
					updateUser.reset()
					deleteUser.reset()
					setDialog(next)
				}}
				onCloseDialog={closeDialog}
				onCreate={(input) =>
					createUser.mutate(input, {
						onSuccess: () => {
							closeDialog()
							setSearchParams({})
						}
					})
				}
				onUpdate={(user: User, changes: UpdateUserInput) =>
					Object.keys(changes).length === 0
						? closeDialog()
						: updateUser.mutate({ id: user.id, changes }, { onSuccess: closeDialog })
				}
				onDelete={(user) => deleteUser.mutate(user.id, { onSuccess: closeDialog })}
				mutation={{ pending: activeMutation.isPending, error: activeMutation.error }}
			/>
		</AppShell>
	)
}
