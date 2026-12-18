import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { ListDayGutter } from './ListDayGutter';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('./ListDayDate', () => ({ DAY_NUMBER_CENTER: '0px' }));

describe('ListDayGutter', () => {
	it('renders (coverage only, no logic)', () => {
		render(<ListDayGutter heading="Sat 15" addMealButton="+" />);
	});
});
