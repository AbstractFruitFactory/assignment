import { useNavigate } from 'react-router'
import { WelcomePage } from '../pages/welcome/WelcomePage'
import { useSession, useSignOut } from '../session'

export const WelcomeRoute = () => {
	const { data: session } = useSession()
	const signOut = useSignOut()
	const navigate = useNavigate()

	if (!session) return null

	return (
		<WelcomePage
			firstName={session.user.firstName}
			signingOut={signOut.isPending}
			onSignOut={() =>
				signOut.mutate(undefined, {
					onSettled: () => navigate('/sign-in', { replace: true, flushSync: true })
				})
			}
		/>
	)
}
