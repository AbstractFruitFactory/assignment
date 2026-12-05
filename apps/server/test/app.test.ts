import type { ErrorResponse } from '@app/shared'
import { describe, expect, it } from 'vitest'
import { setupTestApp } from './helpers'

const { app } = await setupTestApp()

describe('app', () => {
	it('reports health', async () => {
		const response = await app.inject({ method: 'GET', url: '/api/health' })
		expect(response.statusCode).toBe(200)
		expect(response.json()).toEqual({ status: 'ok' })
	})

	it('returns problem details for unknown routes', async () => {
		const response = await app.inject({ method: 'GET', url: '/api/nope' })
		expect(response.statusCode).toBe(404)
		expect(response.json<ErrorResponse>().code).toBe('NOT_FOUND')
	})

	it('returns problem details for malformed JSON', async () => {
		const response = await app.inject({
			method: 'POST',
			url: '/api/auth/sign-in',
			headers: { 'content-type': 'application/json' },
			payload: '{"email":'
		})
		expect(response.statusCode).toBe(400)
		expect(response.json<ErrorResponse>().code).toBe('VALIDATION_FAILED')
	})

	it('keeps the status and title of other client errors', async () => {
		const response = await app.inject({
			method: 'POST',
			url: '/api/auth/sign-in',
			headers: { 'content-type': 'application/xml' },
			payload: '<email />'
		})
		expect(response.statusCode).toBe(415)
		expect(response.json<ErrorResponse>()).toMatchObject({
			status: 415,
			title: 'Unsupported Media Type'
		})
	})
})
