import { Navigate, Outlet } from 'react-router'
import { LoadingScreen } from '../components/loading-screen/LoadingScreen'
import { useSession } from '../session'

export const RequireSession = () => {
	const { data: state, isPending } = useSession()
	if (isPending) return <LoadingScreen />
	if (state?.status !== 'signed-in') {
		return <Navigate to={state?.expired ? '/sign-in' : '/sign-up'} replace />
	}
	return <Outlet />
}
