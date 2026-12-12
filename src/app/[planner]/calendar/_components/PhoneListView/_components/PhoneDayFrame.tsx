import type { ReactElement, ReactNode } from 'react';

import { Stack } from '@mantine/core';

import styles from './PhoneDayFrame.module.css';

interface PhoneDayFrameProps {
	header: ReactNode;
	children: ReactNode;
}

/**
 * The frame every phone list day sits in: its header, then its content. The
 * real days and their skeletons both draw through it, so a skeleton day takes
 * the same space as the day that replaces it.
 */
export function PhoneDayFrame({
	header,
	children,
}: PhoneDayFrameProps): ReactElement {
	return (
		<Stack component="section" className={styles.section} gap="xs" p="sm">
			{header}
			{children}
		</Stack>
	);
}
