import type { MantineTheme, MantineThemeComponent } from '@mantine/core';

import classes from './SegmentedControl.module.css';

/**
 * Sets the selected option's color and keeps its focus ring off its fill. SegmentedControl.extend() won't take
 * default props that read the theme, so this is a plain theme entry.
 */
export const segmentedControlDefaults: MantineThemeComponent = {
	classNames: classes,
	// Without a color, the selected option is a white pill with black text. Mantine's grey track and labels stay.
	defaultProps: (theme: MantineTheme) => ({
		color: theme.primaryColor,
	}),
};
