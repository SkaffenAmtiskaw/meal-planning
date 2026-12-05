/**
 * Shared mock for @/_actions/calendar.
 *
 * Usage in a test file:
 *   vi.mock('@/_actions/calendar', async () => await import('#mocks/@/_actions/calendar'))
 *
 * Default implementations survive `vi.resetAllMocks()`. Use
 * `vi.mocked(addMeal).mockReturnValueOnce(...)` etc. to override for a single test.
 */

import { vi } from 'vitest';

export const addMeal = vi.fn(async () => ({
	ok: true as const,
	data: undefined,
}));

export const deleteMeal = vi.fn(async () => ({
	ok: true as const,
	data: {
		date: '2026-09-22',
		index: 0,
		meal: { _id: 'dinner', name: 'Dinner', dishes: [] },
	},
}));

export const duplicateMeal = vi.fn(async () => ({
	ok: true as const,
	data: undefined,
}));

export const moveMeal = vi.fn(async () => ({
	ok: true as const,
	data: { fromDate: '2026-09-24', fromIndex: 0 },
}));

export const reorderMeal = vi.fn(async () => ({
	ok: true as const,
	data: { passedName: 'Lunch' },
}));

export const restoreMeal = vi.fn(async () => ({
	ok: true as const,
	data: undefined,
}));

export const updateDishNote = vi.fn(async () => ({
	ok: true as const,
	data: undefined,
}));

export const updateMeal = vi.fn(async () => ({
	ok: true as const,
	data: undefined,
}));
