import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: 'primary' | 'secondary'
	loading?: boolean
}

export const Button = ({
	variant = 'primary',
	loading = false,
	disabled,
	className,
	children,
	...props
}: ButtonProps) => (
	<button
		{...props}
		className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
		disabled={disabled || loading}
		aria-busy={loading || undefined}
	>
		{children}
	</button>
)
