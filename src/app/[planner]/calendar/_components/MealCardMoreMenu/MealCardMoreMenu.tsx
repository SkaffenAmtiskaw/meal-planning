'use client';

import {
	type AriaAttributes,
	type ReactElement,
	type Ref,
	useState,
} from 'react';

import { IconCopy } from '@tabler/icons-react';

import { useMealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { DuplicateMealLayer } from '#calendar/_components/DuplicateMealLayer/DuplicateMealLayer';
import {
	AdaptiveMenu,
	AdaptiveMenuItem,
	type AdaptiveMenuTrigger,
} from '@/_components';

import { MealSheetHeader } from './_components/MealSheetHeader/MealSheetHeader';

// What the menu gives the ⋯ its caller draws. The ref lets every way a picker closes put focus back on ⋯.
export type MealCardMoreMenuTrigger = AdaptiveMenuTrigger & {
	ref: Ref<HTMLButtonElement>;
};

interface MealCardMoreMenuProps {
	meal: CalendarMeal;
	plannerId: string;
	/**
	 * Draws ⋯, so each card gives it its own look. `opened` is true while the
	 * menu or a picker it opened is open. The element has to pass ARIA props
	 * on, since the menu marks it as opening a popup.
	 */
	renderTrigger: (
		trigger: MealCardMoreMenuTrigger,
	) => ReactElement<AriaAttributes>;
}

// Each menu item that opens a picker has a value here.
type OpenLayer = 'duplicate' | null;

/**
 * A meal card's menu of less common actions, opened from the ⋯ its caller
 * draws. The menu owns which of its pickers is open, and every way a picker
 * closes puts focus back on ⋯. Its caller decides who may see it.
 */
export function MealCardMoreMenu({
	meal,
	plannerId,
	renderTrigger,
}: MealCardMoreMenuProps): ReactElement {
	const [openLayer, setOpenLayer] = useState<OpenLayer>(null);
	const { buttonRef, returnFocus } = useMealFocusReturn(meal.id);

	/**
	 * Mantine's menu and popover each return focus their own way, so the menu
	 * doesn't rely on either. A click outside closes the picker on mousedown,
	 * and the browser then moves focus to whatever was clicked, so the focus
	 * waits until that's done.
	 */
	const closeLayer = () => {
		setOpenLayer(null);
		setTimeout(() => buttonRef.current?.focus());
	};

	return (
		<DuplicateMealLayer
			meal={meal}
			plannerId={plannerId}
			returnFocus={returnFocus}
			opened={openLayer === 'duplicate'}
			onClose={closeLayer}
			// The picker opens against a wrapper, so ⋯ keeps the menu's ARIA as its own.
			anchor={
				<div>
					<AdaptiveMenu
						position="bottom-end"
						width={200}
						sheetLabel={`Actions for ${meal.name}`}
						sheetHeader={<MealSheetHeader meal={meal} />}
						renderTrigger={({ opened, onClick }) =>
							renderTrigger({
								opened: opened || openLayer !== null,
								onClick,
								ref: buttonRef,
							})
						}
					>
						<AdaptiveMenuItem
							icon={<IconCopy size={16} />}
							onClick={() => setOpenLayer('duplicate')}
						>
							Duplicate…
						</AdaptiveMenuItem>
					</AdaptiveMenu>
				</div>
			}
		/>
	);
}
