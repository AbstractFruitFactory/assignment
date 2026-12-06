import { Outlet, useNavigate } from 'react-router'
import { AppShell } from '../components/app-shell/AppShell'
import { useSession, useSignOut } from '../session'
import { useTheme } from '../theme'

export const RootRoute = () => {
	const { data: state } = useSession()
	const { theme, toggleTheme } = useTheme()
	const signOut = useSignOut()
	const navigate = useNavigate()

	const account =
		state?.status === 'signed-in'
			? {
					firstName: state.session.user.firstName,
					signingOut: signOut.isPending,
					onSignOut: () =>
						signOut.mutate(undefined, {
							onSettled: () => navigate('/sign-in', { replace: true, flushSync: true })
						})
				}
			: undefined

	return (
		<AppShell theme={theme} onToggleTheme={toggleTheme} account={account}>
			<Outlet />
		</AppShell>
	)
}
