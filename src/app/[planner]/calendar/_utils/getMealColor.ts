import { TAG_COLOR_NAMES } from '@/_theme/colors';
import type { TagColor } from '@/_theme/types';

export function getMealColor(name: string, description?: string): TagColor {
	const text = description ? `${name}\n${description}` : name;
	let hash = 0;
	for (let i = 0; i < text.length; i++) {
		hash = text.charCodeAt(i) + ((hash << 5) - hash);
	}
	const index = Math.abs(hash) % TAG_COLOR_NAMES.length;
	return TAG_COLOR_NAMES[index];
}
