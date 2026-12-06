import { useId, type SelectHTMLAttributes } from 'react'
import fieldStyles from '../text-field/TextField.module.css'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
	label: string
	options: { value: string; label: string }[]
	hint?: string
}

export const Select = ({ label, options, hint, id, ...props }: SelectProps) => {
	const generatedId = useId()
	const selectId = id ?? generatedId
	const hintId = `${selectId}-hint`

	return (
		<div className={fieldStyles.field}>
			<label htmlFor={selectId} className={fieldStyles.label}>
				{label}
			</label>
			<select
				{...props}
				id={selectId}
				className={fieldStyles.input}
				aria-describedby={hint ? hintId : undefined}
			>
				{options.map((option) => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
			{hint && (
				<p id={hintId} className={fieldStyles.hint}>
					{hint}
				</p>
			)}
		</div>
	)
}
