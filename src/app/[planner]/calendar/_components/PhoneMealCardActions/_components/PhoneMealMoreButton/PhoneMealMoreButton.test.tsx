import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { PhoneMealMoreButton } from './PhoneMealMoreButton';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('PhoneMealMoreButton', () => {
	it('renders (coverage only, no logic)', () => {
		render(<PhoneMealMoreButton meal={makeCalendarMeal()} />);
	});
});
