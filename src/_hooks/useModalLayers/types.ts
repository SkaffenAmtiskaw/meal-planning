export type LayerHold = 'escape' | 'outsideClick';

// Registers an open layer's hold and returns the function that releases it.
export type RegisterLayer = (hold: LayerHold) => () => void;
