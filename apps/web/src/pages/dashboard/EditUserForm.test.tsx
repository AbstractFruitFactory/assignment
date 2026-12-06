import type { User } from '@app/shared'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EditUserForm } from './EditUserForm'

const user = (overrides: Partial<User> = {}): User => ({
	id: 'user-1',
	firstName: 'Ada',
	lastName: 'Lovelace',
	email: 'ada@example.com',
	status: 'active',
	loginCount: 3,
	createdAt: new Date('2026-01-01T00:00:00Z'),
	updatedAt: new Date('2026-01-02T00:00:00Z'),
	...overrides
})

const renderForm = (target: User, isSelf = false) => {
	const onSubmit = vi.fn()
	render(
		<EditUserForm
			user={target}
			isSelf={isSelf}
			onSubmit={onSubmit}
			onCancel={vi.fn()}
			pending={false}
			error={null}
		/>
	)
	return { onSubmit, user: userEvent.setup() }
}

describe('EditUserForm', () => {
	it('locks the names of an inactive user', () => {
		renderForm(user({ status: 'inactive' }))

		expect(screen.getByLabelText('First name')).toBeDisabled()
		expect(screen.getByLabelText('Last name')).toBeDisabled()
		expect(screen.getByText(/Activate the user first/)).toBeInTheDocument()
	})

	it('reactivates an inactive user without sending the locked names', async () => {
		const { onSubmit, user: actor } = renderForm(user({ status: 'inactive' }))

		await actor.selectOptions(screen.getByLabelText('Status'), 'active')
		await actor.click(screen.getByRole('button', { name: 'Save changes' }))

		expect(onSubmit).toHaveBeenCalledWith({ status: 'active' })
	})

	it('does not let you change your own status', () => {
		renderForm(user(), true)

		expect(screen.getByLabelText('Status')).toBeDisabled()
		expect(screen.getByLabelText('Status')).toHaveAccessibleDescription(
			'You cannot deactivate your own account.'
		)
	})

	it('sends only the fields that changed', async () => {
		const { onSubmit, user: actor } = renderForm(user())

		await actor.clear(screen.getByLabelText('First name'))
		await actor.type(screen.getByLabelText('First name'), 'Grace')
		await actor.click(screen.getByRole('button', { name: 'Save changes' }))

		expect(onSubmit).toHaveBeenCalledWith({ firstName: 'Grace' })
	})
})
