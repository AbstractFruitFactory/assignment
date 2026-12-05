import type { Repositories, Store } from '../store'
import type { Database, Executor } from './client'
import { createSessionsRepository } from './sessions'
import { createUsersRepository } from './users'

const createRepositories = (db: Executor): Repositories => ({
	users: createUsersRepository(db),
	sessions: createSessionsRepository(db)
})

export const createStore = (db: Database): Store => ({
	...createRepositories(db),
	transaction: (work) =>
		db.transaction((tx) => work({ ...createRepositories(tx), inTransaction: true }))
})
