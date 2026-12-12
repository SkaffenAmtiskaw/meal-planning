import { vi } from 'vitest';

// An element whose top edge measures at the given px, since jsdom lays nothing out.
export const elementAt = (top: number): HTMLElement => {
	const element = document.createElement('div');
	vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
		top,
	} as DOMRect);
	return element;
};
