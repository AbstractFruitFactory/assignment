import { SignUpPage } from '../pages/sign-up/SignUpPage'
import { useSignUp } from '../session'

export const SignUpRoute = () => {
	const signUp = useSignUp()
	return (
		<SignUpPage
			onSubmit={(input) => signUp.mutate(input)}
			pending={signUp.isPending}
			error={signUp.error}
		/>
	)
}
