import { signUpSchema, type SignUpInput } from '@app/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import { ApiError } from '../../api/client'
import { errorMessage } from '../../api/errors'
import { Alert } from '../../components/alert/Alert'
import { AuthLayout } from '../../components/auth-layout/AuthLayout'
import { Button } from '../../components/button/Button'
import { Form } from '../../components/form/Form'
import { TextField } from '../../components/text-field/TextField'
import styles from './SignUpPage.module.css'

export const signUpFormSchema = signUpSchema
	.extend({ confirmPassword: z.string().min(1, 'Confirm your password') })
	.refine((values) => values.password === values.confirmPassword, {
		message: 'Passwords do not match',
		path: ['confirmPassword']
	})

type SignUpPageProps = {
	onSubmit: (input: SignUpInput) => void
	pending: boolean
	error: unknown
}

export const SignUpPage = ({ onSubmit, pending, error }: SignUpPageProps) => {
	const {
		register,
		handleSubmit,
		formState: { errors }
	} = useForm<z.input<typeof signUpFormSchema>, unknown, z.output<typeof signUpFormSchema>>({
		resolver: zodResolver(signUpFormSchema)
	})
	const emailTaken = error instanceof ApiError && error.code === 'EMAIL_TAKEN'

	return (
		<AuthLayout
			title="Create an account"
			description="Sign up to start managing users."
			footer={
				<>
					Already have an account? <Link to="/sign-in">Sign in</Link>
				</>
			}
		>
			<Form onSubmit={handleSubmit(({ confirmPassword: _, ...input }) => onSubmit(input))}>
				{error && !emailTaken ? <Alert>{errorMessage(error)}</Alert> : null}
				<div className={styles.names}>
					<TextField
						label="First name"
						autoComplete="given-name"
						error={errors.firstName?.message}
						{...register('firstName')}
					/>
					<TextField
						label="Last name"
						autoComplete="family-name"
						error={errors.lastName?.message}
						{...register('lastName')}
					/>
				</div>
				<TextField
					label="Email"
					type="email"
					autoComplete="email"
					error={errors.email?.message ?? (emailTaken ? errorMessage(error) : undefined)}
					{...register('email')}
				/>
				<TextField
					label="Password"
					type="password"
					autoComplete="new-password"
					error={errors.password?.message}
					{...register('password')}
				/>
				<TextField
					label="Confirm password"
					type="password"
					autoComplete="new-password"
					error={errors.confirmPassword?.message}
					{...register('confirmPassword')}
				/>
				<Button type="submit" loading={pending}>
					Create account
				</Button>
			</Form>
		</AuthLayout>
	)
}
