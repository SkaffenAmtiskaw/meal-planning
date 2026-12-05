import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { makeCalendarMeal } from '#builders/calendarMeal';

import { ReorderMealMenuItems } from './ReorderMealMenuItems';

vi.mock('@/_components', () => ({
	AdaptiveMenuItem: vi.fn(
		({
			description,
			onClick,
			children,
		}: {
			description?: ReactNode;
			onClick: () => void;
			children: ReactNode;
		}) => (
			<button type="button" onClick={onClick}>
				{children}, {description}
			</button>
		),
	),
}));

const lunch = makeCalendarMeal({ name: 'Lunch' });
const dinner = makeCalendarMeal({ name: 'Dinner - Meatless' });
const onReorder = vi.fn();

const moveUp = () => screen.queryByRole('button', { name: /^Move up/ });
const moveDown = () => screen.queryByRole('button', { name: /^Move down/ });

describe('ReorderMealMenuItems', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('offers Move up past the meal before, and Move down past the meal after', () => {
		render(
			<ReorderMealMenuItems
				neighbours={{ before: lunch, after: dinner }}
				onReorder={onReorder}
			/>,
		);

		expect(moveUp()?.textContent).toBe('Move up, Before Lunch');
		expect(moveDown()?.textContent).toBe('Move down, After Dinner - Meatless');
	});

	it('offers no Move up to the first meal of its day', () => {
		render(
			<ReorderMealMenuItems
				neighbours={{ after: dinner }}
				onReorder={onReorder}
			/>,
		);

		expect(moveUp()).toBeNull();
		expect(moveDown()).toBeTruthy();
	});

	it('offers no Move down to the last meal of its day', () => {
		render(
			<ReorderMealMenuItems
				neighbours={{ before: lunch }}
				onReorder={onReorder}
			/>,
		);

		expect(moveUp()).toBeTruthy();
		expect(moveDown()).toBeNull();
	});

	it('offers neither to the only meal of its day', () => {
		render(<ReorderMealMenuItems neighbours={{}} onReorder={onReorder} />);

		expect(moveUp()).toBeNull();
		expect(moveDown()).toBeNull();
	});

	it.each([
		['Move up', 'up'],
		['Move down', 'down'],
	])('moves the meal %s when chosen', (label, direction) => {
		render(
			<ReorderMealMenuItems
				neighbours={{ before: lunch, after: dinner }}
				onReorder={onReorder}
			/>,
		);

		fireEvent.click(
			screen.getByRole('button', { name: new RegExp(`^${label}`) }),
		);

		expect(onReorder).toHaveBeenCalledWith(direction);
	});
});
