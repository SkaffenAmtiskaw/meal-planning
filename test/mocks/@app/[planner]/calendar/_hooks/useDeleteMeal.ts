/**
 * Shared mock for #calendar/_hooks/useDeleteMeal.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_hooks/useDeleteMeal', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_hooks/useDeleteMeal')
 *   );
 *
 * By default nothing is deleting and nothing failed. Override in specific tests with:
 *   vi.mocked(useDeleteMeal).mockReturnValueOnce({ ..., error: 'Meal not found' })
 */

import { vi } from 'vitest';

import type { useDeleteMeal as useDeleteMealType } from '@/app/[planner]/calendar/_hooks/useDeleteMeal';

export const useDeleteMeal = vi.fn<typeof useDeleteMealType>(() => ({
	deleteMeal: vi.fn(async () => {}),
	deleting: false,
	error: null,
	reset: vi.fn(),
}));
