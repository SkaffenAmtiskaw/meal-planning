import type { ReactNode } from 'react';

import type { CalendarMeal } from '../Calendar';

export interface MealCardProps {
	meal: CalendarMeal;
	plannerId: string;
	// Buttons in the card's top line, across from the meal's name
	headerActions?: ReactNode;
	// Buttons along the bottom of the card
	footerActions?: ReactNode;
}
