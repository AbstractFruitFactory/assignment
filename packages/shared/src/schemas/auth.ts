import { z } from 'zod'
import { dateTimeSchema, emailSchema, nameSchema, passwordSchema, userSchema } from './users'

export const signUpSchema = z.strictObject({
	firstName: nameSchema,
	lastName: nameSchema,
	email: emailSchema,
	password: passwordSchema
})

export const signInSchema = z.strictObject({
	email: emailSchema,
	password: z.string().min(1, 'Required').max(128, 'Must be at most 128 characters')
})

export const currentSessionSchema = z.object({
	expiresAt: dateTimeSchema,
	user: userSchema
})

export type SignUpInput = z.infer<typeof signUpSchema>
export type SignInInput = z.infer<typeof signInSchema>
export type CurrentSession = z.infer<typeof currentSessionSchema>
