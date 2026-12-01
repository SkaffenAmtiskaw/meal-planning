export type LayerHold = 'escape' | 'outsideClick';

// A layer that holds off one of the frame's closes, and for Esc, says what Esc does to it.
export type HoldLayer = { hold: LayerHold; onEscape?: () => void };

// A layer that takes over the frame's close, so Esc and a click outside run its onClose while no hold layer holds them.
export type CloseLayer = { hold: 'close'; onClose: () => void };

export type Layer = HoldLayer | CloseLayer;

// Registers an open layer and returns the function that removes it.
export type RegisterLayer = (layer: Layer) => () => void;
