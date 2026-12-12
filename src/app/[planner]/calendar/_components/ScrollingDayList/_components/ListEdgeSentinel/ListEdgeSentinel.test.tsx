import { render } from '@testing-library/react';
import { it, vi } from 'vitest';

import { ListEdgeSentinel } from './ListEdgeSentinel';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

it('renders (coverage only, no logic)', () => {
	render(<ListEdgeSentinel rootRef={{ current: null }} onReach={vi.fn()} />);
});
