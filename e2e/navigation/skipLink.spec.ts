import { expect, type Page, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';

// Uses the skip link from the calendar, as a screen reader hears it, then tabs on to the content's first control.
const hearSkipLink = async (page: Page, firstControl: string) => {
	await expect(page.getByRole('grid')).toBeVisible();
	const skipLink = page.getByRole('link', { name: 'Skip to main content' });
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Tab');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['link, Skip to main content']);
	await expect(skipLink).toBeInViewport();

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect.poll(() => screenReader.spokenPhrases()).toEqual(['main']);
	await expect(skipLink).not.toBeInViewport();

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Tab');
	await expect.poll(() => screenReader.spokenPhrases()).toEqual([firstControl]);
};

test('a screen reader hears the skip link, the main content and its first control on desktop', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context);

	await hearSkipLink(page, 'button, Today');
});

test('a screen reader hears the skip link, the main content and its first control on a phone', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context);

	await hearSkipLink(page, 'button, Previous');
});
