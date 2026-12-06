import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/client'
import { SignUpPage } from './SignUpPage'

const renderPage = (error: unknown = null) => {
	const onSubmit = vi.fn()
	render(
		<MemoryRouter>
			<SignUpPage onSubmit={onSubmit} pending={false} error={error} />
		</MemoryRouter>
	)
	return { onSubmit, user: userEvent.setup() }
}

const fill = async (user: ReturnType<typeof userEvent.setup>, confirmPassword: string) => {
	await user.type(screen.getByLabelText('First name'), 'Ada')
	await user.type(screen.getByLabelText('Last name'), 'Lovelace')
	await user.type(screen.getByLabelText('Email'), ' Ada@Example.com ')
	await user.type(screen.getByLabelText('Password'), 'correct-horse')
	await user.type(screen.getByLabelText('Confirm password'), confirmPassword)
	await user.click(screen.getByRole('button', { name: 'Create account' }))
}

describe('SignUpPage', () => {
	it('does not submit when the passwords do not match', async () => {
		const { onSubmit, user } = renderPage()

		await fill(user, 'something-else')

		expect(await screen.findByText('Passwords do not match')).toBeInTheDocument()
		expect(onSubmit).not.toHaveBeenCalled()
	})

	it('submits the parsed input without the confirmation', async () => {
		const { onSubmit, user } = renderPage()

		await fill(user, 'correct-horse')

		expect(onSubmit).toHaveBeenCalledWith({
			firstName: 'Ada',
			lastName: 'Lovelace',
			email: 'ada@example.com',
			password: 'correct-horse'
		})
	})

	it('shows field errors for invalid input', async () => {
		const { onSubmit, user } = renderPage()

		await user.click(screen.getByRole('button', { name: 'Create account' }))

		expect(await screen.findAllByText('Required')).toHaveLength(2)
		expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
		expect(screen.getByText('Must be at least 8 characters')).toBeInTheDocument()
		expect(onSubmit).not.toHaveBeenCalled()
	})

	it('asks for the confirmation when it is left empty', async () => {
		const { onSubmit, user } = renderPage()

		await user.type(screen.getByLabelText('Password'), 'correct-horse')
		await user.click(screen.getByRole('button', { name: 'Create account' }))

		expect(await screen.findByText('Confirm your password')).toBeInTheDocument()
		expect(screen.queryByText('Passwords do not match')).not.toBeInTheDocument()
		expect(onSubmit).not.toHaveBeenCalled()
	})

	it('shows a taken email next to the email field', () => {
		renderPage(
			new ApiError({ type: 'about:blank', title: 'Conflict', status: 409, code: 'EMAIL_TAKEN' })
		)

		expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(
			'An account with this email already exists.'
		)
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
	})
})
