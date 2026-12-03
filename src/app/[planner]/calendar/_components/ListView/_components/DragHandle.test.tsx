import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { DragHandle } from './DragHandle';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('DragHandle', () => {
	it('renders (coverage only, no logic)', () => {
		render(<DragHandle />);
	});
});
