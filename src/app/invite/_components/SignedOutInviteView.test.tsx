import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { SignedOutInviteView } from './SignedOutInviteView';

vi.mock('../../_components/AuthLayout', () => ({
	AuthLayoutHeader: vi.fn(),
}));

vi.mock('./InviteRegistrationFlow', () => ({
	InviteRegistrationFlow: vi.fn(),
}));

describe('SignedOutInviteView', () => {
	it('renders (coverage only, no logic)', () => {
		render(
			<SignedOutInviteView
				email="test@example.com"
				plannerName="Test Planner"
				token="token-1"
			/>,
		);
	});
});
