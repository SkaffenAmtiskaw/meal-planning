import type { ComponentType } from 'react';

import type {
	CalendarModalData,
	CalendarModalType,
} from '../../_hooks/useCalendarModal';

// A frame stays mounted, so its modal can animate open, and is open while `data` isn't null.
export interface CalendarModalFrameProps<K extends CalendarModalType> {
	data: CalendarModalData[K] | null;
	close: () => void;
	plannerId: string;
}

/** The component that renders the whole modal for one type. */
export type CalendarModalFrame<K extends CalendarModalType> = ComponentType<
	CalendarModalFrameProps<K>
>;

/** Each type's frame. */
export type CalendarModalFrames = {
	[K in CalendarModalType]: CalendarModalFrame<K>;
};
