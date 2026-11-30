import type { FocusEvent } from 'react';

// Spread on the element whose pointer and focus pause the timeout.
export interface PauseHandlers {
	onPointerEnter: () => void;
	onPointerLeave: () => void;
	onFocus: () => void;
	onBlur: (event: FocusEvent<HTMLElement>) => void;
}
