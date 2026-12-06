import { defineConfig, devices } from '@playwright/test'

const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:8080'

export default defineConfig({
	testDir: './e2e',
	workers: 1,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	use: {
		baseURL,
		trace: 'retain-on-failure'
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	webServer: {
		command: 'docker compose up --build',
		cwd: '../..',
		url: `${baseURL}/api/health`,
		reuseExistingServer: true,
		timeout: 300_000,
		stdout: 'ignore',
		stderr: 'pipe'
	}
})
