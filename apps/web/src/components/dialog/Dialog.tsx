import { useEffect, useId, useRef, type ReactNode } from 'react'
import styles from './Dialog.module.css'

type DialogProps = {
	open: boolean
	title: string
	onClose: () => void
	children: ReactNode
}

export const Dialog = ({ open, title, onClose, children }: DialogProps) => {
	const ref = useRef<HTMLDialogElement>(null)
	const titleId = useId()

	useEffect(() => {
		const dialog = ref.current
		if (!dialog) return
		if (open && !dialog.open) dialog.showModal()
		if (!open && dialog.open) dialog.close()
	}, [open])

	return (
		<dialog
			ref={ref}
			className={styles.dialog}
			aria-labelledby={titleId}
			onCancel={(event) => {
				event.preventDefault()
				onClose()
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget) onClose()
			}}
		>
			{open && (
				<div className={styles.content}>
					<h2 id={titleId} className={styles.title}>
						{title}
					</h2>
					{children}
				</div>
			)}
		</dialog>
	)
}
