export type LayerHold = 'escape' | 'outsideClick';

// An open layer: the frame's close it holds off, and for Esc, what Esc does to it.
export type Layer = { hold: LayerHold; onEscape?: () => void };

// Registers an open layer and returns the function that removes it.
export type RegisterLayer = (layer: Layer) => () => void;
