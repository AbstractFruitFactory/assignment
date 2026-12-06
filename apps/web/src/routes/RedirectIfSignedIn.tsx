import { Navigate, Outlet } from 'react-router'
import { LoadingScreen } from '../components/loading-screen/LoadingScreen'
import { useSession } from '../session'

export const RedirectIfSignedIn = () => {
	const { data: session, isPending } = useSession()
	if (isPending) return <LoadingScreen />
	if (session) return <Navigate to="/" replace />
	return <Outlet />
}
