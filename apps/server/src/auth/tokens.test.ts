import { describe, expect, it } from 'vitest'
import { generateSessionToken, hashSessionToken } from './tokens'

describe('session tokens', () => {
	it('generates unique 256-bit tokens', () => {
		const token = generateSessionToken()
		expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/)
		expect(generateSessionToken()).not.toBe(token)
	})

	it('hashes tokens deterministically without exposing them', () => {
		const token = generateSessionToken()
		expect(hashSessionToken(token)).toBe(hashSessionToken(token))
		expect(hashSessionToken(token)).not.toContain(token)
	})
})
