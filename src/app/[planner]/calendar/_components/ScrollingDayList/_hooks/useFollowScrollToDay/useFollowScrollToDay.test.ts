import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useRegisterScrollToDay } from '#calendar/_components/_hooks/useScrollToDay';

import { useFollowScrollToDay } from './useFollowScrollToDay';

vi.mock(
	'#calendar/_components/_hooks/useScrollToDay',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useScrollToDay'
		),
);

const day = DateTime.local(2027, 6, 3);
const isNear = vi.fn((_day: DateTime) => true);
const scrollTo = vi.fn();
const jumpTo = vi.fn();

const scrollToDay = (asked: DateTime) => {
	renderHook(() => useFollowScrollToDay({ isNear, scrollTo, jumpTo }));
	const list = vi.mocked(useRegisterScrollToDay).mock.lastCall?.[0];
	if (!list) throw new Error('No list was registered.');
	list.scrollToDay(asked);
};

describe('useFollowScrollToDay', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('smooth-scrolls to a day near the top of the list', () => {
		scrollToDay(day);

		expect(isNear).toHaveBeenCalledWith(day);
		expect(scrollTo).toHaveBeenCalledExactlyOnceWith(day, 'smooth');
		expect(jumpTo).not.toHaveBeenCalled();
	});

	it('takes the list to a day not near its top', () => {
		isNear.mockReturnValueOnce(false);

		scrollToDay(day);

		expect(jumpTo).toHaveBeenCalledExactlyOnceWith(day);
		expect(scrollTo).not.toHaveBeenCalled();
	});
});
