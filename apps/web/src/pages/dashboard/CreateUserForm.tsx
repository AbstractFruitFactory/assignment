import { createUserSchema, type CreateUserInput } from '@app/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { ApiError } from '../../api/client'
import { errorMessage } from '../../api/errors'
import { Alert } from '../../components/alert/Alert'
import { Button } from '../../components/button/Button'
import { Form } from '../../components/form/Form'
import { Select } from '../../components/select/Select'
import { TextField } from '../../components/text-field/TextField'
import { statusOptions } from './status'
import styles from './UserForm.module.css'

type CreateUserFormProps = {
	onSubmit: (input: CreateUserInput) => void
	onCancel: () => void
	pending: boolean
	error: unknown
}

export const CreateUserForm = ({ onSubmit, onCancel, pending, error }: CreateUserFormProps) => {
	const {
		register,
		handleSubmit,
		formState: { errors }
	} = useForm<z.input<typeof createUserSchema>, unknown, CreateUserInput>({
		resolver: zodResolver(createUserSchema),
		defaultValues: { status: 'active' }
	})
	const emailTaken = error instanceof ApiError && error.code === 'EMAIL_TAKEN'

	return (
		<Form onSubmit={handleSubmit((input) => onSubmit(input))}>
			{error && !emailTaken ? <Alert>{errorMessage(error)}</Alert> : null}
			<div className={styles.names}>
				<TextField
					label="First name"
					autoComplete="off"
					error={errors.firstName?.message}
					{...register('firstName')}
				/>
				<TextField
					label="Last name"
					autoComplete="off"
					error={errors.lastName?.message}
					{...register('lastName')}
				/>
			</div>
			<TextField
				label="Email"
				type="email"
				autoComplete="off"
				error={errors.email?.message ?? (emailTaken ? errorMessage(error) : undefined)}
				{...register('email')}
			/>
			<TextField
				label="Password"
				type="password"
				autoComplete="new-password"
				hint="At least 8 characters. Share it with the user securely."
				error={errors.password?.message}
				{...register('password')}
			/>
			<Select label="Status" options={statusOptions} {...register('status')} />
			<div className={styles.actions}>
				<Button type="button" variant="secondary" onClick={onCancel}>
					Cancel
				</Button>
				<Button type="submit" loading={pending}>
					Create user
				</Button>
			</div>
		</Form>
	)
}
