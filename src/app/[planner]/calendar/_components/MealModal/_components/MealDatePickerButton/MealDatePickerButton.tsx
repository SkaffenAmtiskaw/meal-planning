'use client';

import type { ReactElement, Ref } from 'react';

import { useMealDayMarks } from '#calendar/_hooks/useCalendarMeals';
import { BusyButton, DatePickerPopover } from '@/_components';
import { useToday } from '@/_hooks';

import { mealDateShortcuts } from '../../_utils/mealDateShortcuts';

type Props = {
	// The button's text, such as "Move to…". The picker is named after it for screen readers.
	children: string;
	// What a pick does, such as "Move to": the picker's label, and the sheet's title on phones.
	label: string;
	// The meal's ISO date, selected in the grid and the base for the shortcut cards.
	mealDate: string;
	busy: boolean;
	onPick: (date: string) => void;
	ref?: Ref<HTMLButtonElement>;
};

/**
 * A footer button that opens the date picker above it, set up for moving or
 * copying a meal: its label, shortcut cards from the meal's date, dots on days
 * with meals, and the hint that a meal joins any already there.
 */
export function MealDatePickerButton({
	children,
	label,
	mealDate,
	busy,
	onPick,
	ref,
}: Props): ReactElement {
	// The modal can open before the viewer's day is known, so the cards wait for it.
	const { today } = useToday();
	const mealDayMarks = useMealDayMarks();

	return (
		<DatePickerPopover
			value={mealDate}
			onChange={onPick}
			{...mealDayMarks}
			label={label}
			sheetTitle={label}
			shortcuts={today ? mealDateShortcuts(mealDate, today) : []}
			hint="Dots mark days that already have meals. This one will be added alongside them."
			position="top-start"
			renderTrigger={({ opened, onClick }) => (
				<BusyButton
					ref={ref}
					variant={opened ? 'light' : 'subtle'}
					busy={busy}
					onClick={onClick}
				>
					{children}
				</BusyButton>
			)}
		/>
	);
}
