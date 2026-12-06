import type { ReactNode } from 'react'
import styles from './Alert.module.css'

type AlertProps = {
	tone?: 'danger' | 'info'
	children: ReactNode
}

export const Alert = ({ tone = 'danger', children }: AlertProps) => (
	<div role={tone === 'danger' ? 'alert' : 'status'} className={`${styles.alert} ${styles[tone]}`}>
		{children}
	</div>
)
