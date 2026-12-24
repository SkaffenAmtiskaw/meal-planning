import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useBarPlacement } from './useBarPlacement';
import type { ShownMessage } from './types';

// The id of the layer with the bar's place, or null for the page.
const barLayer = vi.hoisted(() => ({ id: null as string | null }));

vi.mock('@/_hooks/useLayer', () => ({
	useBarLayer: () => ({
		barLayerId: barLayer.id,
		getBarLayer: () => (barLayer.id === null ? null : { id: barLayer.id }),
	}),
}));

const deleted: ShownMessage = {
	id: 1,
	message: 'Deleted Dinner',
	takeFocus: false,
};
const restored: ShownMessage = {
	id: 2,
	message: 'Restored Dinner',
	takeFocus: false,
};

const renderPlacement = (current: ShownMessage | null) => {
	const { result, rerender } = renderHook(useBarPlacement, {
		initialProps: current,
	});
	return {
		barFor: (layerId: string | null) => result.current(layerId),
		moveTo: (layerId: string | null) => {
			barLayer.id = layerId;
			act(() => rerender(current));
		},
		show: (next: ShownMessage) => act(() => rerender(next)),
	};
};

describe('useBarPlacement', () => {
	beforeEach(() => {
		barLayer.id = null;
	});

	it('draws nothing anywhere while no message shows', () => {
		const { barFor } = renderPlacement(null);

		expect(barFor(null)).toEqual({ shown: null, announce: false });
	});

	it('draws the message only where the bar goes, and reads it out there', () => {
		barLayer.id = 'modal';
		const { barFor } = renderPlacement(deleted);

		expect(barFor('modal')).toEqual({ shown: deleted, announce: true });
		expect(barFor(null)).toEqual({ shown: null, announce: false });
	});

	it('draws a message that moves without reading it out again', () => {
		barLayer.id = 'modal';
		const { barFor, moveTo } = renderPlacement(deleted);

		moveTo(null);

		expect(barFor(null)).toEqual({ shown: deleted, announce: false });
	});

	it('reads out the next message where the bar is now', () => {
		barLayer.id = 'modal';
		const { barFor, moveTo, show } = renderPlacement(deleted);
		moveTo(null);

		show(restored);

		expect(barFor(null)).toEqual({ shown: restored, announce: true });
	});
});
