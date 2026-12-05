import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		globalSetup: ['./test/global-setup.ts'],
		fileParallelism: false,
		testTimeout: 15_000,
		hookTimeout: 120_000,
		coverage: {
			provider: 'v8',
			include: ['src/**/*.ts'],
			exclude: ['src/index.ts', 'src/migrate.ts', 'src/**/*.test.ts']
		}
	}
})
