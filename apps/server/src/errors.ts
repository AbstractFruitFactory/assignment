import type { ErrorCode } from '@app/shared'

export class AppError extends Error {
	readonly code: ErrorCode

	constructor(code: ErrorCode, message: string) {
		super(message)
		this.name = 'AppError'
		this.code = code
	}
}
