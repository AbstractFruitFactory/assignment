import { expect, test } from '@playwright/test'
import {
	createUserViaApi,
	fillSignIn,
	fillSignUp,
	newUser,
	PASSWORD,
	sessionToken,
	signUpViaApi
} from './helpers'

test('shows the sign-up page when there is no session', async ({ page }) => {
	await page.goto('/')

	await expect(page).toHaveURL(/\/sign-up$/)
	await expect(page.getByRole('heading', { name: 'Create an account' })).toBeVisible()
})

test('moves between sign-up and sign-in', async ({ page }) => {
	await page.goto('/sign-up')

	await page.getByRole('link', { name: 'Sign in' }).click()
	await expect(page).toHaveURL(/\/sign-in$/)
	await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()

	await page.getByRole('link', { name: 'Create one' }).click()
	await expect(page).toHaveURL(/\/sign-up$/)
})

test('checks that the passwords match before signing up', async ({ page }) => {
	const signUpRequests: string[] = []
	page.on('request', (request) => {
		if (request.url().endsWith('/api/auth/sign-up')) signUpRequests.push(request.url())
	})
	await page.goto('/sign-up')

	await fillSignUp(page, newUser(), 'a-different-password')

	await expect(page.getByText('Passwords do not match')).toBeVisible()
	expect(signUpRequests).toHaveLength(0)
})

test('signs up, greets the user and logs out to the sign-in page', async ({ page }) => {
	const user = newUser({ firstName: 'Ada' })
	await page.goto('/sign-up')

	await fillSignUp(page, user)

	await expect(page).toHaveURL('/')
	await expect(page.getByText('Hello Ada')).toBeVisible()

	await page.getByRole('button', { name: 'Log out' }).click()

	await expect(page).toHaveURL(/\/sign-in$/)
	await page.goto('/')
	await expect(page).toHaveURL(/\/sign-up$/)
})

test('keeps the session across reloads', async ({ page }) => {
	await page.goto('/sign-up')
	await fillSignUp(page, newUser({ firstName: 'Grace' }))
	await expect(page.getByText('Hello Grace')).toBeVisible()

	await page.reload()

	await expect(page.getByText('Hello Grace')).toBeVisible()
	expect(await page.evaluate(() => document.cookie)).toBe('')
})

test('signs in with valid credentials and rejects invalid ones', async ({ page, request }) => {
	const user = await signUpViaApi(request, { firstName: 'Linus' })
	await page.goto('/sign-in')

	await fillSignIn(page, user.email, 'not-the-password')
	await expect(page.getByRole('alert')).toHaveText('Incorrect email or password.')

	await fillSignIn(page, user.email, PASSWORD)
	await expect(page).toHaveURL('/')
	await expect(page.getByText('Hello Linus')).toBeVisible()
})

test('does not let inactive users sign in', async ({ page, request }) => {
	await signUpViaApi(request)
	const inactive = await createUserViaApi(request, { status: 'inactive' })
	await page.goto('/sign-in')

	await fillSignIn(page, inactive.email, PASSWORD)

	await expect(page.getByRole('alert')).toHaveText(
		'This account is inactive. Contact an administrator.'
	)
	await expect(page).toHaveURL(/\/sign-in$/)
})

test('returns to sign-in when the session ends while in use', async ({ page, request }) => {
	const user = await signUpViaApi(page.request, { firstName: 'Mary' })
	await page.goto('/')
	await expect(page.getByText('Hello Mary')).toBeVisible()

	const signOut = await request.post('/api/auth/sign-out', {
		headers: { cookie: `session=${await sessionToken(page)}` }
	})
	expect(signOut.status()).toBe(204)
	await page.getByRole('button', { name: `Edit Mary ${user.lastName}` }).click()
	await page.getByRole('dialog').getByLabel('First name').fill('Maria')
	await page.getByRole('button', { name: 'Save changes' }).click()

	await expect(page).toHaveURL(/\/sign-in$/)
	await expect(page.getByRole('status')).toHaveText('Your session has ended. Please sign in again.')
})
