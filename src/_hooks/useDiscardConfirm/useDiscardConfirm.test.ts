import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useDisclosure } from '@mantine/hooks';

import { useDiscardConfirm } from './useDiscardConfirm';

vi.mock('@mantine/hooks', async () => await import('#mocks/@mantine/hooks'));

const disclosure = (opened: boolean) => {
	const handlers = {
		open: vi.fn(),
		close: vi.fn(),
		toggle: vi.fn(),
		set: vi.fn(),
	};
	vi.mocked(useDisclosure).mockReturnValue([opened, handlers]);
	return handlers;
};

describe('useDiscardConfirm', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('leaves at once with nothing to lose', () => {
		const handlers = disclosure(false);
		const onLeave = vi.fn();
		const { result } = renderHook(() => useDiscardConfirm(false, onLeave));

		act(() => result.current.requestLeave());

		expect(onLeave).toHaveBeenCalledOnce();
		expect(handlers.open).not.toHaveBeenCalled();
	});

	it('asks first with changes', () => {
		const handlers = disclosure(false);
		const onLeave = vi.fn();
		const { result } = renderHook(() => useDiscardConfirm(true, onLeave));

		act(() => result.current.requestLeave());

		expect(handlers.open).toHaveBeenCalledOnce();
		expect(onLeave).not.toHaveBeenCalled();
	});

	it('gives the question its open state', () => {
		disclosure(true);
		const { result } = renderHook(() => useDiscardConfirm(true, vi.fn()));

		expect(result.current.confirmProps.opened).toBe(true);
	});

	it('closes the question and leaves once confirmed', () => {
		const handlers = disclosure(true);
		const onLeave = vi.fn();
		const { result } = renderHook(() => useDiscardConfirm(true, onLeave));

		act(() => result.current.confirmProps.onConfirm());

		expect(handlers.close).toHaveBeenCalledOnce();
		expect(onLeave).toHaveBeenCalledOnce();
	});

	it('closes only the question when kept', () => {
		const handlers = disclosure(true);
		const onLeave = vi.fn();
		const { result } = renderHook(() => useDiscardConfirm(true, onLeave));

		act(() => result.current.confirmProps.onClose());

		expect(handlers.close).toHaveBeenCalledOnce();
		expect(onLeave).not.toHaveBeenCalled();
	});
});
