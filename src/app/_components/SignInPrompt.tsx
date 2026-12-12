import { AuthLayoutHeader, AuthLayoutRoot } from './AuthLayout';
import { SignInFlow } from './SignInFlow';

import { OneTapSignInWrapper } from '../_hooks/useOneTap/OneTapSignInWrapper';

export const SignInPrompt = () => {
	return (
		<OneTapSignInWrapper>
			<AuthLayoutRoot>
				<AuthLayoutHeader>
					In order to use the meal planner, you must sign in.
				</AuthLayoutHeader>
				<SignInFlow />
			</AuthLayoutRoot>
		</OneTapSignInWrapper>
	);
};
