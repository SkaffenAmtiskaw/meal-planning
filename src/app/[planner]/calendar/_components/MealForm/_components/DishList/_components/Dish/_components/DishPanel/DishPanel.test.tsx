import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { DishPanel } from './DishPanel';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('DishPanel', () => {
	it('renders (coverage only, no logic)', () => {
		render(<DishPanel>{null}</DishPanel>);
	});
});
