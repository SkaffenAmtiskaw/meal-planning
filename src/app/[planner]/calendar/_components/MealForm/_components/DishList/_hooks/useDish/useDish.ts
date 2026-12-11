import { useContext } from 'react';

import {
	isNamelessDish,
	useMealFormContext,
} from '#calendar/_components/_hooks/useMealForm';

import { DishContext } from './DishContext';
import type { CurrentDish } from './types';

/**
 * The dish's values, where it sits in the form's values, and the message a
 * stopped save left on it. The message shows only while the dish is still
 * nameless, so naming the dish hides it and clearing the name brings it back.
 */
export const useDish = (): CurrentDish => {
	const value = useContext(DishContext);
	const form = useMealFormContext();
	if (!value) {
		throw new Error('useDish must be used inside DishProvider');
	}
	const error = form.errors[`dishes.${value.index}.name`];

	return {
		...value,
		nameError: error && isNamelessDish(value.dish) ? error : null,
	};
};
