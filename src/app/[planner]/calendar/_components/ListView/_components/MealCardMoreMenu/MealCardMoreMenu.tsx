'use client';

import { type ReactElement, useState } from 'react';

import { ActionIcon, Menu } from '@mantine/core';
import { IconCopy, IconDots } from '@tabler/icons-react';

import { useMealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { DuplicateMealLayer } from '#calendar/_components/DuplicateMealLayer/DuplicateMealLayer';

interface MealCardMoreMenuProps {
	meal: CalendarMeal;
	plannerId: string;
}

// Each menu item that opens a picker has a value here.
type OpenLayer = 'duplicate' | null;

/**
 * A meal card's ⋯ button and its menu of less common actions. The menu owns
 * which of its pickers is open, and every way a picker closes puts focus back
 * on ⋯. Its caller decides who may see it.
 */
export function MealCardMoreMenu({
	meal,
	plannerId,
}: MealCardMoreMenuProps): ReactElement {
	const [menuOpened, setMenuOpened] = useState(false);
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
					<Menu
						opened={menuOpened}
						onChange={setMenuOpened}
						position="bottom-end"
						width={200}
					>
						<Menu.Target>
							<ActionIcon
								ref={buttonRef}
								variant={menuOpened || openLayer ? 'light' : 'subtle'}
								size="input-xs"
								aria-label={`More actions for ${meal.name}`}
							>
								<IconDots size={16} />
							</ActionIcon>
						</Menu.Target>
						<Menu.Dropdown>
							<Menu.Item
								leftSection={<IconCopy size={16} />}
								onClick={() => setOpenLayer('duplicate')}
							>
								Duplicate…
							</Menu.Item>
						</Menu.Dropdown>
					</Menu>
				</div>
			}
		/>
	);
}
