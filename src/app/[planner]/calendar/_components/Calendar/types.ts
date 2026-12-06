import type { DateTime } from 'luxon';

import type { TagColor } from '@/_theme/types';

import type { ResolvedDish } from '../../_utils/types';

export type CalendarViewType = 'month' | 'week' | 'list';

export interface CalendarContextValue {
	// The day in view. Month and week view show its period; the list keeps it on the day at the top.
	selectedDate: DateTime;
	viewType: CalendarViewType;
	setSelectedDate: (date: DateTime) => void;
	setViewType: (view: CalendarViewType) => void;
	// Moves month and week view a period either side. They do nothing in list view.
	goToPrevious: () => void;
	goToNext: () => void;
}

export interface CalendarMeal {
	id: string;
	date: string;
	name: string;
	description?: string;
	color: TagColor;
	dishes: ResolvedDish[];
}
