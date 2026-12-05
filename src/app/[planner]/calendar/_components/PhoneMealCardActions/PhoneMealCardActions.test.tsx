import { render, screen } from '@testing-library/react';
import { beforeEach, describe, vi } from 'vitest';

import type {
	ButtonHTMLAttributes,
	MouseEvent,
	ReactElement,
	ReactNode,
} from 'react';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { useMealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn';
import type { MealCardMoreMenuTrigger } from '#calendar/_components/MealCardMoreMenu/types';
import { MoveMealPicker } from '#calendar/_components/MoveMealPicker/MoveMealPicker';
import { it } from '#test';
import { useCanWrite } from '@/app/[planner]/_components';

import { PhoneMealCardActions } from './PhoneMealCardActions';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);

vi.mock(
	'#calendar/_components/_hooks/useEditMealButtonProps/useEditMealButtonProps',
	() => ({ useEditMealButtonProps: vi.fn(() => ({})) }),
);

vi.mock('@/_components', () => ({
	PillButton: vi.fn(
		({
			children,
			'aria-label': ariaLabel,
		}: ButtonHTMLAttributes<HTMLButtonElement>) => (
			<button type="button" aria-label={ariaLabel}>
				{children}
			</button>
		),
	),
}));

vi.mock('#calendar/_components/MealCardMoreMenu/MealCardMoreMenu', () => ({
	MealCardMoreMenu: vi.fn(
		({
			renderTrigger,
			children,
		}: {
			renderTrigger: (trigger: MealCardMoreMenuTrigger) => ReactElement;
			children?: ReactNode;
		}) => (
			<>
				{renderTrigger({ opened: false, onClick: vi.fn(), ref: null })}
				{children}
			</>
		),
	),
}));

vi.mock(
	'#calendar/_components/MoveMealPicker/MoveMealPicker',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MoveMealPicker/MoveMealPicker'
		),
);

vi.mock(
	'#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn'
		),
);

const meal = makeCalendarMeal({ name: 'Dinner - Meatless' });
const returnFocus = vi.fn();

describe('PhoneMealCardActions', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMealFocusReturn).mockReturnValue({
			buttonRef: { current: null },
			returnFocus,
		});
	});

	it.byAccessLevels(
		'offers Edit, Move to… and ⋯ to members who can write',
		({ accessLevel, expect }) => {
			vi.mocked(useCanWrite).mockReturnValue(accessLevel !== 'read');

			render(<PhoneMealCardActions meal={meal} plannerId="planner-1" />);

			expect(screen.queryByRole('button', { name: 'Edit' }))
				.atMinLevel('write')
				.toBeTruthy();
			expect(
				screen.queryByRole('button', { name: 'Move to…, Dinner - Meatless' }),
			)
				.atMinLevel('write')
				.toBeTruthy();
			expect(
				screen.queryByRole('button', {
					name: 'More actions for Dinner - Meatless',
				}),
			)
				.atMinLevel('write')
				.toBeTruthy();
		},
	);

	it("puts the card's own items in its ⋯ menu", ({ expect }) => {
		vi.mocked(useCanWrite).mockReturnValue(true);

		render(
			<PhoneMealCardActions
				meal={meal}
				plannerId="planner-1"
				menuItems={<button type="button">Move up</button>}
			/>,
		);

		expect(screen.getByRole('button', { name: 'Move up' })).toBeTruthy();
	});

	it('ignores taps on Move to… while a move is saving', ({ expect }) => {
		vi.mocked(useCanWrite).mockReturnValue(true);
		render(<PhoneMealCardActions meal={meal} plannerId="planner-1" />);
		const renderTrigger =
			vi.mocked(MoveMealPicker).mock.lastCall?.[0].renderTrigger;
		const onClick = vi.fn();
		const pill = (busy: boolean) =>
			(
				renderTrigger?.({ opened: false, onClick, busy }) as ReactElement<
					ButtonHTMLAttributes<HTMLButtonElement>
				>
			).props;

		pill(true).onClick?.({} as MouseEvent<HTMLButtonElement>);

		expect(onClick).not.toHaveBeenCalled();
		expect(pill(true)['aria-disabled']).toBe(true);
		expect(pill(false).onClick).toBe(onClick);
		expect(pill(false)['aria-disabled']).toBeUndefined();
	});

	it('moves the meal and sends focus back to its card', ({ expect }) => {
		vi.mocked(useCanWrite).mockReturnValue(true);

		render(<PhoneMealCardActions meal={meal} plannerId="planner-1" />);

		expect(useMealFocusReturn).toHaveBeenCalledWith(meal.id);
		expect(vi.mocked(MoveMealPicker).mock.lastCall?.[0]).toMatchObject({
			meal,
			plannerId: 'planner-1',
			returnFocus,
		});
	});
});
