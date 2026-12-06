import type { ErrorCode } from '@app/shared'
import { ApiError } from './client'

const messages: Partial<Record<ErrorCode, string>> = {
	INVALID_CREDENTIALS: 'Incorrect email or password.',
	USER_INACTIVE: 'This account is inactive. Contact an administrator.',
	EMAIL_TAKEN: 'An account with this email already exists.',
	INACTIVE_USER_NAME_CHANGE: 'Names cannot be changed while the user is inactive.',
	SELF_MODIFICATION: 'You cannot deactivate or delete your own account.',
	USER_NOT_FOUND: 'This user no longer exists.'
}

export const errorMessage = (error: unknown) =>
	(error instanceof ApiError && messages[error.code]) || 'Something went wrong. Please try again.'
