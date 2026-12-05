import { hash, verify } from '@node-rs/argon2'

export const hashPassword = (password: string) => hash(password)

export const verifyPassword = (passwordHash: string, password: string) =>
	verify(passwordHash, password)

let dummyHash: Promise<string> | undefined

export const verifyAgainstDummyHash = async (password: string) => {
	dummyHash ??= hash('dummy-password-for-timing')
	await verify(await dummyHash, password)
	return false
}
