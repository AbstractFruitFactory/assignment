import { useId, type InputHTMLAttributes } from 'react'
import styles from './TextField.module.css'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
	label: string
	error?: string
}

export const TextField = ({ label, error, id, ...props }: TextFieldProps) => {
	const generatedId = useId()
	const inputId = id ?? generatedId
	const errorId = `${inputId}-error`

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
				aria-describedby={error ? errorId : undefined}
			/>
			{error && (
				<p id={errorId} className={styles.error}>
					{error}
				</p>
			)}
		</div>
	)
}
