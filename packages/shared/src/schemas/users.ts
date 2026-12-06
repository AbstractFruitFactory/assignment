import { z } from 'zod'

export const userStatusSchema = z.enum(['active', 'inactive'])

export const nameSchema = z
	.string()
	.trim()
	.min(1, 'Required')
	.max(100, 'Must be at most 100 characters')

export const emailSchema = z
	.string()
	.trim()
	.toLowerCase()
	.pipe(z.email('Enter a valid email address').max(254, 'Must be at most 254 characters'))

export const passwordSchema = z
	.string()
	.min(8, 'Must be at least 8 characters')
	.max(128, 'Must be at most 128 characters')

export const dateTimeSchema = z.codec(z.iso.datetime(), z.date(), {
	decode: (value) => new Date(value),
	encode: (date) => date.toISOString()
})

export const userSchema = z.object({
	id: z.uuid(),
	firstName: z.string(),
	lastName: z.string(),
	email: z.string(),
	status: userStatusSchema,
	loginCount: z.number().int(),
	createdAt: dateTimeSchema,
	updatedAt: dateTimeSchema
})

export const createUserSchema = z.strictObject({
	firstName: nameSchema,
	lastName: nameSchema,
	email: emailSchema,
	password: passwordSchema,
	status: userStatusSchema.default('active')
})

export const updateUserSchema = z
	.strictObject({
		firstName: nameSchema.optional(),
		lastName: nameSchema.optional(),
		email: emailSchema.optional(),
		status: userStatusSchema.optional()
	})
	.refine((patch) => Object.keys(patch).length > 0, 'Provide at least one field to update')

export const userIdParamsSchema = z.object({ id: z.uuid() })

export const listUsersQuerySchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	pageSize: z.coerce.number().int().min(1).max(50).default(6)
})

export const userPageSchema = z.object({
	items: z.array(userSchema),
	page: z.number().int(),
	pageSize: z.number().int(),
	total: z.number().int(),
	totalPages: z.number().int()
})

export type UserStatus = z.infer<typeof userStatusSchema>
export type User = z.infer<typeof userSchema>
export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>
export type UserPage = z.infer<typeof userPageSchema>
