/**
 * Shared mock for #calendar/_components/_hooks/useDeleteMeal.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/_hooks/useDeleteMeal', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/_hooks/useDeleteMeal')
 *   );
 *
 * By default nothing is deleting, nothing failed, and `deleteMeal` resolves to
 * no result. Override in specific tests with:
 *   vi.mocked(useDeleteMeal).mockReturnValueOnce({ ..., error: 'Meal not found' })
 */

import { vi } from 'vitest';

import type { useDeleteMeal as useDeleteMealType } from '@/app/[planner]/calendar/_components/_hooks/useDeleteMeal';

export const useDeleteMeal = vi.fn<typeof useDeleteMealType>(() => ({
	deleteMeal: vi.fn(async () => undefined),
	deleting: false,
	error: null,
	reset: vi.fn(),
}));
