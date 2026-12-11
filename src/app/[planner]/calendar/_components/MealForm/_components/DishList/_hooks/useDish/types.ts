import type { ReactNode } from 'react';

import type { DishValues } from '#calendar/_components/_hooks/useMealForm';

// What DishProvider gives a dish: its values and where it sits in the form's values.
export type DishContextValue = {
	dish: DishValues;
	// Its place in the form's dishes, for paths such as `dishes.2.note`.
	index: number;
};

// What useDish() gives a piece inside a dish.
export type CurrentDish = DishContextValue & {
	// What a stopped save said about this dish, while it's still nameless.
	nameError: ReactNode | null;
};
