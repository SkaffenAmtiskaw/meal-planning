import { FOCUS_MARKERS, type FocusMarker } from './focusMarkers';

/** The selector for the element carrying `marker` with this value, such as a meal's id or a day's ISO date. */
export const markerSelector = (marker: FocusMarker, value: string): string =>
	`[${FOCUS_MARKERS[marker]}="${value}"]`;
