import { describe, expect, it } from 'vitest';

import { escapeHtml } from './escapeHtml';

describe('escapeHtml', () => {
	it('escapes the characters that HTML reads as markup', () => {
		expect(escapeHtml(`<b class="x">Mom & Dad's</b>`)).toBe(
			'&lt;b class=&quot;x&quot;&gt;Mom &amp; Dad&#39;s&lt;/b&gt;',
		);
	});

	it('escapes an ampersand only once', () => {
		expect(escapeHtml('&lt;')).toBe('&amp;lt;');
	});

	it('leaves other characters as they are', () => {
		expect(escapeHtml('José 李明 🍕')).toBe('José 李明 🍕');
	});
});
