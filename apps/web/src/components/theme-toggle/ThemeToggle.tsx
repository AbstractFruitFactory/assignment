import styles from './ThemeToggle.module.css'

type ThemeToggleProps = {
	theme: 'light' | 'dark'
	onToggle: () => void
}

export const ThemeToggle = ({ theme, onToggle }: ThemeToggleProps) => {
	const next = theme === 'dark' ? 'light' : 'dark'
	return (
		<button
			type="button"
			className={styles.toggle}
			onClick={onToggle}
			aria-label={`Switch to ${next} theme`}
			title={`Switch to ${next} theme`}
		>
			{theme === 'dark' ? (
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<circle cx="12" cy="12" r="4" />
					<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
				</svg>
			) : (
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
				</svg>
			)}
		</button>
	)
}
