import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { LinkButton } from '@/_components';

import { ExpiredInviteView } from './ExpiredInviteView';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_components', () => ({
	LinkButton: vi.fn(),
}));

describe('ExpiredInviteView', () => {
	it('links Continue to Sign In to the plain sign-in page', () => {
		render(<ExpiredInviteView email="test@example.com" />);

		expect(LinkButton).toHaveBeenCalledWith(
			expect.objectContaining({
				href: '/',
				children: 'Continue to Sign In',
			}),
			undefined,
		);
	});
});
