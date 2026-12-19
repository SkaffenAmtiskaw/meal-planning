'use client';

import { useParams } from 'next/navigation';

import { AppShell } from '@mantine/core';

import { ToggleProvider, useToggleContext } from './ToggleContext';
import { useLastOpenedPlanner } from './useLastOpenedPlanner';

import { HEADER_HEIGHT } from '../../_constants';

type Props = {
	children: React.ReactNode;
};

const PlannerLayoutContent = ({ children }: Props) => {
	const { opened } = useToggleContext();
	const { planner } = useParams();

	useLastOpenedPlanner(planner as string);

	return (
		<AppShell
			header={{
				height: HEADER_HEIGHT,
			}}
			h="100dvh"
			navbar={{
				breakpoint: 'sm',
				collapsed: {
					mobile: !opened,
					desktop: !opened,
				},
				width: 300,
			}}
		>
			{children}
		</AppShell>
	);
};

export const PlannerLayout = ({ children }: Props) => {
	return (
		<ToggleProvider>
			<PlannerLayoutContent>{children}</PlannerLayoutContent>
		</ToggleProvider>
	);
};
