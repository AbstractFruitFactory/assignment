import { z } from 'zod'

export const errorCodeSchema = z.enum([
	'VALIDATION_FAILED',
	'UNAUTHENTICATED',
	'SESSION_ENDED',
	'INVALID_CREDENTIALS',
	'USER_INACTIVE',
	'USER_NOT_FOUND',
	'EMAIL_TAKEN',
	'INACTIVE_USER_NAME_CHANGE',
	'SELF_MODIFICATION',
	'NOT_FOUND',
	'INTERNAL'
])

export type ErrorCode = z.infer<typeof errorCodeSchema>

export const errorResponseSchema = z.object({
	type: z.string(),
	title: z.string(),
	status: z.number().int(),
	code: errorCodeSchema,
	detail: z.string().optional(),
	issues: z.array(z.object({ path: z.string(), message: z.string() })).optional()
})

export type ErrorResponse = z.infer<typeof errorResponseSchema>
