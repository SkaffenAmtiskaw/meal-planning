'use client';

import type { ModalRootProps } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import classes from './useMealFormModalProps.module.css';

type MealFormModalProps = Pick<
	ModalRootProps,
	| 'size'
	| 'centered'
	| 'classNames'
	| 'fullScreen'
	| 'radius'
	| 'removeScrollProps'
>;

/**
 * The box a modal holding the meal form takes, spread into its ModalShell, so
 * every modal showing the form is the same size and place, and fills a phone's
 * screen. Mantine's own margin leaves a narrower window's box at 90% of its width.
 */
export const useMealFormModalProps = (): MealFormModalProps => {
	const isMobile = useIsMobile();

	return {
		// Each of the form's columns keeps its own line length, so the cap is set by the dish row: past 1400px it stops reading as one line.
		size: 1400,
		centered: true,
		classNames: { content: classes.content, body: classes.body },
		fullScreen: isMobile,
		radius: isMobile ? 0 : undefined,
		// Keeps the page's scroll bar, so the calendar behind doesn't shift sideways when the modal opens.
		removeScrollProps: { removeScrollBar: false },
	};
};
