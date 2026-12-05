export const USER_STATUSES = ['active', 'inactive'] as const

export type UserStatus = (typeof USER_STATUSES)[number]

export type User = {
	id: string
	firstName: string
	lastName: string
	email: string
	passwordHash: string
	status: UserStatus
	loginCount: number
	createdAt: Date
	updatedAt: Date
}

export type NewUser = Pick<User, 'firstName' | 'lastName' | 'email' | 'passwordHash'> &
	Partial<Pick<User, 'status'>>

export type UserChanges = Partial<Pick<User, 'firstName' | 'lastName' | 'email' | 'status'>>

export interface UsersRepository {
	findById(id: string): Promise<User | undefined>
	findByIdForUpdate(id: string): Promise<User | undefined>
	findByEmail(email: string): Promise<User | undefined>
	list(page: number, pageSize: number): Promise<{ items: User[]; total: number }>
	insert(values: NewUser): Promise<User>
	update(id: string, changes: UserChanges): Promise<User | undefined>
	incrementLoginCount(id: string): Promise<User>
	delete(id: string): Promise<boolean>
}
