import type { Hold, LayerList, LayerListState, OpenLayer } from './types';

// Whether `layer` is `ancestorId` or drawn somewhere inside it.
const isInside = (
	layer: OpenLayer,
	ancestorId: string,
	layers: readonly OpenLayer[],
): boolean => {
	let current: OpenLayer | undefined = layer;
	while (current) {
		if (current.parentId === ancestorId) {
			return true;
		}
		const parentId: string | null = current.parentId;
		current = layers.find((open) => open.id === parentId);
	}
	return false;
};

/**
 * The app's open layers, in the order they opened, with what their content
 * holds. Esc and a layer's close go only to the top layer, and a click that
 * closed a layer belongs to that layer until it lands.
 */
export function createLayerList(): LayerList {
	let state: LayerListState = {
		layers: [],
		holds: [],
		waitingForClick: false,
	};
	const listeners = new Set<() => void>();
	let pressing = false;

	const update = (change: Partial<LayerListState>) => {
		state = { ...state, ...change };
		for (const listener of listeners) {
			listener();
		}
	};

	const holdsOf = (layerId: string | null) =>
		state.holds.filter((hold) => hold.layerId === layerId);

	const close = (layerId: string) => {
		const override = holdsOf(layerId)
			.filter((hold) => hold.kind === 'close')
			.at(-1);
		if (override) {
			override.onClose();
			return;
		}
		state.layers.find((open) => open.id === layerId)?.close();
	};

	return {
		subscribe: (listener) => {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		getState: () => state,
		open: (layer) => {
			// A layer drawn inside it may have joined first, since React runs an inner component's effects before its parent's.
			const inner = state.layers.findIndex((open) =>
				isInside(open, layer.id, state.layers),
			);
			const layers = [...state.layers];
			layers.splice(inner === -1 ? layers.length : inner, 0, layer);
			update({ layers });
			return () => {
				update({
					layers: state.layers.filter((open) => open !== layer),
					waitingForClick: state.waitingForClick || pressing,
				});
			};
		},
		hold: (hold: Hold) => {
			update({ holds: [...state.holds, hold] });
			return () =>
				update({ holds: state.holds.filter((held) => held !== hold) });
		},
		close,
		pressEscape: () => {
			const top = state.layers.at(-1);
			const escapeHold = holdsOf(top?.id ?? null)
				.filter((hold) => hold.kind === 'escape')
				.at(-1);
			if (escapeHold) {
				escapeHold.onEscape?.();
			} else if (top) {
				close(top.id);
			}
		},
		pointerDown: () => {
			pressing = true;
			// A press that ended without a click, such as a drag, leaves nothing to wait for.
			if (state.waitingForClick) {
				update({ waitingForClick: false });
			}
		},
		pointerUp: () => {
			pressing = false;
		},
		click: () => {
			if (state.waitingForClick) {
				update({ waitingForClick: false });
			}
		},
	};
}
