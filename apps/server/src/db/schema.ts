import { index, integer, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { USER_STATUSES } from '../users/user'

export const USERS_EMAIL_UNIQUE = 'users_email_unique'

export const userStatus = pgEnum('user_status', USER_STATUSES)

export const users = pgTable(
	'users',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		firstName: text('first_name').notNull(),
		lastName: text('last_name').notNull(),
		email: text('email').notNull().unique(USERS_EMAIL_UNIQUE),
		passwordHash: text('password_hash').notNull(),
		status: userStatus('status').notNull().default('active'),
		loginCount: integer('login_count').notNull().default(0),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [index('users_created_at_id_idx').on(table.createdAt, table.id)]
)

export const sessions = pgTable(
	'sessions',
	{
		id: text('id').primaryKey(),
		userId: uuid('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
		terminatedAt: timestamp('terminated_at', { withTimezone: true })
	},
	(table) => [index('sessions_user_id_idx').on(table.userId)]
)
