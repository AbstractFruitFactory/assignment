import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: ['src/index.ts', 'src/migrate.ts'],
	format: 'esm',
	platform: 'node',
	target: 'node22',
	fixedExtension: false,
	deps: { alwaysBundle: [/^@app\//] },
	sourcemap: true,
	clean: true
})
