import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { MoreMealsButton } from './MoreMealsButton';

import { useOpenDayInList } from './_hooks/useOpenDayInList';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('./_hooks/useOpenDayInList', () => ({ useOpenDayInList: vi.fn() }));

const DAY = DateTime.local(2024, 3, 15);

const openDayInList = vi.fn();

function renderButton(count: number) {
	return render(
		<MoreMealsButton day={DAY} count={count} tabIndex={-1} ref={vi.fn()} />,
	);
}

describe('MoreMealsButton', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useOpenDayInList).mockReturnValue(openDayInList);
	});

	it('is read as the number of meals and their day', () => {
		renderButton(2);

		expect(
			screen.getByRole('button', { name: '2 more meals on March 15' }),
		).toBeDefined();
	});

	it('is read in the singular for one meal', () => {
		renderButton(1);

		expect(
			screen.getByRole('button', { name: '1 more meal on March 15' }),
		).toBeDefined();
	});

	it('opens the list at its day when clicked', () => {
		renderButton(2);

		fireEvent.click(screen.getByRole('button'));

		expect(openDayInList).toHaveBeenCalledExactlyOnceWith(DAY);
	});
});
