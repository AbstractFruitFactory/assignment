import type { User } from '@app/shared'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DashboardPage } from './DashboardPage'

const user = (id: string, firstName: string): User => ({
	id,
	firstName,
	lastName: 'Example',
	email: `${firstName.toLowerCase()}@example.com`,
	status: 'active',
	loginCount: 1,
	createdAt: new Date('2026-01-01T00:00:00Z'),
	updatedAt: new Date('2026-01-01T00:00:00Z')
})

describe('DashboardPage', () => {
	it('does not let you delete your own account', () => {
		render(
			<DashboardPage
				currentUserId="me"
				users={{
					items: [user('me', 'Ada'), user('other', 'Grace')],
					page: 1,
					pageSize: 6,
					total: 2,
					totalPages: 1
				}}
				loading={false}
				refreshing={false}
				error={null}
				onRetry={vi.fn()}
				onPageChange={vi.fn()}
				dialog={null}
				onOpenDialog={vi.fn()}
				onCloseDialog={vi.fn()}
				onCreate={vi.fn()}
				onUpdate={vi.fn()}
				onDelete={vi.fn()}
				mutation={{ pending: false, error: null }}
			/>
		)

		expect(screen.getByRole('button', { name: 'Delete Ada Example' })).toBeDisabled()
		expect(screen.getByRole('button', { name: 'Delete Grace Example' })).toBeEnabled()
	})
})
