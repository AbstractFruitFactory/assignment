import type { ReactNode } from 'react'
import type { Theme } from '../../theme'
import { Button } from '../button/Button'
import { ThemeToggle } from '../theme-toggle/ThemeToggle'
import styles from './AppShell.module.css'

type Account = {
	firstName: string
	signingOut: boolean
	onSignOut: () => void
}

type AppShellProps = {
	theme: Theme
	onToggleTheme: () => void
	account?: Account
	children: ReactNode
}

export const AppShell = ({ theme, onToggleTheme, account, children }: AppShellProps) => (
	<div className={styles.shell}>
		<header className={styles.header}>
			{account && <span className={styles.brand}>User Admin</span>}
			<div className={styles.actions}>
				{account && <span className={styles.greeting}>Hello {account.firstName}</span>}
				<ThemeToggle theme={theme} onToggle={onToggleTheme} />
				{account && (
					<Button
						variant="secondary"
						size="sm"
						onClick={account.onSignOut}
						loading={account.signingOut}
					>
						Log out
					</Button>
				)}
			</div>
		</header>
		<main className={styles.main}>{children}</main>
	</div>
)
