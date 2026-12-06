import type { User } from '@app/shared'
import { errorMessage } from '../../api/errors'
import { Alert } from '../../components/alert/Alert'
import { Button } from '../../components/button/Button'
import styles from './UserForm.module.css'

type DeleteUserConfirmProps = {
	user: User
	onConfirm: () => void
	onCancel: () => void
	pending: boolean
	error: unknown
}

export const DeleteUserConfirm = ({
	user,
	onConfirm,
	onCancel,
	pending,
	error
}: DeleteUserConfirmProps) => (
	<>
		{error ? <Alert>{errorMessage(error)}</Alert> : null}
		<p>
			Delete{' '}
			<strong>
				{user.firstName} {user.lastName}
			</strong>{' '}
			({user.email})? This also ends their sessions and cannot be undone.
		</p>
		<div className={styles.actions}>
			<Button type="button" variant="secondary" onClick={onCancel}>
				Cancel
			</Button>
			<Button type="button" variant="danger" onClick={onConfirm} loading={pending}>
				Delete user
			</Button>
		</div>
	</>
)
