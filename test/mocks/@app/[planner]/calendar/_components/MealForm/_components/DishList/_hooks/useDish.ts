/**
 * Shared mock for MealForm's DishList/_hooks/useDish.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/MealForm/_components/DishList/_hooks/useDish', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/MealForm/_components/DishList/_hooks/useDish')
 *   );
 *
 * By default useDish returns makeDish() from #builders/dish. Override in
 * specific tests with:
 *   vi.mocked(useDish).mockReturnValue(makeDish({ ... }))
 *
 * The provider only renders its children.
 */

import { vi } from 'vitest';

import type { ReactNode } from 'react';

import { makeDish } from '#builders/dish';
import type {
	CurrentDish,
	DishContextValue,
} from '@/app/[planner]/calendar/_components/MealForm/_components/DishList/_hooks/useDish';

export const useDish = vi.fn((): CurrentDish => makeDish());

export const DishProvider = vi.fn(
	({ children }: DishContextValue & { children: ReactNode }) => children,
);
