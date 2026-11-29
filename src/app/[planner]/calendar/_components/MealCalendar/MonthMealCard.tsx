import { Paper, Text } from '@mantine/core';

import { TAG_COLORS } from '@/_theme/colors';
import focusClasses from '@/_theme/focus.module.css';

import type { CalendarMeal } from '../Calendar';

interface MonthMealCardProps {
	meal: CalendarMeal;
	onClick?: () => void;
	tabIndex?: number;
	ref?: React.Ref<HTMLButtonElement>;
}

export function MonthMealCard({
	meal,
	onClick,
	tabIndex,
	ref,
}: MonthMealCardProps) {
	const { bg, text, border } = TAG_COLORS[meal.color];

	return (
		<Paper
			component="button"
			type="button"
			w="100%"
			p="xs"
			radius="md"
			ta="left"
			tabIndex={tabIndex}
			ref={ref}
			className={focusClasses.focusRing}
			bg={bg}
			bd={`1px solid ${border}`}
			// The card opens its meal, so it shows the pointer, but Mantine has no prop for the cursor.
			style={{ cursor: 'pointer' }}
			onClick={onClick}
		>
			<Text fw={700} size="sm" truncate="end" c={text}>
				{meal.name}
			</Text>
			{meal.description && (
				<Text size="xs" truncate="end" c={text} opacity={0.8}>
					{meal.description}
				</Text>
			)}
		</Paper>
	);
}
