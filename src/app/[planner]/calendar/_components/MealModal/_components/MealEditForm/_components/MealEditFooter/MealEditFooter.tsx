'use client';

import { Button } from '@mantine/core';

import { ActionBar, BusyButton } from '@/_components';

type Props = {
	onCancel: () => void;
};

/**
 * Edit mode's Cancel and Save changes, on the right. The left side is kept
 * free for deleting the meal.
 */
export const MealEditFooter = ({ onCancel }: Props) => (
	<ActionBar
		right={
			<>
				<Button variant="subtle" onClick={onCancel}>
					Cancel
				</Button>
				<BusyButton type="submit" variant="cta" busy={false} disabled>
					Save changes
				</BusyButton>
			</>
		}
	/>
);
