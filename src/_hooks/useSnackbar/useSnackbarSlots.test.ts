import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PAGE_SLOT, useSnackbarSlots } from './useSnackbarSlots';

describe('useSnackbarSlots', () => {
	it('draws on the page while no slot is open', () => {
		const { result } = renderHook(() => useSnackbarSlots());

		expect(result.current.innermost).toBe(PAGE_SLOT);
		expect(result.current.getInnermost()).toBe(PAGE_SLOT);
	});

	it('makes the slot opened last the innermost, then the one before it once that closes', () => {
		const { result } = renderHook(() => useSnackbarSlots());
		act(() => {
			result.current.register('modal');
		});
		let closeQuestion = () => {};
		act(() => {
			closeQuestion = result.current.register('question');
		});
		expect(result.current.innermost).toBe('question');

		act(() => closeQuestion());

		expect(result.current.innermost).toBe('modal');
	});

	it('keeps the innermost slot when one outside it closes', () => {
		const { result } = renderHook(() => useSnackbarSlots());
		let closeModal = () => {};
		act(() => {
			closeModal = result.current.register('modal');
			result.current.register('question');
		});

		act(() => closeModal());

		expect(result.current.innermost).toBe('question');
	});

	it('knows a slot has closed before the next render does', () => {
		const { result } = renderHook(() => useSnackbarSlots());
		let close = () => {};
		act(() => {
			close = result.current.register('modal');
		});

		act(() => {
			close();

			expect(result.current.innermost).toBe('modal');
			expect(result.current.getInnermost()).toBe(PAGE_SLOT);
		});
	});
});
