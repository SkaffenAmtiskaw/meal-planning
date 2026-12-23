import { findResumeControl } from '@/_utils/findResumeControl';

/**
 * Keeps focus in an open layer after one of the bar's buttons is pressed. It
 * goes back to the button that made the change if that's in the layer's box,
 * or else to where the user carries on in the box, passing over the bar, which
 * is drawn inside it. A box that isn't drawn yet takes focus itself once it is.
 */
export const focusInLayer = (
	box: HTMLElement | null,
	origin: HTMLElement | null,
	bar: HTMLElement | null,
) => {
	if (!box) {
		return;
	}
	const target =
		origin && box.contains(origin) ? origin : findResumeControl(box, bar);
	target?.focus();
};
