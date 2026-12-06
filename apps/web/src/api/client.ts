import { errorResponseSchema, type ErrorCode, type ErrorResponse } from '@app/shared'
import type { z } from 'zod'

export class ApiError extends Error {
	readonly status: number
	readonly code: ErrorCode
	readonly issues: ErrorResponse['issues']

	constructor({ status, code, detail, title, issues }: ErrorResponse) {
		super(detail ?? title)
		this.name = 'ApiError'
		this.status = status
		this.code = code
		this.issues = issues
	}
}

type RequestOptions = {
	method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
	body?: unknown
}

const send = async (path: string, { method = 'GET', body }: RequestOptions) => {
	const response = await fetch(`/api${path}`, {
		method,
		headers: body === undefined ? {} : { 'content-type': 'application/json' },
		body: body === undefined ? undefined : JSON.stringify(body)
	})
	if (!response.ok) {
		const parsed = errorResponseSchema.safeParse(await response.json().catch(() => null))
		throw parsed.success
			? new ApiError(parsed.data)
			: new ApiError({
					type: 'about:blank',
					title: response.statusText || 'Request failed',
					status: response.status,
					code: 'INTERNAL'
				})
	}
	return response
}

export const request = async <Schema extends z.ZodType>(
	path: string,
	schema: Schema,
	options: RequestOptions = {}
): Promise<z.output<Schema>> => schema.decode(await (await send(path, options)).json())

export const requestWithoutContent = async (path: string, options: RequestOptions = {}) => {
	await send(path, options)
}
