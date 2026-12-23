import type { RefObject } from 'react';

// What a component that draws a layer tells the list about it.
export type LayerOptions = {
	opened: boolean;
	// Closes the layer, as Esc or a click outside it does.
	onClose: () => void;
	// Whether the layer has a place for the snackbar.
	showsBar?: boolean;
};

// Spread on the Mantine component that draws the layer, so the list runs its Esc, outside clicks and stacking order.
export type LayerProps = {
	closeOnEscape: false;
	closeOnClickOutside: boolean;
	zIndex: number;
};

export type Layer = {
	id: string;
	props: LayerProps;
	/**
	 * Goes to the Mantine component's own close prop, such as a `Popover`'s
	 * `onDismiss`, so a close override in the layer's content runs on a click
	 * outside as well as on Esc.
	 */
	close: () => void;
	// Goes on the layer's box, which a layer that passes `showsBar` has to attach, because the bar reads it to keep focus in the layer.
	boxRef: RefObject<HTMLDivElement | null>;
};

// A layer while it's open, as the list keeps it.
export type OpenLayer = {
	id: string;
	// The layer it's drawn inside, or null for one drawn on the page.
	parentId: string | null;
	showsBar: boolean;
	zIndex: number;
	// Unset for a layer that doesn't attach it, or whose box isn't drawn yet.
	boxRef: Layer['boxRef'];
	close: () => void;
};

/**
 * Something the content of a layer holds, or of the page when `layerId` is
 * null. `escape` takes Esc, and runs `onEscape` if it has one. `outsideClick`
 * keeps a click outside from closing the layer. `close` runs in place of the
 * layer's own close.
 */
export type Hold = { layerId: string | null } & (
	| { kind: 'escape'; onEscape?: () => void }
	| { kind: 'outsideClick' }
	| { kind: 'close'; onClose: () => void }
);

export type LayerListState = {
	// In the order they opened, with a layer always after the layer it's drawn inside.
	layers: readonly OpenLayer[];
	holds: readonly Hold[];
	// A layer closed while the pointer was down, so the click that closed it hasn't landed yet.
	waitingForClick: boolean;
};

export type LayerList = {
	subscribe: (listener: () => void) => () => void;
	getState: () => LayerListState;
	// Adds an open layer and returns the function that removes it.
	open: (layer: OpenLayer) => () => void;
	// Adds a hold and returns the function that removes it.
	hold: (hold: Hold) => () => void;
	// Closes a layer through its close override if it has one.
	close: (layerId: string) => void;
	pressEscape: () => void;
	pointerDown: () => void;
	pointerUp: () => void;
	click: () => void;
};
