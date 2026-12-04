import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { act, createRef } from 'react';

import { Menu } from '@mantine/core';

import { useMealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn';
import { DuplicateMealLayer } from '#calendar/_components/DuplicateMealLayer/DuplicateMealLayer';
import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { MealCardMoreMenu } from './MealCardMoreMenu';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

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
const returnFocus = vi.fn();

const layerProps = () => {
	const props = vi.mocked(DuplicateMealLayer).mock.lastCall?.[0];
	if (!props) throw new Error('DuplicateMealLayer was not rendered.');
	return props;
};
const moreButton = () =>
	screen.getByRole('button', { name: 'More actions for Dinner - Meatless' });
// The shared mock's ActionIcon passes its variant on to the button.
const moreVariant = () => moreButton().getAttribute('variant');

const renderMenu = () =>
	render(<MealCardMoreMenu meal={meal} plannerId="planner-1" />);

describe('MealCardMoreMenu', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMealFocusReturn).mockReturnValue({
			buttonRef: createRef<HTMLButtonElement>(),
			returnFocus,
		});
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
			returnFocus,
		});
	});

	it('closes the picker and puts focus on ⋯ however it closes: a pick, Esc or a click outside', async () => {
		renderMenu();
		fireEvent.click(screen.getByRole('button', { name: 'Duplicate…' }));

		act(() => layerProps().onClose());

		expect(layerProps().opened).toBe(false);
		await waitFor(() => expect(document.activeElement).toBe(moreButton()));
	});

	it('keeps ⋯ highlighted while its menu is open', () => {
		renderMenu();
		expect(moreVariant()).toBe('subtle');

		act(() => vi.mocked(Menu).mock.lastCall?.[0].onChange?.(true));

		expect(moreVariant()).toBe('light');
	});

	it('keeps ⋯ highlighted while the picker it opened is open', () => {
		renderMenu();

		fireEvent.click(screen.getByRole('button', { name: 'Duplicate…' }));
		expect(moreVariant()).toBe('light');

		act(() => layerProps().onClose());
		expect(moreVariant()).toBe('subtle');
	});
});
