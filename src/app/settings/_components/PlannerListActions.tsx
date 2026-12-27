'use client';

import { ActionIcon, Affix, Button } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconPlus } from '@tabler/icons-react';

import { CreatePlannerModal } from '@/app/_components/CreatePlannerModal';

export const PlannerListActions = () => {
	const [opened, { open, close }] = useDisclosure(false);

	return (
		<>
			<Button
				variant="cta"
				visibleFrom="sm"
				leftSection={<IconPlus size={16} />}
				onClick={open}
				data-testid="new-planner-button"
			>
				New Planner
			</Button>
			<Affix
				// Affix starts at the modals' level, so the page's own keeps the button below any open modal.
				zIndex="var(--mantine-z-index-app)"
				position={{
					bottom: 'var(--floating-button-offset)',
					right: 'var(--floating-button-offset)',
				}}
				hiddenFrom="sm"
			>
				<ActionIcon
					size="xl"
					radius="xl"
					onClick={open}
					data-testid="new-planner-fab"
					aria-label="New Planner"
				>
					<IconPlus />
				</ActionIcon>
			</Affix>
			<CreatePlannerModal opened={opened} onClose={close} />
		</>
	);
};
