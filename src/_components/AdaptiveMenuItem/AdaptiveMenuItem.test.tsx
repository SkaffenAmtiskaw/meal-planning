import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { AdaptiveMenuItem } from './AdaptiveMenuItem';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('AdaptiveMenuItem', () => {
	it('renders (coverage only, no logic)', () => {
		render(
			<AdaptiveMenuItem icon={null} onClick={vi.fn()}>
				Duplicate…
			</AdaptiveMenuItem>,
		);
	});
});
