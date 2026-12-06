import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

const KEY = 'theme'
const root = () => document.documentElement

const readStoredTheme = (): Theme | null => {
	try {
		const stored = localStorage.getItem(KEY)
		return stored === 'light' || stored === 'dark' ? stored : null
	} catch {
		return null
	}
}

const currentTheme = (): Theme => (root().dataset.theme === 'dark' ? 'dark' : 'light')

const subscribe = (onChange: () => void) => {
	const observer = new MutationObserver(onChange)
	observer.observe(root(), { attributeFilter: ['data-theme'] })
	const media = matchMedia('(prefers-color-scheme: dark)')
	const followSystem = (event: MediaQueryListEvent) => {
		if (!readStoredTheme()) root().dataset.theme = event.matches ? 'dark' : 'light'
	}
	media.addEventListener('change', followSystem)
	return () => {
		observer.disconnect()
		media.removeEventListener('change', followSystem)
	}
}

export const setTheme = (theme: Theme) => {
	try {
		localStorage.setItem(KEY, theme)
	} catch {}
	root().dataset.theme = theme
}

export const useTheme = () => {
	const theme = useSyncExternalStore(subscribe, currentTheme)
	return { theme, toggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark') }
}
