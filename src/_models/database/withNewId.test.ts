import { describe, expect, it, vi } from 'vitest';

import { newId } from './newId';
import { withNewId } from './withNewId';

vi.mock('./newId', async () => await import('#mocks/@/_models/database/newId'));

describe('withNewId', () => {
	it('copies the item with a new id, leaving the original as it was', () => {
		vi.mocked(newId).mockReturnValueOnce('soup-copy');
		const soup = { _id: 'soup', name: 'Soup', note: 'rye' };

		expect(withNewId(soup)).toEqual({
			_id: 'soup-copy',
			name: 'Soup',
			note: 'rye',
		});
		expect(soup._id).toBe('soup');
	});
});
