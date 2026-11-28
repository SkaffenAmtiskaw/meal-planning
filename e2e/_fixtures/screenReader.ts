import { fileURLToPath } from 'node:url';

import type { Page } from '@playwright/test';

import { readFile } from 'node:fs/promises';

type VirtualScreenReader = {
	start: (options: { container: Element }) => Promise<void>;
	spokenPhraseLog: () => Promise<string[]>;
	clearSpokenPhraseLog: () => Promise<void>;
};

declare global {
	interface Window {
		screenReader?: VirtualScreenReader;
	}
}

// The browser bundle imports nothing itself, so the page can import it whole, with nothing fetched over the network.
const readerSource = readFile(
	fileURLToPath(
		import.meta.resolve('@guidepup/virtual-screen-reader/browser.js'),
	),
	'utf8',
);

const STOPPED =
	'The screen reader has stopped. A full page load ends it, so start it on the page where the flow runs.';

/**
 * Starts Guidepup's virtual screen reader on the page. It works out from the markup what a screen reader would
 * announce, with no audio, until a full page load ends it.
 */
export const startScreenReader = async (page: Page) => {
	await page.evaluate(
		async (source) => {
			const url = URL.createObjectURL(
				new Blob([source], { type: 'text/javascript' }),
			);
			const { virtual } = await import(url);
			await virtual.start({ container: document.body });
			// Starting announces "document", which nothing the spec did caused.
			await virtual.clearSpokenPhraseLog();
			window.screenReader = virtual;
		},
		await readerSource,
	);

	return {
		spokenPhrases: () =>
			page.evaluate((stopped) => {
				if (!window.screenReader) throw new Error(stopped);
				return window.screenReader.spokenPhraseLog();
			}, STOPPED),
		clearSpokenPhrases: () =>
			page.evaluate((stopped) => {
				if (!window.screenReader) throw new Error(stopped);
				return window.screenReader.clearSpokenPhraseLog();
			}, STOPPED),
	};
};
