/**
 * Shared mock for #calendar/_components/_hooks/useGoToMeal/useGoToMeal.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/_hooks/useGoToMeal/useGoToMeal', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/_hooks/useGoToMeal/useGoToMeal')
 *   );
 *
 * `useGoToMeal` gives the `goToMeal` spy exported here, which does nothing. A
 * test that checks where the user is taken imports the spy from this mock.
 */

import { vi } from 'vitest';

import type { useGoToMeal as useGoToMealType } from '#calendar/_components/_hooks/useGoToMeal/useGoToMeal';

export const goToMeal = vi.fn<ReturnType<typeof useGoToMealType>>();

export const useGoToMeal = vi.fn(() => goToMeal);
