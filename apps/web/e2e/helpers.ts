import { expect, type APIRequestContext, type Page } from '@playwright/test'

export const PASSWORD = 'e2e-password-1'

let counter = 0

export const unique = () => `${Date.now().toString(36)}${(counter++).toString(36)}`

export const newUser = (overrides: Partial<NewUser> = {}): NewUser => {
	const id = unique()
	return {
		firstName: 'Erin',
		lastName: `Tester${id}`,
		email: `e2e-${id}@example.com`,
		password: PASSWORD,
		...overrides
	}
}

type NewUser = { firstName: string; lastName: string; email: string; password: string }

export const signUpViaApi = async (
	request: APIRequestContext,
	overrides: Partial<NewUser> = {}
) => {
	const user = newUser(overrides)
	const response = await request.post('/api/auth/sign-up', { data: user })
	expect(response.status()).toBe(201)
	const session = (await response.json()) as { user: { id: string } }
	return { ...user, id: session.user.id }
}

export const createUserViaApi = async (
	request: APIRequestContext,
	overrides: Partial<NewUser> & { status?: 'active' | 'inactive' } = {}
) => {
	const user = { ...newUser(), ...overrides }
	const response = await request.post('/api/users', { data: user })
	expect(response.status()).toBe(201)
	return { ...user, name: `${user.firstName} ${user.lastName}` }
}

export const sessionToken = async (page: Page) => {
	const cookies = await page.context().cookies()
	const session = cookies.find(({ name }) => name === 'session')
	if (!session) throw new Error('the page has no session cookie')
	return session.value
}

export const fillSignUp = async (page: Page, user: NewUser, confirmPassword = user.password) => {
	await page.getByLabel('First name').fill(user.firstName)
	await page.getByLabel('Last name').fill(user.lastName)
	await page.getByLabel('Email').fill(user.email)
	await page.getByLabel('Password', { exact: true }).fill(user.password)
	await page.getByLabel('Confirm password').fill(confirmPassword)
	await page.getByRole('button', { name: 'Create account' }).click()
}

export const fillSignIn = async (page: Page, email: string, password: string) => {
	await page.getByLabel('Email').fill(email)
	await page.getByLabel('Password').fill(password)
	await page.getByRole('button', { name: 'Sign in' }).click()
}
