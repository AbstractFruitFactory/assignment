import { SignInPage } from '../pages/sign-in/SignInPage'
import { useSignIn } from '../session'

export const SignInRoute = () => {
	const signIn = useSignIn()
	return (
		<SignInPage
			onSubmit={(input) => signIn.mutate(input)}
			pending={signIn.isPending}
			error={signIn.error}
		/>
	)
}
