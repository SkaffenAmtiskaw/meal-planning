import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { InvalidInviteView } from './InvalidInviteView';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_components', () => ({
	LinkButton: vi.fn(),
}));

describe('InvalidInviteView', () => {
	it('renders (coverage only, no logic)', () => {
		render(<InvalidInviteView />);
	});
});
