import type { DateTime } from 'luxon';

import { useGridTabStop } from './useGridTabStop';
import type { RovingGridFocusDayProps } from './types';

interface UseRovingGridFocusOptions {
	days: DateTime[];
	// The day that starts as the grid's tab stop, or null for none yet.
	initialFocusIndex: number | null;
}

/**
 * A month grid's tab stop, moved between days by the arrow keys: left and
 * right within a week, up and down a week.
 */
export function useRovingGridFocus({
	days,
	initialFocusIndex,
}: UseRovingGridFocusOptions) {
	const tabStop = useGridTabStop({ days, initialFocusIndex });
	const moveFocusTo = (dayIndex: number) =>
		tabStop.moveTo({ dayIndex }, { focus: true });

	const handleKeyDown =
		(dayIndex: number) => (e: React.KeyboardEvent<HTMLElement>) => {
			const col = dayIndex % 7;
			if (e.key === 'ArrowRight') {
				e.preventDefault();
				if (col < 6 && dayIndex + 1 < days.length) {
					moveFocusTo(dayIndex + 1);
				}
			} else if (e.key === 'ArrowLeft') {
				e.preventDefault();
				if (col > 0) {
					moveFocusTo(dayIndex - 1);
				}
			} else if (e.key === 'ArrowDown') {
				e.preventDefault();
				if (dayIndex + 7 < days.length) {
					moveFocusTo(dayIndex + 7);
				}
			} else if (e.key === 'ArrowUp') {
				e.preventDefault();
				if (dayIndex - 7 >= 0) {
					moveFocusTo(dayIndex - 7);
				}
			}
		};

	const getDayProps = (dayIndex: number): RovingGridFocusDayProps => ({
		tabIndex: tabStop.dayTabIndex(dayIndex),
		onKeyDown: handleKeyDown(dayIndex),
		ref: tabStop.dayRef(dayIndex),
	});

	return { tabStop, getDayProps };
}
