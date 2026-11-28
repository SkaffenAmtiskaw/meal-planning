import { render } from '@testing-library/react';
import { describe, it } from 'vitest';

import { DishSourceMark } from './DishSourceMark';

describe('DishSourceMark', () => {
	it('renders (coverage only, no logic)', () => {
		render(<DishSourceMark kind="saved" />);
	});
});
