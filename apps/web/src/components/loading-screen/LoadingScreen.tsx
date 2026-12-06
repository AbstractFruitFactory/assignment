import styles from './LoadingScreen.module.css'

export const LoadingScreen = () => (
	<div className={styles.screen} role="status">
		<span className={styles.spinner} aria-hidden="true" />
		<span className={styles.label}>Loading…</span>
	</div>
)
