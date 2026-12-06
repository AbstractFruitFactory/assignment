import { Navigate, Outlet } from 'react-router'
import { LoadingScreen } from '../components/loading-screen/LoadingScreen'
import { useSession } from '../session'

export const RequireSession = () => {
	const { data: session, isPending } = useSession()
	if (isPending) return <LoadingScreen />
	if (!session) return <Navigate to="/sign-up" replace />
	return <Outlet />
}
