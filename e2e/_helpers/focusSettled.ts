import type { Page } from '../_fixtures';

// Waits until a Mantine modal that has just opened has stopped moving focus. Its focus trap queues
// two no-delay focus moves before the first one runs, and the browser runs timers with the same
// delay in the order they were queued, so a no-delay timer queued now runs after the second move.
// Call it only once the first move has been seen, such as by a screen reader hearing the focused
// button, because a timer queued before the modal opens runs before either move.
export const focusSettled = (page: Page) =>
	page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve)));
