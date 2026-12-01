import type { MealInput } from '@/_actions/calendar/types';
import type { AsyncStatus } from '@/_hooks';

export type MealFormSubmit = {
	// Takes the meal once the form's values have passed its checks.
	onSubmit: (input: MealInput) => void;
	status: AsyncStatus;
	error: string | null;
};
