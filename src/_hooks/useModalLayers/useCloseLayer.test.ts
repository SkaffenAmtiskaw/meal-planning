import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createElement, type ReactNode } from 'react';

import { ModalLayersContext } from './ModalLayersContext';
import { useCloseLayer } from './useCloseLayer';
import type { CloseLayer, RegisterLayer } from './types';

const inFrame = (register: RegisterLayer) => ({
	wrapper: ({ children }: { children: ReactNode }) =>
		createElement(ModalLayersContext.Provider, { value: register }, children),
});

// The onClose of the close layer the hook registered last.
const registeredClose = (register: ReturnType<typeof vi.fn>) =>
	(register.mock.lastCall?.[0] as CloseLayer).onClose;

describe('useCloseLayer', () => {
	it('takes over the frame’s close while open', () => {
		const release = vi.fn();
		const register = vi.fn(() => release);
		const onClose = vi.fn();

		const { unmount } = renderHook(
			() => useCloseLayer(true, onClose),
			inFrame(register),
		);
		registeredClose(register)();

		expect(register).toHaveBeenCalledWith(
			expect.objectContaining({ hold: 'close' }),
		);
		expect(onClose).toHaveBeenCalledOnce();

		unmount();
		expect(release).toHaveBeenCalledOnce();
	});

	it('runs the latest onClose without registering again', () => {
		const register = vi.fn(() => () => {});
		const first = vi.fn();
		const latest = vi.fn();

		const { rerender } = renderHook(
			({ onClose }) => useCloseLayer(true, onClose),
			{ ...inFrame(register), initialProps: { onClose: first } },
		);
		rerender({ onClose: latest });
		registeredClose(register)();

		expect(register).toHaveBeenCalledOnce();
		expect(latest).toHaveBeenCalledOnce();
		expect(first).not.toHaveBeenCalled();
	});

	it('leaves the frame’s close alone while closed', () => {
		const register = vi.fn(() => () => {});

		renderHook(() => useCloseLayer(false, vi.fn()), inFrame(register));

		expect(register).not.toHaveBeenCalled();
	});

	it('does nothing outside a frame', () => {
		expect(() => renderHook(() => useCloseLayer(true, vi.fn()))).not.toThrow();
	});
});
