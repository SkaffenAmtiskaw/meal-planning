import { beforeEach, describe, expect, it, vi } from 'vitest';

import { goBackIfOnScreen } from './goBackIfOnScreen';

const isDayOnScreen = vi.fn();
const focusSelectedDay = vi.fn();
const goBack = vi.fn();

const goBackToDecember20 = () =>
	goBackIfOnScreen({ isDayOnScreen, focusSelectedDay }, '2026-12-20', goBack);

describe('goBackIfOnScreen', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it("goes back when the change's day is on screen", () => {
		isDayOnScreen.mockReturnValueOnce(true);

		goBackToDecember20();

		expect(isDayOnScreen).toHaveBeenCalledWith('2026-12-20');
		expect(goBack).toHaveBeenCalledOnce();
		expect(focusSelectedDay).not.toHaveBeenCalled();
	});

	it("focuses the selected day when the change's day is off screen", () => {
		isDayOnScreen.mockReturnValueOnce(false);

		goBackToDecember20();

		expect(focusSelectedDay).toHaveBeenCalledOnce();
		expect(goBack).not.toHaveBeenCalled();
	});
});
