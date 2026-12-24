import { describe, expect, it, vi } from 'vitest';

import { staysUntilClosed } from './staysUntilClosed';

const action = { label: 'Undo', run: vi.fn(async () => {}) };
const onClose = vi.fn();

describe('staysUntilClosed', () => {
	it('is true for a message with a button', () => {
		expect(
			staysUntilClosed({ message: 'Deleted Dinner', action, onClose }),
		).toBe(true);
	});

	it('is true for a red message, even with no button', () => {
		expect(
			staysUntilClosed({
				message: "Couldn't copy this meal. Try again.",
				tone: 'failure',
				onClose,
			}),
		).toBe(true);
	});

	it('is false for a success with no button', () => {
		expect(staysUntilClosed({ message: 'Restored Dinner' })).toBe(false);
	});
});
