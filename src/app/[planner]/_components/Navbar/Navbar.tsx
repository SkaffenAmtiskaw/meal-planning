'use client';

import { useSelectedLayoutSegment } from 'next/navigation';

import { IconBook, IconCalendarWeek } from '@tabler/icons-react';

import { NavLink } from '@/_components/NavLink';
import { calendarPath } from '@/app/_utils/calendarPath';

import { PlannerContextSection } from './PlannerContextSection';
import type { PlannerItem } from './types';

type Props = {
	id: string;
	planners: PlannerItem[];
};

export const Navbar = ({ id, planners }: Props) => {
	const segment = useSelectedLayoutSegment();

	return (
		<>
			<PlannerContextSection currentId={id} planners={planners} />
			<NavLink
				active={segment === 'calendar'}
				href={calendarPath(id)}
				label="Calendar"
				leftSection={<IconCalendarWeek />}
			/>
			<NavLink
				active={segment === 'recipes'}
				href={`/${id}/recipes`}
				label="Recipes"
				leftSection={<IconBook />}
			/>
		</>
	);
};
