import type { FormHTMLAttributes } from 'react'
import styles from './Form.module.css'

export const Form = ({ className, ...props }: FormHTMLAttributes<HTMLFormElement>) => (
	<form {...props} noValidate className={[styles.form, className].filter(Boolean).join(' ')} />
)
