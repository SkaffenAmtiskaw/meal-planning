import { useMealDates } from './useMealDates';

// What a calendar date picker marks: the days with meals, and what to call them.
export const useMealDayMarks = (): {
	markedDates: string[];
	markedDateLabel: string;
} => ({
	markedDates: useMealDates(),
	markedDateLabel: 'has meals',
});
