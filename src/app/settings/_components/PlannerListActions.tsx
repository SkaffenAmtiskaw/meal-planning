'use client';

import { ActionIcon, Affix, Button } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconPlus } from '@tabler/icons-react';

import { useIsMobile } from '@/_hooks';
import { useJumpPlace } from '@/_jumpKey';
import { CreatePlannerModal } from '@/app/_components/CreatePlannerModal';

export const PlannerListActions = () => {
	const [opened, { open, close }] = useDisclosure(false);
	// On desktop the floating button is in the page but hidden, so F6 has nothing to go to.
	const jumpRef = useJumpPlace(useIsMobile());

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
				ref={jumpRef}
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
