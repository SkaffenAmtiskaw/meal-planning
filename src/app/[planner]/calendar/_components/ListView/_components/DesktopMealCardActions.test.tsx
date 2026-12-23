import { render, screen } from '@testing-library/react';
import { beforeEach, describe, vi } from 'vitest';

import type { ReactElement } from 'react';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { useMealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn';
import { FOCUS_MARKERS } from '#calendar/_components/_utils/focusMarkers';
import { MealCardMoreMenu } from '#calendar/_components/MealCardMoreMenu/MealCardMoreMenu';
import type { MealCardMoreMenuTrigger } from '#calendar/_components/MealCardMoreMenu/types';
import { MoveMealPicker } from '#calendar/_components/MoveMealPicker/MoveMealPicker';
import { it } from '#test';
import { useCanWrite } from '@/app/[planner]/_components';

import { DesktopMealCardActions } from './DesktopMealCardActions';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);

vi.mock(
	'#calendar/_components/_hooks/useEditMealButtonProps/useEditMealButtonProps',
	() => ({ useEditMealButtonProps: vi.fn(() => ({})) }),
);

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

vi.mock('#calendar/_components/MealCardMoreMenu/MealCardMoreMenu', () => ({
	MealCardMoreMenu: vi.fn(
		({
			renderTrigger,
		}: {
			renderTrigger: (trigger: MealCardMoreMenuTrigger) => ReactElement;
		}) =>
			renderTrigger({
				opened: false,
				onClick: vi.fn(),
				ref: null,
				focusMarker: { 'data-more-meal-button': 'marked-by-menu' },
			}),
	),
}));

const meal = makeCalendarMeal({ name: 'Dinner - Meatless' });
const focusReturn = { buttonRef: { current: null }, returnFocus: vi.fn() };

describe('DesktopMealCardActions', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMealFocusReturn).mockReturnValue(focusReturn);
	});

	it.byAccessLevels(
		'offers Edit, Move to… and ⋯ to members who can write',
		({ accessLevel, expect }) => {
			vi.mocked(useCanWrite).mockReturnValue(accessLevel !== 'read');

			render(<DesktopMealCardActions meal={meal} plannerId="planner-1" />);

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

	it('keeps Move to… highlighted while its picker is open', ({ expect }) => {
		vi.mocked(useCanWrite).mockReturnValue(true);
		render(<DesktopMealCardActions meal={meal} plannerId="planner-1" />);
		const renderTrigger =
			vi.mocked(MoveMealPicker).mock.lastCall?.[0].renderTrigger;
		const variant = (opened: boolean) =>
			(
				renderTrigger?.({
					opened,
					onClick: vi.fn(),
					busy: false,
				}) as ReactElement<{ variant: string }>
			).props.variant;

		expect(variant(true)).toBe('light');
		expect(variant(false)).toBe('subtle');
	});

	it("puts the menu's focus marker on ⋯", ({ expect }) => {
		vi.mocked(useCanWrite).mockReturnValue(true);

		render(<DesktopMealCardActions meal={meal} plannerId="planner-1" />);

		expect(
			screen
				.getByRole('button', { name: 'More actions for Dinner - Meatless' })
				.getAttribute(FOCUS_MARKERS.moreMealButton),
		).toBe('marked-by-menu');
	});

	it('keeps ⋯ highlighted while its menu or the picker it opened is open', ({
		expect,
	}) => {
		vi.mocked(useCanWrite).mockReturnValue(true);
		render(<DesktopMealCardActions meal={meal} plannerId="planner-1" />);
		const renderTrigger =
			vi.mocked(MealCardMoreMenu).mock.lastCall?.[0].renderTrigger;
		const variant = (opened: boolean) =>
			(
				renderTrigger?.({
					opened,
					onClick: vi.fn(),
					ref: null,
					focusMarker: { [FOCUS_MARKERS.moreMealButton]: meal.id },
				}) as ReactElement<{ variant: string }>
			).props.variant;

		expect(variant(true)).toBe('light');
		expect(variant(false)).toBe('subtle');
	});

	it('shows Move to… is working while a move saves', ({ expect }) => {
		vi.mocked(useCanWrite).mockReturnValue(true);
		render(<DesktopMealCardActions meal={meal} plannerId="planner-1" />);
		const renderTrigger =
			vi.mocked(MoveMealPicker).mock.lastCall?.[0].renderTrigger;
		const busy = (saving: boolean) =>
			(
				renderTrigger?.({
					opened: false,
					onClick: vi.fn(),
					busy: saving,
				}) as ReactElement<{ busy: boolean }>
			).props.busy;

		expect(busy(true)).toBe(true);
		expect(busy(false)).toBe(false);
	});

	it('moves the meal and sends focus back to its card', ({ expect }) => {
		vi.mocked(useCanWrite).mockReturnValue(true);

		render(<DesktopMealCardActions meal={meal} plannerId="planner-1" />);

		expect(useMealFocusReturn).toHaveBeenCalledWith(meal.id);
		expect(vi.mocked(MoveMealPicker).mock.lastCall?.[0]).toMatchObject({
			meal,
			plannerId: 'planner-1',
			focusReturn,
		});
	});
});
