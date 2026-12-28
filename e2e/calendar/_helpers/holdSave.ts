import type { Page } from '../../_fixtures';

/**
 * Holds back every save from now on, so a spec can check the page while one
 * runs. Returns the function that lets them through, and any later save too.
 */
export const holdSave = async (page: Page): Promise<() => void> => {
	let letThrough = () => {};
	const released = new Promise<void>((resolve) => {
		letThrough = resolve;
	});
	await page.route('**/*', async (route) => {
		// Only a server action's request carries this header.
		if (await route.request().headerValue('next-action')) {
			await released;
		}
		await route.fallback();
	});
	return letThrough;
};
