import type { ErrorCode, ErrorResponse } from '@app/shared'
import type { FastifyReply } from 'fastify'
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod'
import { STATUS_CODES } from 'node:http'
import { AppError } from '../errors'

const statusByCode: Record<ErrorCode, number> = {
	VALIDATION_FAILED: 400,
	UNAUTHENTICATED: 401,
	SESSION_ENDED: 401,
	INVALID_CREDENTIALS: 401,
	USER_INACTIVE: 403,
	USER_NOT_FOUND: 404,
	NOT_FOUND: 404,
	EMAIL_TAKEN: 409,
	INACTIVE_USER_NAME_CHANGE: 409,
	SELF_MODIFICATION: 409,
	INTERNAL: 500
}

const isClientError = (error: unknown): error is Error & { statusCode: number } =>
	error instanceof Error &&
	'statusCode' in error &&
	typeof error.statusCode === 'number' &&
	error.statusCode >= 400 &&
	error.statusCode < 500

const problem = (
	status: number,
	code: ErrorCode,
	detail?: string,
	issues?: ErrorResponse['issues']
): ErrorResponse => ({
	type: 'about:blank',
	title: STATUS_CODES[status] ?? 'Error',
	status,
	code,
	detail,
	issues
})

export const errorResponse = (code: ErrorCode, detail?: string, issues?: ErrorResponse['issues']) =>
	problem(statusByCode[code], code, detail, issues)

export const toErrorResponse = (error: unknown): ErrorResponse => {
	if (error instanceof AppError) return errorResponse(error.code, error.message)
	if (hasZodFastifySchemaValidationErrors(error)) {
		return errorResponse(
			'VALIDATION_FAILED',
			'The request is invalid',
			error.validation.map((issue) => ({
				path: [error.validationContext, ...issue.instancePath.split('/').filter(Boolean)].join('.'),
				message: issue.message ?? 'Invalid value'
			}))
		)
	}
	if (isClientError(error)) {
		return problem(error.statusCode, 'VALIDATION_FAILED', error.message)
	}
	return errorResponse('INTERNAL', 'An unexpected error occurred')
}

export const sendErrorResponse = (reply: FastifyReply, body: ErrorResponse) =>
	reply.code(body.status).type('application/problem+json').send(body)
