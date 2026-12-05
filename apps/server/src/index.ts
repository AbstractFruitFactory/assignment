import { buildApp } from './app'
import { createDatabase } from './db/client'
import { parseEnv } from './env'

const env = parseEnv(process.env)
const { db, close } = createDatabase(env.DATABASE_URL)
const app = await buildApp({ db, sessionTtlMs: env.SESSION_TTL_HOURS * 60 * 60 * 1000 })

app.addHook('onClose', async () => {
	await close()
})

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
	process.once(signal, () => {
		app.log.info({ signal }, 'shutting down')
		void app.close()
	})
}

await app.listen({ host: env.HOST, port: env.PORT })
