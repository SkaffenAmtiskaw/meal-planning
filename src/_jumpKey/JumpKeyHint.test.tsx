import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { JumpKeyHint } from './JumpKeyHint';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('JumpKeyHint', () => {
	it('renders (coverage only, no logic)', () => {
		render(<JumpKeyHint />);
	});
});
