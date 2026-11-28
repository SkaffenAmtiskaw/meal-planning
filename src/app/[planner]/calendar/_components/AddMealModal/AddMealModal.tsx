'use client';

import { ModalShell } from '@/_components';
import { useIsMobile } from '@/_hooks';

import classes from './AddMealModal.module.css';

import type { CalendarModalFrameProps } from '../CalendarModal/types';
import { AddMealModalContent } from './_components/AddMealModalContent/AddMealModalContent';

// It stays on the page so it can animate open, while what it shows mounts on each open, so every open starts afresh.
export function AddMealModal({
	data,
	close,
	plannerId,
}: CalendarModalFrameProps<'add_meal'>) {
	const isMobile = useIsMobile();

	return (
		<ModalShell
			opened={data !== null}
			onClose={close}
			size={1180}
			fullScreen={isMobile}
			radius={isMobile ? 0 : undefined}
			transitionProps={
				isMobile ? { transition: 'fade', duration: 200 } : undefined
			}
			classNames={{ content: classes.content }}
		>
			{data !== null && (
				<AddMealModalContent
					initialDate={data.initialDate}
					plannerId={plannerId}
					close={close}
				/>
			)}
		</ModalShell>
	);
}
