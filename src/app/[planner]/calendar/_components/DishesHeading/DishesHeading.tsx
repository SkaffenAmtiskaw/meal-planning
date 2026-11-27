import { Group, type GroupProps, Text } from '@mantine/core';

import { SectionLabel } from '@/_components';

import { formatDishCount } from '../_utils/formatDishCount';

type Props = {
	count: number;
	justify?: GroupProps['justify'];
};

// "DISHES" with how many there are, such as "4 dishes".
export const DishesHeading = ({ count, justify }: Props) => (
	<Group gap="xs" justify={justify}>
		<SectionLabel>Dishes</SectionLabel>
		<Text size="xs" c="var(--text-muted)">
			{formatDishCount(count)}
		</Text>
	</Group>
);
