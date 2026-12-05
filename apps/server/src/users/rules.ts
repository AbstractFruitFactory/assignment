import type { UpdateUserInput } from '@app/shared'
import { AppError } from '../errors'
import type { User } from './user'

export const assertCanUpdateUser = (actorId: string, current: User, changes: UpdateUserInput) => {
	if (actorId === current.id && changes.status === 'inactive') {
		throw new AppError('SELF_MODIFICATION', 'You cannot deactivate your own account')
	}
	const renames =
		(changes.firstName !== undefined && changes.firstName !== current.firstName) ||
		(changes.lastName !== undefined && changes.lastName !== current.lastName)
	if (renames && current.status === 'inactive') {
		throw new AppError(
			'INACTIVE_USER_NAME_CHANGE',
			'First and last name cannot be changed while the user is inactive'
		)
	}
}

export const assertCanDeleteUser = (actorId: string, targetId: string) => {
	if (actorId === targetId) {
		throw new AppError('SELF_MODIFICATION', 'You cannot delete your own account')
	}
}

export const assertCanCreateSession = (user: User) => {
	if (user.status === 'inactive') {
		throw new AppError('USER_INACTIVE', 'This account is inactive')
	}
}
