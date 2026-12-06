import { Button } from '../../components/button/Button'
import styles from './WelcomePage.module.css'

type WelcomePageProps = {
	firstName: string
	onSignOut: () => void
	signingOut: boolean
}

export const WelcomePage = ({ firstName, onSignOut, signingOut }: WelcomePageProps) => (
	<div className={styles.page}>
		<title>User Admin</title>
		<header className={styles.header}>
			<span className={styles.brand}>User Admin</span>
			<Button variant="secondary" onClick={onSignOut} loading={signingOut}>
				Log out
			</Button>
		</header>
		<main className={styles.main}>
			<h1 className={styles.greeting}>Hello {firstName}</h1>
		</main>
	</div>
)
