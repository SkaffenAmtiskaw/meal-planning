'use client';

import {
	useContext,
	useId,
	useLayoutEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from 'react';

import { getDefaultZIndex } from '@mantine/core';

import { LayerContext } from './LayerContext';
import { useLayerList } from './useLayerList';
import type { Layer, LayerList, LayerOptions } from './types';

// The bottom of the list's stacking order.
const BASE_Z_INDEX = getDefaultZIndex('modal');

// Above every open layer, and above the layer it's drawn inside, which may open in the same commit and not have joined yet.
const zIndexAbove = (list: LayerList, parent: Layer | null) =>
	Math.max(
		BASE_Z_INDEX - 1,
		parent?.props.zIndex ?? BASE_Z_INDEX - 1,
		...list.getState().layers.map((open) => open.zIndex),
	) + 1;

/**
 * For the component that draws a layer: joins the app's list of open layers
 * while `opened`. Spread `props` on the Mantine component and pass `close` to
 * its own close prop, so the list runs the layer's Esc, outside clicks and
 * stacking order. Wrap the layer's content in `LayerProvider` with the result,
 * so what the content holds applies to this layer. A layer that passes
 * `showsBar` also attaches `boxRef` to its box, so the bar can keep focus in it.
 */
export function useLayer({
	opened,
	onClose,
	showsBar = false,
}: LayerOptions): Layer {
	const list = useLayerList();
	const parent = useContext(LayerContext);
	const parentId = parent?.id ?? null;
	const id = useId();
	const boxRef = useRef<HTMLDivElement>(null);
	// Read when the layer closes, so a new onClose each render keeps the layer's place in the list.
	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;

	// Set as the layer opens and kept until it opens again, so it stays in place while it fades out and when a layer under it closes.
	const [zIndex, setZIndex] = useState(() =>
		opened ? zIndexAbove(list, parent) : BASE_Z_INDEX,
	);
	const [wasOpened, setWasOpened] = useState(opened);
	if (opened !== wasOpened) {
		setWasOpened(opened);
		if (opened) {
			setZIndex(zIndexAbove(list, parent));
		}
	}

	/**
	 * Before paint, so the list has the layer by the time the user can act on
	 * it. Joining changes nothing the layer draws, so the layer doesn't redraw
	 * as it opens, which would change when a Mantine modal links its body as
	 * its description, and so what a screen reader hears.
	 */
	useLayoutEffect(() => {
		if (!opened) {
			return;
		}
		return list.open({
			id,
			parentId,
			showsBar,
			zIndex,
			boxRef,
			close: () => onCloseRef.current(),
		});
	}, [opened, list, id, parentId, showsBar, zIndex]);

	// A layer that hasn't joined yet is opening on top.
	const closesOnClickOutside = () => {
		if (!opened) {
			return false;
		}
		const { layers, holds, waitingForClick } = list.getState();
		const index = layers.findIndex((open) => open.id === id);
		const isTop = index === -1 || index === layers.length - 1;
		const heldOpen = holds.some(
			(hold) => hold.layerId === id && hold.kind === 'outsideClick',
		);
		return isTop && !heldOpen && !waitingForClick;
	};
	const closeOnClickOutside = useSyncExternalStore(
		list.subscribe,
		closesOnClickOutside,
		closesOnClickOutside,
	);

	return {
		id,
		props: { closeOnEscape: false, closeOnClickOutside, zIndex },
		close: () => list.close(id),
		boxRef,
	};
}
