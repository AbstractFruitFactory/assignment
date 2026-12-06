import { createBrowserRouter, Navigate } from 'react-router'
import { DashboardRoute } from './routes/DashboardRoute'
import { RedirectIfSignedIn } from './routes/RedirectIfSignedIn'
import { RequireSession } from './routes/RequireSession'
import { RootRoute } from './routes/RootRoute'
import { SignInRoute } from './routes/SignInRoute'
import { SignUpRoute } from './routes/SignUpRoute'

export const router = createBrowserRouter([
	{
		element: <RootRoute />,
		children: [
			{
				path: '/',
				element: <RequireSession />,
				children: [{ index: true, element: <DashboardRoute /> }]
			},
			{
				element: <RedirectIfSignedIn />,
				children: [
					{ path: '/sign-in', element: <SignInRoute /> },
					{ path: '/sign-up', element: <SignUpRoute /> }
				]
			},
			{ path: '*', element: <Navigate to="/" replace /> }
		]
	}
])
