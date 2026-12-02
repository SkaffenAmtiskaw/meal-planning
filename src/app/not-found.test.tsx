import { render } from '@testing-library/react';
import { describe, test, vi } from 'vitest';

import NotFound from './not-found';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('NotFound', () => {
	test('renders (coverage only, no logic)', () => {
		render(<NotFound />);
	});
});
