import { useId, type InputHTMLAttributes } from 'react'
import styles from './TextField.module.css'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
	label: string
	hint?: string
	error?: string
}

export const TextField = ({ label, hint, error, id, ...props }: TextFieldProps) => {
	const generatedId = useId()
	const inputId = id ?? generatedId
	const hintId = `${inputId}-hint`
	const errorId = `${inputId}-error`
	const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ')

	return (
		<div className={styles.field}>
			<label htmlFor={inputId} className={styles.label}>
				{label}
			</label>
			<input
				{...props}
				id={inputId}
				className={styles.input}
				aria-invalid={error ? true : undefined}
				aria-describedby={describedBy || undefined}
			/>
			{hint && (
				<p id={hintId} className={styles.hint}>
					{hint}
				</p>
			)}
			{error && (
				<p id={errorId} className={styles.error}>
					{error}
				</p>
			)}
		</div>
	)
}
