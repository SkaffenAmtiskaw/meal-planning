import type { Ref } from 'react';

import type { FOCUS_MARKERS } from '#calendar/_components/_utils/focusMarkers';
import type { AdaptiveMenuTrigger } from '@/_components';

/**
 * What the menu gives the ⋯ its caller draws. The ref lets every way a picker
 * closes put focus back on ⋯. The focus marker, spread onto ⋯, lets the
 * calendar find it again once a save has redrawn the card.
 */
export type MealCardMoreMenuTrigger = AdaptiveMenuTrigger & {
	ref: Ref<HTMLButtonElement>;
	focusMarker: Record<(typeof FOCUS_MARKERS)['moreMealButton'], string>;
};
