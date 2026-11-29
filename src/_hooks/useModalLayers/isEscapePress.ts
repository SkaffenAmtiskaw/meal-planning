// Whether a key press is Esc. While an input method is composing, its Esc belongs to the input method.
export const isEscapePress = (event: KeyboardEvent): boolean =>
	event.key === 'Escape' && !event.isComposing;
