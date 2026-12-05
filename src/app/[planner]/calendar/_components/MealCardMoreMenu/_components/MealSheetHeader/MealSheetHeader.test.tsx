import { render } from '@testing-library/react';
import { describe, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';

import { MealSheetHeader } from './MealSheetHeader';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('MealSheetHeader', () => {
	it('renders (coverage only, no logic)', () => {
		render(<MealSheetHeader meal={makeCalendarMeal()} />);
	});
});
