import { test as base, type Page } from '@playwright/test';

// The parts of React's own record of the page that say what it has still to make interactive.
interface Fiber {
	child: Fiber | null;
	sibling: Fiber | null;
	memoizedState: { isDehydrated?: boolean; dehydrated?: unknown } | null;
	stateNode: { current: Fiber };
}

/**
 * Waits until React has hydrated the whole page. React hydrates a page in parts, and has no public way to say when
 * it's done, so this reads its internals. If a React upgrade renames the key it starts from, every page load times out here.
 */
const untilInteractive = (page: Page) =>
	page.waitForFunction(() => {
		const key = Object.keys(document).find((name) =>
			name.startsWith('__reactContainer$'),
		);
		if (!key) return false;

		const { stateNode: root } = (document as unknown as Record<string, Fiber>)[
			key
		];
		const waiting = [root.current];
		for (let fiber = waiting.pop(); fiber; fiber = waiting.pop()) {
			// The first is the page as a whole, and the second a part of it that hydrates on its own.
			if (fiber.memoizedState?.isDehydrated || fiber.memoizedState?.dehydrated)
				return false;
			if (fiber.sibling) waiting.push(fiber.sibling);
			if (fiber.child) waiting.push(fiber.child);
		}
		return true;
	});

export const test = base.extend({
	// The page shows before it's interactive. A key pressed in between can be lost, and React sends a focus made in
	// between again, so goto and reload return only once the page is interactive.
	page: async ({ page }, use) => {
		const goto = page.goto.bind(page);
		page.goto = async (...args) => {
			const response = await goto(...args);
			await untilInteractive(page);
			return response;
		};

		const reload = page.reload.bind(page);
		page.reload = async (...args) => {
			const response = await reload(...args);
			await untilInteractive(page);
			return response;
		};

		await use(page);
	},
});
