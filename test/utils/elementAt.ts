import { vi } from 'vitest';

// An element whose top edge and height measure at the given px, since jsdom lays nothing out.
export const elementAt = (top: number, height = 0): HTMLElement => {
	const element = document.createElement('div');
	vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
		top,
		height,
		bottom: top + height,
	} as DOMRect);
	return element;
};
