import { expect, test } from '@playwright/test'
import { createUserViaApi, newUser, signUpViaApi } from './helpers'

let admin: Awaited<ReturnType<typeof signUpViaApi>>

test.beforeEach(async ({ page }) => {
	admin = await signUpViaApi(page.request, { firstName: 'Admin' })
})

test('lists six users per page with pagination', async ({ page }) => {
	for (let i = 0; i < 7; i++) await createUserViaApi(page.request)
	await page.goto('/')

	await expect(page.locator('tbody tr')).toHaveCount(6)
	await expect(page.getByText(/^Showing 1–6 of \d+$/)).toBeVisible()

	await page.getByRole('button', { name: 'Page 2', exact: true }).click()

	await expect(page).toHaveURL(/\?page=2$/)
	await expect(page.getByText(/^Showing 7–\d+ of \d+$/)).toBeVisible()
	await expect(page.getByRole('button', { name: 'Page 2', exact: true })).toHaveAttribute(
		'aria-current',
		'page'
	)
})

test('creates a user and shows it on the first page', async ({ page }) => {
	for (let i = 0; i < 6; i++) await createUserViaApi(page.request)
	const user = newUser({ firstName: 'Hedy' })
	await page.goto('/?page=2')

	await page.getByRole('button', { name: 'New user' }).click()
	const dialog = page.getByRole('dialog', { name: 'New user' })
	await dialog.getByLabel('First name').fill(user.firstName)
	await dialog.getByLabel('Last name').fill(user.lastName)
	await dialog.getByLabel('Email').fill(user.email)
	await dialog.getByLabel('Password').fill(user.password)
	await dialog.getByRole('button', { name: 'Create user' }).click()

	await expect(dialog).toBeHidden()
	await expect(page).toHaveURL('/')
	const row = page.getByRole('row', { name: new RegExp(user.email) })
	await expect(row).toContainText(`${user.firstName} ${user.lastName}`)
	await expect(row).toContainText('Active')
})

test('updates a user', async ({ page }) => {
	const target = await createUserViaApi(page.request)
	await page.goto('/')

	await page.getByRole('button', { name: `Edit ${target.name}` }).click()
	const dialog = page.getByRole('dialog', { name: 'Edit user' })
	await dialog.getByLabel('First name').fill('Renamed')
	await dialog.getByLabel('Status').selectOption('inactive')
	await dialog.getByRole('button', { name: 'Save changes' }).click()

	await expect(dialog).toBeHidden()
	const row = page.getByRole('row', { name: new RegExp(target.email) })
	await expect(row).toContainText(`Renamed ${target.lastName}`)
	await expect(row).toContainText('Inactive')
})

test('does not allow renaming an inactive user', async ({ page }) => {
	const target = await createUserViaApi(page.request, { status: 'inactive' })
	await page.goto('/')

	await page.getByRole('button', { name: `Edit ${target.name}` }).click()
	const dialog = page.getByRole('dialog', { name: 'Edit user' })

	await expect(dialog.getByLabel('First name')).toBeDisabled()
	await expect(dialog.getByLabel('Last name')).toBeDisabled()
	await expect(dialog.getByText(/Activate the user first/)).toBeVisible()
})

test('deletes a user after confirmation', async ({ page }) => {
	const target = await createUserViaApi(page.request)
	await page.goto('/')

	await page.getByRole('button', { name: `Delete ${target.name}` }).click()
	const dialog = page.getByRole('dialog', { name: 'Delete user' })
	await expect(dialog).toContainText(target.email)
	await dialog.getByRole('button', { name: 'Delete user' }).click()

	await expect(dialog).toBeHidden()
	await expect(page.getByRole('row', { name: new RegExp(target.email) })).toHaveCount(0)
})

test('does not let you delete your own account', async ({ page }) => {
	await page.goto('/')

	await expect(
		page.getByRole('button', { name: `Delete ${admin.firstName} ${admin.lastName}` })
	).toBeDisabled()
})
