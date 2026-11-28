import { withoutProtocol } from '@/_utils/withoutProtocol';

import type { ShownDishSource } from './types';

import type { ResolvedDish } from '../../_utils/types';

/**
 * Sorts a shown dish by where its recipe comes from, so its mark, its name's
 * link and its source line agree. A saved bookmark links to its page, and a
 * saved recipe to the planner's recipe page. A saved item that's since been
 * deleted no longer resolves, so it counts as no source.
 */
export function dishSource(
	dish: ResolvedDish,
	plannerId: string,
): ShownDishSource {
	const { source } = dish;

	if (!source) {
		return { kind: 'none' };
	}

	if ('saved' in source) {
		const { _id, url } = source.saved;

		return {
			kind: 'saved',
			text: 'Saved recipe',
			link: url
				? { href: url, external: true }
				: { href: `/${plannerId}/recipes/${_id}`, external: false },
		};
	}

	if ('url' in source) {
		return {
			kind: 'reference',
			text: withoutProtocol(source.url),
			link: { href: source.url, external: true },
		};
	}

	return { kind: 'reference', text: source.ref };
}
