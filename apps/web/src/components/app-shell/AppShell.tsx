import type { ReactNode } from 'react'
import { Button } from '../button/Button'
import styles from './AppShell.module.css'

type AppShellProps = {
	firstName: string
	onSignOut: () => void
	signingOut: boolean
	children: ReactNode
}

export const AppShell = ({ firstName, onSignOut, signingOut, children }: AppShellProps) => (
	<div className={styles.shell}>
		<header className={styles.header}>
			<span className={styles.brand}>User Admin</span>
			<div className={styles.account}>
				<span className={styles.greeting}>Hello {firstName}</span>
				<Button variant="secondary" size="sm" onClick={onSignOut} loading={signingOut}>
					Log out
				</Button>
			</div>
		</header>
		<main className={styles.main}>{children}</main>
	</div>
)
