import { currentSessionSchema, type SignInInput, type SignUpInput } from '@app/shared'
import { request, requestWithoutContent } from './client'

export const signUp = (input: SignUpInput) =>
	request('/auth/sign-up', currentSessionSchema, { method: 'POST', body: input })

export const signIn = (input: SignInInput) =>
	request('/auth/sign-in', currentSessionSchema, { method: 'POST', body: input })

export const signOut = () => requestWithoutContent('/auth/sign-out', { method: 'POST' })

export const getSession = () => request('/auth/session', currentSessionSchema)
