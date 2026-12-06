import { SignInPage } from '../pages/sign-in/SignInPage'
import { useSession, useSignIn } from '../session'

export const SignInRoute = () => {
	const { data: state } = useSession()
	const signIn = useSignIn()
	return (
		<SignInPage
			onSubmit={(input) => signIn.mutate(input)}
			pending={signIn.isPending}
			error={signIn.error}
			sessionEnded={state?.status === 'signed-out' && state.expired}
		/>
	)
}
