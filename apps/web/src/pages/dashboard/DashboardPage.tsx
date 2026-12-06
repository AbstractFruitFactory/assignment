import type { CreateUserInput, UpdateUserInput, User, UserPage } from '@app/shared'
import { errorMessage } from '../../api/errors'
import { Alert } from '../../components/alert/Alert'
import { Badge } from '../../components/badge/Badge'
import { Button } from '../../components/button/Button'
import { Dialog } from '../../components/dialog/Dialog'
import { Pagination } from '../../components/pagination/Pagination'
import { CreateUserForm } from './CreateUserForm'
import styles from './DashboardPage.module.css'
import { DeleteUserConfirm } from './DeleteUserConfirm'
import { EditUserForm } from './EditUserForm'

export type DashboardDialog =
	{ kind: 'create' } | { kind: 'edit'; user: User } | { kind: 'delete'; user: User } | null

type DashboardPageProps = {
	currentUserId: string
	users: UserPage | undefined
	loading: boolean
	refreshing: boolean
	error: unknown
	onRetry: () => void
	onPageChange: (page: number) => void
	dialog: DashboardDialog
	onOpenDialog: (dialog: NonNullable<DashboardDialog>) => void
	onCloseDialog: () => void
	onCreate: (input: CreateUserInput) => void
	onUpdate: (user: User, changes: UpdateUserInput) => void
	onDelete: (user: User) => void
	mutation: { pending: boolean; error: unknown }
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

const dialogTitle = (dialog: NonNullable<DashboardDialog>) =>
	dialog.kind === 'create' ? 'New user' : dialog.kind === 'edit' ? 'Edit user' : 'Delete user'

export const DashboardPage = ({
	currentUserId,
	users,
	loading,
	refreshing,
	error,
	onRetry,
	onPageChange,
	dialog,
	onOpenDialog,
	onCloseDialog,
	onCreate,
	onUpdate,
	onDelete,
	mutation
}: DashboardPageProps) => {
	const first = users && users.total > 0 ? (users.page - 1) * users.pageSize + 1 : 0
	const last = users ? first + users.items.length - 1 : 0

	return (
		<section className={styles.page}>
			<title>Users · User Admin</title>
			<header className={styles.toolbar}>
				<div>
					<h1 className={styles.title}>Users</h1>
					<p className={styles.subtitle}>
						{users ? `${users.total} ${users.total === 1 ? 'user' : 'users'}` : ' '}
					</p>
				</div>
				<Button onClick={() => onOpenDialog({ kind: 'create' })}>New user</Button>
			</header>

			{error && !users ? (
				<div className={styles.error}>
					<Alert>{errorMessage(error)}</Alert>
					<Button variant="secondary" onClick={onRetry}>
						Try again
					</Button>
				</div>
			) : (
				<div className={styles.card}>
					<div className={styles.tableScroll}>
						<table className={styles.table} aria-busy={loading || refreshing}>
							<thead>
								<tr>
									<th scope="col">Name</th>
									<th scope="col">Email</th>
									<th scope="col">Status</th>
									<th scope="col" className={styles.numeric}>
										Logins
									</th>
									<th scope="col">Created</th>
									<th scope="col">Last updated</th>
									<th scope="col">
										<span className={styles.visuallyHidden}>Actions</span>
									</th>
								</tr>
							</thead>
							<tbody className={refreshing ? styles.refreshing : undefined}>
								{loading ? (
									<tr>
										<td colSpan={7} className={styles.placeholder} role="status">
											Loading users…
										</td>
									</tr>
								) : users && users.items.length > 0 ? (
									users.items.map((user) => {
										const isSelf = user.id === currentUserId
										const name = `${user.firstName} ${user.lastName}`
										return (
											<tr key={user.id}>
												<td>
													<span className={styles.name}>{name}</span>
													{isSelf && <span className={styles.you}>You</span>}
												</td>
												<td className={styles.email}>{user.email}</td>
												<td>
													<Badge tone={user.status === 'active' ? 'success' : 'neutral'}>
														{user.status === 'active' ? 'Active' : 'Inactive'}
													</Badge>
												</td>
												<td className={styles.numeric}>{user.loginCount}</td>
												<td className={styles.date}>{dateFormat.format(user.createdAt)}</td>
												<td className={styles.date}>{dateFormat.format(user.updatedAt)}</td>
												<td>
													<div className={styles.rowActions}>
														<Button
															variant="secondary"
															size="sm"
															aria-label={`Edit ${name}`}
															onClick={() => onOpenDialog({ kind: 'edit', user })}
														>
															Edit
														</Button>
														<Button
															variant="secondary"
															size="sm"
															aria-label={`Delete ${name}`}
															disabled={isSelf}
															title={isSelf ? 'You cannot delete your own account' : undefined}
															onClick={() => onOpenDialog({ kind: 'delete', user })}
														>
															Delete
														</Button>
													</div>
												</td>
											</tr>
										)
									})
								) : (
									<tr>
										<td colSpan={7} className={styles.placeholder}>
											No users yet.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
					{users && users.totalPages > 0 && (
						<footer className={styles.footer}>
							<p className={styles.range}>
								Showing {first}–{last} of {users.total}
							</p>
							<Pagination
								page={users.page}
								totalPages={users.totalPages}
								onPageChange={onPageChange}
							/>
						</footer>
					)}
				</div>
			)}

			<Dialog
				open={dialog !== null}
				title={dialog ? dialogTitle(dialog) : ''}
				onClose={onCloseDialog}
			>
				{dialog?.kind === 'create' && (
					<CreateUserForm
						onSubmit={onCreate}
						onCancel={onCloseDialog}
						pending={mutation.pending}
						error={mutation.error}
					/>
				)}
				{dialog?.kind === 'edit' && (
					<EditUserForm
						key={dialog.user.id}
						user={dialog.user}
						isSelf={dialog.user.id === currentUserId}
						onSubmit={(changes) => onUpdate(dialog.user, changes)}
						onCancel={onCloseDialog}
						pending={mutation.pending}
						error={mutation.error}
					/>
				)}
				{dialog?.kind === 'delete' && (
					<DeleteUserConfirm
						user={dialog.user}
						onConfirm={() => onDelete(dialog.user)}
						onCancel={onCloseDialog}
						pending={mutation.pending}
						error={mutation.error}
					/>
				)}
			</Dialog>
		</section>
	)
}
