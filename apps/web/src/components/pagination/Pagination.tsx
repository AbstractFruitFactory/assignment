import styles from './Pagination.module.css'

type PaginationProps = {
	page: number
	totalPages: number
	onPageChange: (page: number) => void
}

const pageItems = (page: number, totalPages: number): (number | 'gap')[] => {
	if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1)
	const pages = [1, page - 1, page, page + 1, totalPages].filter(
		(candidate, index, all) =>
			candidate >= 1 && candidate <= totalPages && all.indexOf(candidate) === index
	)
	return pages.flatMap((current, index) =>
		index > 0 && current - pages[index - 1]! > 1 ? ['gap' as const, current] : [current]
	)
}

export const Pagination = ({ page, totalPages, onPageChange }: PaginationProps) => (
	<nav aria-label="Pagination" className={styles.pagination}>
		<button
			type="button"
			className={styles.item}
			disabled={page <= 1}
			onClick={() => onPageChange(page - 1)}
		>
			Previous
		</button>
		{pageItems(page, totalPages).map((item, index) =>
			item === 'gap' ? (
				<span key={`gap-${index}`} className={styles.gap} aria-hidden="true">
					…
				</span>
			) : (
				<button
					key={item}
					type="button"
					className={styles.item}
					aria-current={item === page ? 'page' : undefined}
					aria-label={`Page ${item}`}
					onClick={() => onPageChange(item)}
				>
					{item}
				</button>
			)
		)}
		<button
			type="button"
			className={styles.item}
			disabled={page >= totalPages}
			onClick={() => onPageChange(page + 1)}
		>
			Next
		</button>
	</nav>
)
