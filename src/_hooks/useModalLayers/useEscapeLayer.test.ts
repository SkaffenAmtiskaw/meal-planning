import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useWindowEvent } from '@mantine/hooks';

import { useEscapeLayer } from './useEscapeLayer';
import { useLayerHold } from './useLayerHold';

vi.mock('@mantine/hooks', async () => await import('#mocks/@mantine/hooks'));
vi.mock('./useLayerHold', () => ({ useLayerHold: vi.fn(() => false) }));

// Runs the hook's keydown listener, as the window would.
const pressKey = (key: string) =>
	act(() =>
		vi
			.mocked(useWindowEvent<'keydown'>)
			.mock.lastCall?.[1].call(window, new KeyboardEvent('keydown', { key })),
	);

describe('useEscapeLayer', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('joins the frame’s layers as an Esc layer with its handler', () => {
		const onEscape = vi.fn();
		renderHook(() => useEscapeLayer(true, onEscape));

		expect(useLayerHold).toHaveBeenLastCalledWith(true, 'escape', onEscape);
	});

	describe('inside a frame', () => {
		beforeEach(() => {
			vi.mocked(useLayerHold).mockReturnValue(true);
		});

		it('leaves Esc to the frame', () => {
			const onEscape = vi.fn();
			renderHook(() => useEscapeLayer(true, onEscape));

			pressKey('Escape');

			expect(onEscape).not.toHaveBeenCalled();
		});
	});

	describe('outside a frame', () => {
		beforeEach(() => {
			vi.mocked(useLayerHold).mockReturnValue(false);
		});

		it('closes the layer on Esc while open', () => {
			const onEscape = vi.fn();
			renderHook(() => useEscapeLayer(true, onEscape));

			pressKey('Escape');

			expect(onEscape).toHaveBeenCalledOnce();
		});

		it('leaves Esc alone while closed', () => {
			const onEscape = vi.fn();
			renderHook(() => useEscapeLayer(false, onEscape));

			pressKey('Escape');

			expect(onEscape).not.toHaveBeenCalled();
		});

		it('ignores other keys', () => {
			const onEscape = vi.fn();
			renderHook(() => useEscapeLayer(true, onEscape));

			pressKey('Enter');

			expect(onEscape).not.toHaveBeenCalled();
		});
	});
});
