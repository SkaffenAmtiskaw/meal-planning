'use client';

import type { CalendarModalFrame, CalendarModalFrames } from './types';

import {
	type CalendarModalState,
	type CalendarModalType,
	useCalendarModal,
} from '../../_hooks/useCalendarModal';
import { AddMealModal } from '../AddMealModal/AddMealModal';
import { MealModal } from '../MealModal/MealModal';
import { dataIfOpen } from './_utils/dataIfOpen';

// A stand-in until the Edit Meal frame is built, so Edit opens nothing yet.
const EditMealPlaceholder = () => null;

const MODAL_FRAMES: CalendarModalFrames = {
	add_meal: AddMealModal,
	edit_meal: EditMealPlaceholder,
	meal: MealModal,
};

const MODAL_TYPES = Object.keys(MODAL_FRAMES) as CalendarModalType[];

function ModalFrame<K extends CalendarModalType>({
	type,
	state,
	close,
	plannerId,
}: {
	type: K;
	state: CalendarModalState;
	close: () => void;
	plannerId: string;
}) {
	const Frame: CalendarModalFrame<K> = MODAL_FRAMES[type];

	return (
		<Frame data={dataIfOpen(state, type)} close={close} plannerId={plannerId} />
	);
}

/**
 * Renders every calendar modal's frame, each open while the provider's state
 * names its type. Frames stay mounted, so a modal can animate open.
 */
export function CalendarModals({ plannerId }: { plannerId: string }) {
	const { state, close } = useCalendarModal();

	return MODAL_TYPES.map((type) => (
		<ModalFrame
			key={type}
			type={type}
			state={state}
			close={close}
			plannerId={plannerId}
		/>
	));
}
