import type { ReactNode } from 'react'
import styles from './Badge.module.css'

type BadgeProps = { tone: 'success' | 'neutral'; children: ReactNode }

export const Badge = ({ tone, children }: BadgeProps) => (
	<span className={`${styles.badge} ${styles[tone]}`}>{children}</span>
)
