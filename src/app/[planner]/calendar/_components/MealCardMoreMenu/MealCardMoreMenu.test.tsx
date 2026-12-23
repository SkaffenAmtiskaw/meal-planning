import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { act, createRef, type ReactNode } from 'react';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { useMealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn';
import { FOCUS_MARKERS } from '#calendar/_components/_utils/focusMarkers';
import { DuplicateMealLayer } from '#calendar/_components/DuplicateMealLayer/DuplicateMealLayer';
import { AdaptiveMenu, type AdaptiveMenuProps } from '@/_components';

import { MealCardMoreMenu } from './MealCardMoreMenu';
import type { MealCardMoreMenuTrigger } from './types';

import { useDeleteMealFromMenu } from './_hooks/useDeleteMealFromMenu/useDeleteMealFromMenu';

vi.mock('@/_components', () => ({
	AdaptiveMenu: vi.fn(({ renderTrigger, children }: AdaptiveMenuProps) => (
		<>
			{renderTrigger({ opened: false, onClick: vi.fn() })}
			{children}
		</>
	)),
	AdaptiveMenuItem: vi.fn(
		({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
			<button type="button" onClick={onClick}>
				{children}
			</button>
		),
	),
	AdaptiveMenuDivider: vi.fn(() => <hr />),
}));

vi.mock('./_hooks/useDeleteMealFromMenu/useDeleteMealFromMenu', () => ({
	useDeleteMealFromMenu: vi.fn(),
}));

vi.mock(
	'#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn'
		),
);

vi.mock('#calendar/_components/DuplicateMealLayer/DuplicateMealLayer', () => ({
	DuplicateMealLayer: vi.fn(
		({ anchor }: { anchor: React.ReactNode }) => anchor,
	),
}));

const meal = makeCalendarMeal({ id: 'borscht', name: 'Dinner - Meatless' });
const focusReturn = {
	buttonRef: createRef<HTMLButtonElement>(),
	returnFocus: vi.fn(),
};
const deleteMeal = vi.fn();

const layerProps = () => {
	const props = vi.mocked(DuplicateMealLayer).mock.lastCall?.[0];
	if (!props) throw new Error('DuplicateMealLayer was not rendered.');
	return props;
};

const renderTrigger = vi.fn(({ opened, ref }: MealCardMoreMenuTrigger) => (
	<button
		type="button"
		ref={ref}
		data-opened={opened}
		aria-label="More actions for Dinner - Meatless"
	/>
));
const moreButton = () =>
	screen.getByRole('button', { name: 'More actions for Dinner - Meatless' });

const renderMenu = () =>
	render(
		<MealCardMoreMenu
			meal={meal}
			plannerId="planner-1"
			renderTrigger={renderTrigger}
		/>,
	);

// The ⋯ drawn as it would be while the menu is open or closed.
const triggerWithMenu = (opened: boolean) =>
	vi
		.mocked(AdaptiveMenu)
		.mock.lastCall?.[0].renderTrigger({ opened, onClick: vi.fn() });
const openedWithMenu = (opened: boolean) =>
	(triggerWithMenu(opened)?.props as { 'data-opened': boolean })['data-opened'];

describe('MealCardMoreMenu', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMealFocusReturn).mockReturnValue(focusReturn);
		vi.mocked(useDeleteMealFromMenu).mockReturnValue({ deleteMeal });
	});

	it("deletes the meal from Delete meal, with focus going back to the meal's ⋯ if it fails", () => {
		renderMenu();

		fireEvent.click(screen.getByRole('button', { name: 'Delete meal' }));

		expect(useDeleteMealFromMenu).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			meal,
			returnFocus: focusReturn.returnFocus,
		});
		expect(deleteMeal).toHaveBeenCalledOnce();
		expect(layerProps().opened).toBe(false);
	});

	it("puts the card's own items after Duplicate… and before the line above Delete meal", () => {
		render(
			<MealCardMoreMenu
				meal={meal}
				plannerId="planner-1"
				renderTrigger={renderTrigger}
			>
				<button type="button">Move up</button>
			</MealCardMoreMenu>,
		);

		const menuParts = Array.from(
			document.querySelectorAll('button:not([aria-label]), hr'),
		).map((part) => part.textContent || part.tagName);
		expect(menuParts).toEqual(['Duplicate…', 'Move up', 'HR', 'Delete meal']);
	});

	it('opens the Duplicate to picker from Duplicate…', () => {
		renderMenu();
		expect(layerProps().opened).toBe(false);

		fireEvent.click(screen.getByRole('button', { name: 'Duplicate…' }));

		expect(layerProps().opened).toBe(true);
	});

	it("copies the meal with focus going back to the meal's ⋯ or card", () => {
		renderMenu();

		expect(useMealFocusReturn).toHaveBeenCalledWith('borscht');
		expect(layerProps()).toMatchObject({
			meal,
			plannerId: 'planner-1',
			focusReturn,
		});
	});

	it('closes the picker and puts focus on ⋯ however it closes: a pick, Esc or a click outside', async () => {
		renderMenu();
		fireEvent.click(screen.getByRole('button', { name: 'Duplicate…' }));

		act(() => layerProps().onClose());

		expect(layerProps().opened).toBe(false);
		await waitFor(() => expect(document.activeElement).toBe(moreButton()));
	});

	it('gives ⋯ the marker focus finds it by after the card moves', () => {
		renderMenu();

		expect(renderTrigger).toHaveBeenLastCalledWith(
			expect.objectContaining({
				focusMarker: { [FOCUS_MARKERS.moreMealButton]: meal.id },
			}),
		);
	});

	it('tells ⋯ it is open while its menu is open', () => {
		renderMenu();

		expect(openedWithMenu(true)).toBe(true);
		expect(openedWithMenu(false)).toBe(false);
	});

	it('tells ⋯ it is open while the picker it opened is open, with the menu closed', () => {
		renderMenu();
		fireEvent.click(screen.getByRole('button', { name: 'Duplicate…' }));
		expect(openedWithMenu(false)).toBe(true);

		act(() => layerProps().onClose());
		expect(openedWithMenu(false)).toBe(false);
	});
});
