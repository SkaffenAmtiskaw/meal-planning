'use client';

import Link from 'next/link';

import { Menu, Text, UnstyledButton } from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';

import clsx from 'clsx';

import { DropdownMenu } from '@/_components';
import { byId } from '@/_utils/byId';
import { calendarPath } from '@/app/_utils/calendarPath';

import type { PlannerItem } from './types';
import styles from './PlannerContextSection.module.css';

type Props = {
	currentId: string;
	planners: PlannerItem[];
};

export const PlannerContextSection = ({
	currentId,
	planners,
}: Props): React.JSX.Element => {
	const currentPlanner = planners.find(byId(currentId));
	const currentPlannerName = currentPlanner?.name ?? 'Unknown Planner';

	if (planners.length === 1) {
		return (
			<Text
				size="sm"
				truncate
				className={clsx(styles.row, styles.plannerName)}
				data-testid="planner-context-static"
			>
				{currentPlannerName}
			</Text>
		);
	}

	return (
		<DropdownMenu width="target">
			<Menu.Target>
				<UnstyledButton
					className={clsx(styles.row, styles.trigger)}
					data-testid="planner-context-trigger"
				>
					<Text size="sm" span truncate className={styles.plannerName}>
						{currentPlannerName}
					</Text>
					<IconChevronDown
						className={styles.chevron}
						data-testid="icon-chevron-down"
					/>
				</UnstyledButton>
			</Menu.Target>
			<Menu.Dropdown>
				{planners.map((planner) => (
					<Menu.Item
						key={planner.id}
						href={calendarPath(planner.id)}
						component={Link}
						data-testid={`planner-menu-item-${planner.id}`}
					>
						{planner.name}
					</Menu.Item>
				))}
			</Menu.Dropdown>
		</DropdownMenu>
	);
};
