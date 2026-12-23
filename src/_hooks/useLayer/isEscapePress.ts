// Safari marks a key press an input method takes with this code, even as it reports that composing has ended.
const COMPOSING_KEY_CODE = 229;

// Whether a key press is Esc. While an input method is composing, its Esc belongs to the input method.
export const isEscapePress = (event: KeyboardEvent): boolean =>
	event.key === 'Escape' &&
	!event.isComposing &&
	event.keyCode !== COMPOSING_KEY_CODE;
