import type { ReactElement } from 'react';

import { Box } from '@mantine/core';

import styles from './DragHandle.module.css';

const DOT_POSITIONS = [
	'top-left',
	'top-right',
	'middle-left',
	'middle-right',
	'bottom-left',
	'bottom-right',
] as const;

// The drag dots beside a desktop list card. They do nothing yet, so screen readers skip them.
export function DragHandle(): ReactElement {
	return (
		<Box className={styles.dragHandle} aria-hidden>
			<Box className={styles.dragHandleGrid}>
				{DOT_POSITIONS.map((position) => (
					<Box
						key={position}
						className={styles.dragHandleDot}
						data-testid="drag-handle-dot"
					/>
				))}
			</Box>
		</Box>
	);
}
