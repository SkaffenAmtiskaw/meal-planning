import { focusSettled } from './focusSettled';

import { expect, type Locator, type Page } from '../_fixtures';

// Waits until a Mantine modal, sheet or menu that has just opened has taken focus and stopped moving
// it, so a spec can move focus inside it without being pulled back.
export const focusSettledIn = async (page: Page, popup: Locator) => {
	await expect
		.poll(() => popup.evaluate((box) => box.contains(document.activeElement)))
		.toBe(true);
	await focusSettled(page);
};
