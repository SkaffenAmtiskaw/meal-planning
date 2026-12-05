import type { Ref } from 'react';

import type { AdaptiveMenuTrigger } from '@/_components';

// What the menu gives the ⋯ its caller draws. The ref lets every way a picker closes put focus back on ⋯.
export type MealCardMoreMenuTrigger = AdaptiveMenuTrigger & {
	ref: Ref<HTMLButtonElement>;
};
