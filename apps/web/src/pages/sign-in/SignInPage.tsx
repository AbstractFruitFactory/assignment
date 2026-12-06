import { signInSchema, type SignInInput } from '@app/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import type { z } from 'zod'
import { errorMessage } from '../../api/errors'
import { Alert } from '../../components/alert/Alert'
import { AuthLayout } from '../../components/auth-layout/AuthLayout'
import { Button } from '../../components/button/Button'
import { Form } from '../../components/form/Form'
import { TextField } from '../../components/text-field/TextField'

type SignInPageProps = {
	onSubmit: (input: SignInInput) => void
	pending: boolean
	error: unknown
	sessionEnded: boolean
}

export const SignInPage = ({ onSubmit, pending, error, sessionEnded }: SignInPageProps) => {
	const {
		register,
		handleSubmit,
		formState: { errors }
	} = useForm<z.input<typeof signInSchema>, unknown, SignInInput>({
		resolver: zodResolver(signInSchema)
	})

	return (
		<AuthLayout
			title="Sign in"
			description="Welcome back. Sign in to manage users."
			footer={
				<>
					No account yet? <Link to="/sign-up">Create one</Link>
				</>
			}
		>
			<Form onSubmit={handleSubmit((input) => onSubmit(input))}>
				{error ? (
					<Alert>{errorMessage(error)}</Alert>
				) : sessionEnded ? (
					<Alert tone="info">Your session has ended. Please sign in again.</Alert>
				) : null}
				<TextField
					label="Email"
					type="email"
					autoComplete="email"
					error={errors.email?.message}
					{...register('email')}
				/>
				<TextField
					label="Password"
					type="password"
					autoComplete="current-password"
					error={errors.password?.message}
					{...register('password')}
				/>
				<Button type="submit" loading={pending}>
					Sign in
				</Button>
			</Form>
		</AuthLayout>
	)
}
