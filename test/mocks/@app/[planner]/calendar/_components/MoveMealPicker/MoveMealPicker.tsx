/**
 * Shared mock for #calendar/_components/MoveMealPicker/MoveMealPicker.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/MoveMealPicker/MoveMealPicker', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/MoveMealPicker/MoveMealPicker')
 *   );
 *
 * `MoveMealPicker` draws the button its caller gives it, closed and idle. A
 * test reads the props it was given from
 * `vi.mocked(MoveMealPicker).mock.lastCall`.
 */

import { vi } from 'vitest';

import type { MealPickerProps } from '@/app/[planner]/calendar/_components/types';

export const MoveMealPicker = vi.fn(({ renderTrigger }: MealPickerProps) =>
	renderTrigger({ opened: false, onClick: () => {}, busy: false }),
);
