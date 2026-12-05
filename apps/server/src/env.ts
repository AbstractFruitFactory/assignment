import { z } from 'zod'

const envSchema = z.object({
	DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
	HOST: z.string().default('0.0.0.0'),
	PORT: z.coerce.number().int().positive().default(3000),
	SESSION_TTL_HOURS: z.coerce.number().int().positive().default(168)
})

export type Env = z.infer<typeof envSchema>

export const parseEnv = (env: NodeJS.ProcessEnv): Env => envSchema.parse(env)
