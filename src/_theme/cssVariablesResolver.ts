/**
 * The root layout passes this resolver to MantineProvider, and a server component can't pass a
 * function to a client one, so it's client code like the theme.
 */
'use client';

import type { CSSVariablesResolver } from '@mantine/core';

import { MUTED_TEXT } from './colors';

export const cssVariablesResolver: CSSVariablesResolver = () => ({
	variables: {
		/**
		 * The width of the navy ring that marks today. Every piece that draws such a ring reads it, so
		 * the rings match.
		 */
		'--ring-width': '1.5px',
		/**
		 * How many times its own font size a day number's circle is, which fits two digits. Anything
		 * lined up with the number works out the circle's size from it.
		 */
		'--number-mark-scale': '2',
		// The color of muted text, such as a section label, for a `c` prop or a CSS module.
		'--text-muted': MUTED_TEXT,
		/**
		 * The soft sage fill behind a selected or current piece of content, such as the selected day's
		 * number and the dish being linked in the meal form, so every such fill matches.
		 */
		'--selected-fill':
			'color-mix(in srgb, var(--mantine-color-sage-5) 45%, transparent)',
		/**
		 * The forest tint behind a navbar item on hover. Everything in the navbar that hovers reads it,
		 * so the whole navbar hovers alike.
		 */
		'--navbar-item-hover-fill':
			'color-mix(in srgb, var(--mantine-color-forest-5) 12%, transparent)',
		/**
		 * The space above and below a navbar item's label, the 8px Mantine gives a NavLink. Every row
		 * in the navbar reads it, so their labels line up.
		 */
		'--navbar-item-padding-y': '8px',
		/**
		 * How far the phone's floating buttons, such as the calendar's Add Meal, sit up from the
		 * bottom and in from the right of the screen.
		 */
		'--floating-button-offset': '20px',
		// The calendar's floating Add Meal button's height, the height Mantine gives an `lg` button.
		'--add-meal-button-height': 'calc(3.125rem * var(--mantine-scale))',
		/**
		 * The room a piece at the bottom of a phone screen leaves so the Add Meal button never covers
		 * it, such as the confirmation bar's place and the space under a phone calendar's last day.
		 */
		'--add-meal-button-clearance':
			'calc(var(--floating-button-offset) + var(--add-meal-button-height) + 16px)',
		/**
		 * The smallest height and width of a control that's comfortable to tap. Any control that needs
		 * a full touch target on phones reads it, so they all change together.
		 */
		'--touch-target-size': '44px',
	},
	light: {},
	dark: {},
});
