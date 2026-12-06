import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/client'
import { SignInPage } from './SignInPage'

const renderPage = (error: unknown = null) => {
	const onSubmit = vi.fn()
	render(
		<MemoryRouter>
			<SignInPage onSubmit={onSubmit} pending={false} error={error} />
		</MemoryRouter>
	)
	return { onSubmit, user: userEvent.setup() }
}

describe('SignInPage', () => {
	it('submits the credentials', async () => {
		const { onSubmit, user } = renderPage()

		await user.type(screen.getByLabelText('Email'), 'ada@example.com')
		await user.type(screen.getByLabelText('Password'), 'correct-horse')
		await user.click(screen.getByRole('button', { name: 'Sign in' }))

		expect(onSubmit).toHaveBeenCalledWith({ email: 'ada@example.com', password: 'correct-horse' })
	})

	it('shows the reason a sign-in failed', () => {
		renderPage(
			new ApiError({
				type: 'about:blank',
				title: 'Unauthorized',
				status: 401,
				code: 'INVALID_CREDENTIALS'
			})
		)

		expect(screen.getByRole('alert')).toHaveTextContent('Incorrect email or password.')
	})
})
