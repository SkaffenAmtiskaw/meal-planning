import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useMealFormSubmit } from './useMealFormSubmit';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const input = { date: '2026-11-26', mealName: 'Dinner - Meatless', dishes: [] };

describe('useMealFormSubmit', () => {
	it('saves the meal, then reports it as saved', async () => {
		const save = vi.fn(async () => ({ ok: true as const, data: undefined }));
		const onSuccess = vi.fn();
		const { result } = renderHook(() => useMealFormSubmit(save, onSuccess));

		act(() => result.current.onSubmit(input));

		await waitFor(() => expect(onSuccess).toHaveBeenCalledWith(input));
		expect(save).toHaveBeenCalledWith(input);
	});

	it('keeps the reason a save failed, and reports nothing as saved', async () => {
		const save = vi.fn(async () => ({
			ok: false as const,
			error: 'Something went wrong',
		}));
		const onSuccess = vi.fn();
		const { result } = renderHook(() => useMealFormSubmit(save, onSuccess));

		act(() => result.current.onSubmit(input));

		await waitFor(() =>
			expect(result.current.error).toBe('Something went wrong'),
		);
		expect(result.current.status).toBe('error');
		expect(onSuccess).not.toHaveBeenCalled();
	});

	it('clears a failed save on reset, as starting another action does', async () => {
		const save = vi.fn(async () => ({
			ok: false as const,
			error: 'Something went wrong',
		}));
		const { result } = renderHook(() => useMealFormSubmit(save, vi.fn()));
		act(() => result.current.onSubmit(input));
		await waitFor(() => expect(result.current.status).toBe('error'));

		act(() => result.current.reset());

		expect(result.current.error).toBeNull();
		expect(result.current.status).toBe('idle');
	});
});
