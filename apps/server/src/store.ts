import type { SessionsRepository } from './auth/session'
import type { UsersRepository } from './users/user'

export interface Repositories {
	users: UsersRepository
	sessions: SessionsRepository
}

export interface Transaction extends Repositories {
	readonly inTransaction: true
}

export interface Store extends Repositories {
	transaction<T>(work: (tx: Transaction) => Promise<T>): Promise<T>
}
