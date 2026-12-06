import { userPageSchema, userSchema, type CreateUserInput, type UpdateUserInput } from '@app/shared'
import { request, requestWithoutContent } from './client'

export const USERS_PER_PAGE = 6

export const listUsers = (page: number) =>
	request(`/users?page=${page}&pageSize=${USERS_PER_PAGE}`, userPageSchema)

export const createUser = (input: CreateUserInput) =>
	request('/users', userSchema, { method: 'POST', body: input })

export const updateUser = (id: string, changes: UpdateUserInput) =>
	request(`/users/${id}`, userSchema, { method: 'PATCH', body: changes })

export const deleteUser = (id: string) =>
	requestWithoutContent(`/users/${id}`, { method: 'DELETE' })
