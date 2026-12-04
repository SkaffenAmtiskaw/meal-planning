import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, vi } from 'vitest';

import { createRef, type ReactElement } from 'react';

import { useMealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn';
import { DuplicateMealPicker } from '#calendar/_components/DuplicateMealPicker/DuplicateMealPicker';
import { MoveMealPicker } from '#calendar/_components/MoveMealPicker/MoveMealPicker';
import type { MealPickerProps } from '#calendar/_components/types';
import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { it } from '#test';
import { useCanWrite } from '@/app/[planner]/_components';

import { MealReadFooter } from './MealReadFooter';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);
vi.mock(
	'#calendar/_components/MoveMealPicker/MoveMealPicker',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MoveMealPicker/MoveMealPicker'
		),
);
// Draws the button its caller gives it, closed and idle, so a test can read the trigger's props.
vi.mock(
	'#calendar/_components/DuplicateMealPicker/DuplicateMealPicker',
	() => ({
		DuplicateMealPicker: vi.fn(({ renderTrigger }: MealPickerProps) =>
			renderTrigger({ opened: false, onClick: () => {}, busy: false }),
		),
	}),
);
vi.mock(
	'#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn'
		),
);

const props = {
	meal: makeCalendarMeal({ date: '2026-11-29' }),
	plannerId: 'planner-1',
	onEdit: vi.fn(),
	focusEdit: false,
};

// One focus return for each button, in the order the footer asks for them.
const moveFocus = {
	buttonRef: createRef<HTMLButtonElement>(),
	returnFocus: vi.fn(),
};
const duplicateFocus = {
	buttonRef: createRef<HTMLButtonElement>(),
	returnFocus: vi.fn(),
};

const pickers = [
	['Move to…', MoveMealPicker, moveFocus],
	['Duplicate…', DuplicateMealPicker, duplicateFocus],
] as const;

describe('MealReadFooter', () => {
	beforeEach(() => {
		vi.mocked(useMealFocusReturn)
			.mockReset()
			.mockReturnValueOnce(moveFocus)
			.mockReturnValueOnce(duplicateFocus);
	});

	it.for(pickers)('gives %s its own focus return, on its own button', ([
		,
		picker,
		focus,
	], { expect }) => {
		vi.mocked(useCanWrite).mockReturnValue(true);
		render(<MealReadFooter {...props} />);

		const pickerProps = vi.mocked(picker).mock.lastCall?.[0];
		const trigger = pickerProps?.renderTrigger({
			opened: false,
			onClick: vi.fn(),
			busy: false,
		}) as ReactElement<{ ref: unknown }>;

		expect(pickerProps?.returnFocus).toBe(focus.returnFocus);
		expect(trigger.props.ref).toBe(focus.buttonRef);
	});

	it.for(pickers)('keeps %s highlighted while its picker is open', ([
		,
		picker,
	], { expect }) => {
		vi.mocked(useCanWrite).mockReturnValue(true);
		render(<MealReadFooter {...props} />);
		const renderTrigger = vi.mocked(picker).mock.lastCall?.[0].renderTrigger;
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

	it.byAccessLevels(
		'offers Move to…, Duplicate… and Edit meal to members who can change the planner',
		({ accessLevel, expect }) => {
			vi.mocked(useCanWrite).mockReturnValue(accessLevel !== 'read');

			render(<MealReadFooter {...props} />);

			expect(screen.queryByRole('button', { name: 'Move to…' }))
				.atMinLevel('write')
				.toBeTruthy();
			expect(screen.queryByRole('button', { name: 'Duplicate…' }))
				.atMinLevel('write')
				.toBeTruthy();
			expect(screen.queryByRole('button', { name: 'Edit meal' }))
				.atMinLevel('write')
				.toBeTruthy();
		},
	);

	it('starts editing from Edit meal', ({ expect }) => {
		vi.mocked(useCanWrite).mockReturnValue(true);
		const onEdit = vi.fn();
		render(<MealReadFooter {...props} onEdit={onEdit} />);

		fireEvent.click(screen.getByRole('button', { name: 'Edit meal' }));

		expect(onEdit).toHaveBeenCalledTimes(1);
	});

	it.for([
		true,
		false,
	])('puts focus on Edit meal only when coming back from editing (%s)', (focusEdit, {
		expect,
	}) => {
		vi.mocked(useCanWrite).mockReturnValue(true);
		render(<MealReadFooter {...props} focusEdit={focusEdit} />);

		expect(
			screen.getByRole('button', { name: 'Edit meal' }) ===
				document.activeElement,
		).toBe(focusEdit);
	});
});
