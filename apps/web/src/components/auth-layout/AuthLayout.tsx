import type { ReactNode } from 'react'
import styles from './AuthLayout.module.css'

type AuthLayoutProps = {
	title: string
	description: string
	children: ReactNode
	footer: ReactNode
}

export const AuthLayout = ({ title, description, children, footer }: AuthLayoutProps) => (
	<main className={styles.page}>
		<title>{`${title} · User Admin`}</title>
		<section className={styles.card}>
			<header className={styles.header}>
				<h1 className={styles.title}>{title}</h1>
				<p className={styles.description}>{description}</p>
			</header>
			{children}
			<footer className={styles.footer}>{footer}</footer>
		</section>
	</main>
)
