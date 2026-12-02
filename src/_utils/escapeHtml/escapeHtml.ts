const ENTITIES: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&#39;',
};

// Text to put inside an HTML element or a quoted attribute, so it shows as typed.
export const escapeHtml = (value: string): string =>
	value.replace(/[&<>"']/g, (character) => ENTITIES[character]);
