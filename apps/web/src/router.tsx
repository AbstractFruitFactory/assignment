import { createBrowserRouter, Navigate } from 'react-router'
import { RedirectIfSignedIn } from './routes/RedirectIfSignedIn'
import { RequireSession } from './routes/RequireSession'
import { SignInRoute } from './routes/SignInRoute'
import { SignUpRoute } from './routes/SignUpRoute'
import { WelcomeRoute } from './routes/WelcomeRoute'

export const router = createBrowserRouter([
	{
		path: '/',
		element: <RequireSession />,
		children: [{ index: true, element: <WelcomeRoute /> }]
	},
	{
		element: <RedirectIfSignedIn />,
		children: [
			{ path: '/sign-in', element: <SignInRoute /> },
			{ path: '/sign-up', element: <SignUpRoute /> }
		]
	},
	{ path: '*', element: <Navigate to="/" replace /> }
])
