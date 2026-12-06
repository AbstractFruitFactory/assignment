import {
	emailSchema,
	nameSchema,
	userStatusSchema,
	type UpdateUserInput,
	type User
} from '@app/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ApiError } from '../../api/client'
import { errorMessage } from '../../api/errors'
import { Alert } from '../../components/alert/Alert'
import { Button } from '../../components/button/Button'
import { Form } from '../../components/form/Form'
import { Select } from '../../components/select/Select'
import { TextField } from '../../components/text-field/TextField'
import { statusOptions } from './status'
import styles from './UserForm.module.css'

const editUserFormSchema = z.object({
	firstName: nameSchema.optional(),
	lastName: nameSchema.optional(),
	email: emailSchema,
	status: userStatusSchema.optional()
})

type EditUserFormProps = {
	user: User
	isSelf: boolean
	onSubmit: (changes: UpdateUserInput) => void
	onCancel: () => void
	pending: boolean
	error: unknown
}

export const EditUserForm = ({
	user,
	isSelf,
	onSubmit,
	onCancel,
	pending,
	error
}: EditUserFormProps) => {
	const namesLocked = user.status === 'inactive'
	const {
		register,
		handleSubmit,
		formState: { errors, dirtyFields }
	} = useForm<z.input<typeof editUserFormSchema>, unknown, z.output<typeof editUserFormSchema>>({
		resolver: zodResolver(editUserFormSchema),
		defaultValues: {
			firstName: user.firstName,
			lastName: user.lastName,
			email: user.email,
			status: user.status
		}
	})
	const emailTaken = error instanceof ApiError && error.code === 'EMAIL_TAKEN'

	const submitChanges = (values: z.output<typeof editUserFormSchema>) =>
		onSubmit(
			Object.fromEntries(
				Object.entries(values).filter(
					([field, value]) => value !== undefined && dirtyFields[field as keyof typeof values]
				)
			)
		)

	return (
		<Form onSubmit={handleSubmit(submitChanges)}>
			{error && !emailTaken ? <Alert>{errorMessage(error)}</Alert> : null}
			<div className={styles.names}>
				<TextField
					label="First name"
					autoComplete="off"
					error={errors.firstName?.message}
					{...register('firstName', { disabled: namesLocked })}
				/>
				<TextField
					label="Last name"
					autoComplete="off"
					error={errors.lastName?.message}
					{...register('lastName', { disabled: namesLocked })}
				/>
			</div>
			{namesLocked && (
				<p className={styles.note}>
					Names cannot be changed while the user is inactive. Activate the user first.
				</p>
			)}
			<TextField
				label="Email"
				type="email"
				autoComplete="off"
				error={errors.email?.message ?? (emailTaken ? errorMessage(error) : undefined)}
				{...register('email')}
			/>
			<Select
				label="Status"
				options={statusOptions}
				hint={isSelf ? 'You cannot deactivate your own account.' : undefined}
				{...register('status', { disabled: isSelf })}
			/>
			<div className={styles.actions}>
				<Button type="button" variant="secondary" onClick={onCancel}>
					Cancel
				</Button>
				<Button type="submit" loading={pending}>
					Save changes
				</Button>
			</div>
		</Form>
	)
}
