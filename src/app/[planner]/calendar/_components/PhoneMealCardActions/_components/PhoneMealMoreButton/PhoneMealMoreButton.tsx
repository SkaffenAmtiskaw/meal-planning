import type { ReactElement } from 'react';

import { ActionIcon } from '@mantine/core';
import { IconDots } from '@tabler/icons-react';

import type { CalendarMeal } from '#calendar/_components/Calendar';

interface PhoneMealMoreButtonProps {
	meal: CalendarMeal;
}

// The ⋯ button that will open a phone card's more menu. It stays disabled until a menu item is built.
export function PhoneMealMoreButton({
	meal,
}: PhoneMealMoreButtonProps): ReactElement {
	return (
		<ActionIcon
			variant="default"
			size={44}
			radius="xl"
			disabled
			aria-label={`More actions for ${meal.name}`}
		>
			<IconDots size={18} />
		</ActionIcon>
	);
}
