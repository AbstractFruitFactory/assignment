import { expect, test } from '@playwright/test'

test.describe('with a light system theme', () => {
	test.use({ colorScheme: 'light' })

	test('remembers the chosen theme when the app is reopened', async ({ page, context }) => {
		await page.goto('/sign-in')
		const html = page.locator('html')
		await expect(html).toHaveAttribute('data-theme', 'light')

		await page.getByRole('button', { name: 'Switch to dark theme' }).click()
		await expect(html).toHaveAttribute('data-theme', 'dark')
		await page.close()

		const reopened = await context.newPage()
		await reopened.goto('/sign-in')

		await expect(reopened.locator('html')).toHaveAttribute('data-theme', 'dark')
		await expect(reopened.getByRole('button', { name: 'Switch to light theme' })).toBeVisible()
	})
})

test.describe('with a dark system theme', () => {
	test.use({ colorScheme: 'dark' })

	test('follows the system theme until one is chosen', async ({ page }) => {
		await page.goto('/sign-in')

		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
	})
})
