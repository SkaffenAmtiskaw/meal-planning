import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { makeKnownDay, makeUnknownDay } from '#builders/viewerDay';
import { useToday } from '@/_hooks';

import { useWeekViewKeyboard } from './useWeekViewKeyboard';
import type { WeekViewMeal } from './types';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const setToday = (date: Date) =>
	vi.mocked(useToday).mockReturnValue(makeKnownDay(DateTime.fromJSDate(date)));

function createWeek(startDate: DateTime): DateTime[] {
	return Array.from({ length: 7 }, (_, i) => startDate.plus({ days: i }));
}

// A key press on whatever has focus, as a browser sends one.
function createKeyboardEvent(key: string): React.KeyboardEvent<HTMLElement> {
	return {
		key,
		preventDefault: vi.fn(),
		target: document.activeElement,
	} as unknown as React.KeyboardEvent<HTMLElement>;
}

// Draws a day's meal cards in the page, top to bottom, as a day column does.
function drawCards(
	getItemProps: ReturnType<typeof useWeekViewKeyboard>['getItemProps'],
	dayIndex: number,
	mealIds: string[],
): HTMLElement[] {
	return mealIds.map((mealId) => {
		const card = document.createElement('button');
		document.body.append(card);
		getItemProps(dayIndex, mealId).ref(card);
		return card;
	});
}

const selectedDate = DateTime.local(2025, 9, 1);

describe('useWeekViewKeyboard', () => {
	afterEach(() => {
		vi.resetAllMocks();
		vi.restoreAllMocks();
		document.body.replaceChildren();
	});

	describe('initial focus', () => {
		it('focuses today when today is in the week', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025 (Wednesday)

			const days = createWeek(DateTime.local(2025, 8, 31)); // Aug 31 - Sep 6
			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: new Map(),
					selectedDate,
				}),
			);

			expect(result.current.getDayProps(3).tabIndex).toBe(0);
			for (let i = 0; i < 7; i++) {
				if (i !== 3) {
					expect(result.current.getDayProps(i).tabIndex).toBe(-1);
				}
			}
		});

		it('focuses selectedDate when today is not in the week', () => {
			setToday(new Date(2025, 7, 15)); // Aug 15, 2025

			const days = createWeek(DateTime.local(2025, 8, 31)); // Aug 31 - Sep 6
			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: new Map(),
					selectedDate,
				}),
			);

			expect(result.current.getDayProps(1).tabIndex).toBe(0); // Sep 1
			for (let i = 0; i < 7; i++) {
				if (i !== 1) {
					expect(result.current.getDayProps(i).tabIndex).toBe(-1);
				}
			}
		});

		it('falls back to the first day when neither is in the week', () => {
			setToday(new Date(2025, 7, 15)); // Aug 15, 2025

			const days = createWeek(DateTime.local(2025, 8, 31)); // Aug 31 - Sep 6
			const outOfWeekSelectedDate = DateTime.local(2025, 9, 15);
			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: new Map(),
					selectedDate: outOfWeekSelectedDate,
				}),
			);

			expect(result.current.getDayProps(0).tabIndex).toBe(0); // Aug 31
			for (let i = 1; i < 7; i++) {
				expect(result.current.getDayProps(i).tabIndex).toBe(-1);
			}
		});

		it('makes no day a tab stop while the day is unknown', () => {
			vi.mocked(useToday).mockReturnValue(
				makeUnknownDay(DateTime.local(2025, 9, 3)),
			);

			const days = createWeek(DateTime.local(2025, 8, 31)); // Aug 31 - Sep 6
			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: new Map(),
					selectedDate,
				}),
			);

			for (let i = 0; i < 7; i++) {
				expect(result.current.getDayProps(i).tabIndex).toBe(-1);
			}
		});

		it('throws when days array is empty', () => {
			expect(() => {
				renderHook(() =>
					useWeekViewKeyboard({
						days: [],
						mealsByDate: new Map(),
						selectedDate,
					}),
				);
			}).toThrow('days array cannot be empty');
		});
	});

	describe('day navigation', () => {
		it('moves focus right with ArrowRight', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: new Map(),
					selectedDate,
				}),
			);

			const day3 = { focus: vi.fn() } as unknown as HTMLElement;
			const day4 = { focus: vi.fn() } as unknown as HTMLElement;
			act(() => {
				result.current.getDayProps(3).ref(day3);
				result.current.getDayProps(4).ref(day4);
			});

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowRight'));
			});

			expect(result.current.getDayProps(3).tabIndex).toBe(-1);
			expect(result.current.getDayProps(4).tabIndex).toBe(0);
			expect(day4.focus).toHaveBeenCalled();
		});

		it('stops at the right boundary with ArrowRight', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: new Map(),
					selectedDate,
				}),
			);

			act(() => {
				result.current.getDayProps(6).onClick();
			});
			act(() => {
				result.current
					.getDayProps(6)
					.onKeyDown(createKeyboardEvent('ArrowRight'));
			});

			expect(result.current.getDayProps(6).tabIndex).toBe(0);
		});

		it('moves focus left with ArrowLeft', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: new Map(),
					selectedDate,
				}),
			);

			act(() => {
				result.current.getDayProps(4).onClick();
			});

			const day3 = { focus: vi.fn() } as unknown as HTMLElement;
			act(() => {
				result.current.getDayProps(3).ref(day3);
			});

			act(() => {
				result.current
					.getDayProps(4)
					.onKeyDown(createKeyboardEvent('ArrowLeft'));
			});

			expect(result.current.getDayProps(4).tabIndex).toBe(-1);
			expect(result.current.getDayProps(3).tabIndex).toBe(0);
			expect(day3.focus).toHaveBeenCalled();
		});

		it('stops at the left boundary with ArrowLeft', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: new Map(),
					selectedDate,
				}),
			);

			act(() => {
				result.current.getDayProps(0).onClick();
			});
			act(() => {
				result.current
					.getDayProps(0)
					.onKeyDown(createKeyboardEvent('ArrowLeft'));
			});

			expect(result.current.getDayProps(0).tabIndex).toBe(0);
		});
	});

	describe('entering meal mode', () => {
		it('enters meal mode on ArrowDown for a day with meals', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const isoDate = days[3].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[isoDate, [{ id: '1', date: isoDate, name: 'Meal1' }]],
			]);

			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: meals,
					selectedDate,
				}),
			);

			const [card] = drawCards(result.current.getItemProps, 3, ['1']);

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});

			expect(result.current.getDayProps(3).tabIndex).toBe(-1);
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(0);
			expect(document.activeElement).toBe(card);
		});

		it('enters meal mode on Enter for a day with meals', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const isoDate = days[3].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[isoDate, [{ id: '1', date: isoDate, name: 'Meal1' }]],
			]);

			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: meals,
					selectedDate,
				}),
			);

			const [card] = drawCards(result.current.getItemProps, 3, ['1']);

			act(() => {
				result.current.getDayProps(3).onKeyDown(createKeyboardEvent('Enter'));
			});

			expect(result.current.getDayProps(3).tabIndex).toBe(-1);
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(0);
			expect(document.activeElement).toBe(card);
		});

		it('does nothing on ArrowDown for an empty day', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: new Map(),
					selectedDate,
				}),
			);

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});

			expect(result.current.getDayProps(3).tabIndex).toBe(0);
		});

		it('ignores unhandled keys when not in meal mode', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const isoDate = days[3].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[isoDate, [{ id: '1', date: isoDate, name: 'Meal1' }]],
			]);

			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: meals,
					selectedDate,
				}),
			);

			const day3 = { focus: vi.fn() } as unknown as HTMLElement;
			act(() => {
				result.current.getDayProps(3).ref(day3);
			});

			act(() => {
				result.current.getDayProps(3).onKeyDown(createKeyboardEvent('Escape'));
			});

			expect(result.current.getDayProps(3).tabIndex).toBe(0);
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(-1);
			expect(day3.focus).not.toHaveBeenCalled();
		});
	});

	describe('meal mode navigation', () => {
		it('navigates meals with ArrowDown', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const isoDate = days[3].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[
					isoDate,
					[
						{ id: '1', date: isoDate, name: 'Meal1' },
						{ id: '2', date: isoDate, name: 'Meal2' },
					],
				],
			]);

			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: meals,
					selectedDate,
				}),
			);

			const [, meal1] = drawCards(result.current.getItemProps, 3, ['1', '2']);
			vi.spyOn(meal1, 'focus');

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(0);

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});

			expect(result.current.getItemProps(3, '1').tabIndex).toBe(-1);
			expect(result.current.getItemProps(3, '2').tabIndex).toBe(0);
			expect(meal1.focus).toHaveBeenCalled();
		});

		it('navigates meals with ArrowUp', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const isoDate = days[3].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[
					isoDate,
					[
						{ id: '1', date: isoDate, name: 'Meal1' },
						{ id: '2', date: isoDate, name: 'Meal2' },
						{ id: '3', date: isoDate, name: 'Meal3' },
					],
				],
			]);

			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: meals,
					selectedDate,
				}),
			);

			const [, meal1] = drawCards(result.current.getItemProps, 3, [
				'1',
				'2',
				'3',
			]);
			vi.spyOn(meal1, 'focus');

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});
			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});
			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});
			expect(result.current.getItemProps(3, '3').tabIndex).toBe(0);

			act(() => {
				result.current.getDayProps(3).onKeyDown(createKeyboardEvent('ArrowUp'));
			});

			expect(result.current.getItemProps(3, '3').tabIndex).toBe(-1);
			expect(result.current.getItemProps(3, '2').tabIndex).toBe(0);
			expect(meal1.focus).toHaveBeenCalled();
		});

		it('stops at the first meal with ArrowUp', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const isoDate = days[3].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[
					isoDate,
					[
						{ id: '1', date: isoDate, name: 'Meal1' },
						{ id: '2', date: isoDate, name: 'Meal2' },
					],
				],
			]);

			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: meals,
					selectedDate,
				}),
			);

			drawCards(result.current.getItemProps, 3, ['1', '2']);

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});
			act(() => {
				result.current.getDayProps(3).onKeyDown(createKeyboardEvent('ArrowUp'));
			});

			expect(result.current.getItemProps(3, '1').tabIndex).toBe(0);
			expect(result.current.getItemProps(3, '2').tabIndex).toBe(-1);
		});

		it('stops at the last meal with ArrowDown', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const isoDate = days[3].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[
					isoDate,
					[
						{ id: '1', date: isoDate, name: 'Meal1' },
						{ id: '2', date: isoDate, name: 'Meal2' },
					],
				],
			]);

			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: meals,
					selectedDate,
				}),
			);
			drawCards(result.current.getItemProps, 3, ['1', '2']);

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});
			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});
			expect(result.current.getItemProps(3, '2').tabIndex).toBe(0);

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});

			expect(result.current.getItemProps(3, '2').tabIndex).toBe(0);
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(-1);
		});

		it('only the focused meal is a tab stop in meal mode', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const activeIsoDate = days[3].toISODate() as string;
			const otherIsoDate = days[5].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[
					activeIsoDate,
					[
						{ id: '1', date: activeIsoDate, name: 'Active meal 1' },
						{ id: '2', date: activeIsoDate, name: 'Active meal 2' },
					],
				],
				[otherIsoDate, [{ id: '3', date: otherIsoDate, name: 'Other meal' }]],
			]);

			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: meals,
					selectedDate,
				}),
			);

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});

			expect(result.current.getDayProps(3).tabIndex).toBe(-1);
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(0);
			expect(result.current.getItemProps(3, '2').tabIndex).toBe(-1);
			expect(result.current.getItemProps(5, '3').tabIndex).toBe(-1);
			expect(result.current.getDayProps(5).tabIndex).toBe(-1);
		});

		it('ignores unhandled keys while in meal mode', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const isoDate = days[3].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[
					isoDate,
					[
						{ id: '1', date: isoDate, name: 'Meal1' },
						{ id: '2', date: isoDate, name: 'Meal2' },
					],
				],
			]);

			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: meals,
					selectedDate,
				}),
			);

			const [meal0] = drawCards(result.current.getItemProps, 3, ['1']);
			vi.spyOn(meal0, 'focus');

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});
			expect(result.current.getDayProps(3).tabIndex).toBe(-1);
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(0);
			expect(meal0.focus).toHaveBeenCalledOnce();

			act(() => {
				result.current.getDayProps(3).onKeyDown(createKeyboardEvent('a'));
			});

			expect(result.current.getDayProps(3).tabIndex).toBe(-1);
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(0);
			expect(meal0.focus).toHaveBeenCalledOnce();
		});
	});

	// A screen reader can put focus on a card while the tab stop is still on the day.
	describe('when a card takes focus without the arrow keys', () => {
		function focusSecondCard() {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025
			const days = createWeek(DateTime.local(2025, 8, 31));
			const isoDate = days[3].toISODate() as string;
			const mealsByDate = new Map<string, WeekViewMeal[]>([
				[
					isoDate,
					[
						{ id: '1', date: isoDate, name: 'Meal1' },
						{ id: '2', date: isoDate, name: 'Meal2' },
						{ id: '3', date: isoDate, name: 'Meal3' },
					],
				],
			]);
			const { result } = renderHook(() =>
				useWeekViewKeyboard({ days, mealsByDate, selectedDate }),
			);
			const cards = drawCards(result.current.getItemProps, 3, ['1', '2', '3']);
			cards[1].focus();

			const press = (key: string) => {
				const event = createKeyboardEvent(key);
				act(() => result.current.getDayProps(3).onKeyDown(event));
				return event;
			};
			return { result, cards, press };
		}

		it('leaves Enter to the card', () => {
			const { cards, press } = focusSecondCard();

			const event = press('Enter');

			expect(event.preventDefault).not.toHaveBeenCalled();
			expect(document.activeElement).toBe(cards[1]);
		});

		it('moves to the next card on ArrowDown', () => {
			const { cards, press } = focusSecondCard();

			press('ArrowDown');

			expect(document.activeElement).toBe(cards[2]);
		});

		it('goes back to the day on Escape', () => {
			const { result, press } = focusSecondCard();
			const day = document.createElement('button');
			document.body.append(day);
			result.current.getDayProps(3).ref(day);

			press('Escape');

			expect(document.activeElement).toBe(day);
		});
	});

	describe('exiting meal mode', () => {
		it('exits meal mode on Escape and focuses the day', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const isoDate = days[3].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[isoDate, [{ id: '1', date: isoDate, name: 'Meal1' }]],
			]);

			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: meals,
					selectedDate,
				}),
			);

			const day3 = { focus: vi.fn() } as unknown as HTMLElement;
			act(() => {
				result.current.getDayProps(3).ref(day3);
			});
			drawCards(result.current.getItemProps, 3, ['1']);

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(0);

			act(() => {
				result.current.getDayProps(3).onKeyDown(createKeyboardEvent('Escape'));
			});

			expect(result.current.getDayProps(3).tabIndex).toBe(0);
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(-1);
			expect(day3.focus).toHaveBeenCalled();
		});

		it('exits meal mode when a different day is clicked', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31));
			const isoDate = days[3].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[isoDate, [{ id: '1', date: isoDate, name: 'Meal1' }]],
			]);

			const { result } = renderHook(() =>
				useWeekViewKeyboard({
					days,
					mealsByDate: meals,
					selectedDate,
				}),
			);

			const day5 = { focus: vi.fn() } as unknown as HTMLElement;
			act(() => {
				result.current.getDayProps(5).ref(day5);
			});

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(0);

			act(() => {
				result.current.getDayProps(5).onClick();
			});

			expect(result.current.getDayProps(5).tabIndex).toBe(0);
			expect(result.current.getDayProps(3).tabIndex).toBe(-1);
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(-1);
			expect(day5.focus).toHaveBeenCalled();
		});
	});

	describe('reset', () => {
		it('resets focus when days change', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days1 = createWeek(DateTime.local(2025, 10, 5)); // Oct 5 - Oct 11
			const { result, rerender } = renderHook(
				({ days, selectedDate: sd }) =>
					useWeekViewKeyboard({
						days,
						mealsByDate: new Map(),
						selectedDate: sd,
					}),
				{
					initialProps: {
						days: days1,
						selectedDate: DateTime.local(2025, 10, 7),
					},
				},
			);

			expect(result.current.getDayProps(2).tabIndex).toBe(0); // Oct 7 (selectedDate)

			act(() => {
				result.current
					.getDayProps(2)
					.onKeyDown(createKeyboardEvent('ArrowRight'));
			});
			expect(result.current.getDayProps(3).tabIndex).toBe(0);
			expect(result.current.getDayProps(2).tabIndex).toBe(-1);

			const days2 = createWeek(DateTime.local(2025, 8, 31)); // Aug 31 - Sep 6
			rerender({ days: days2, selectedDate });

			expect(result.current.getDayProps(3).tabIndex).toBe(0); // Sep 3 (today)
			expect(result.current.getDayProps(2).tabIndex).toBe(-1);
		});

		it('exits meal mode when days change', () => {
			setToday(new Date(2025, 8, 3)); // Sep 3, 2025

			const days = createWeek(DateTime.local(2025, 8, 31)); // Aug 31 - Sep 6
			const isoDate = days[3].toISODate() as string;
			const meals = new Map<string, WeekViewMeal[]>([
				[isoDate, [{ id: '1', date: isoDate, name: 'Meal1' }]],
			]);

			const { result, rerender } = renderHook(
				({ days: d, selectedDate: sd }) =>
					useWeekViewKeyboard({
						days: d,
						mealsByDate: meals,
						selectedDate: sd,
					}),
				{
					initialProps: { days, selectedDate },
				},
			);

			act(() => {
				result.current
					.getDayProps(3)
					.onKeyDown(createKeyboardEvent('ArrowDown'));
			});
			expect(result.current.getDayProps(3).tabIndex).toBe(-1);
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(0);

			const newDays = createWeek(DateTime.local(2025, 9, 7)); // Sep 7 - Sep 13
			rerender({ days: newDays, selectedDate: DateTime.local(2025, 9, 8) });

			expect(result.current.getDayProps(1).tabIndex).toBe(0); // Sep 8 (selectedDate)
			expect(result.current.getDayProps(3).tabIndex).toBe(-1);
			expect(result.current.getItemProps(3, '1').tabIndex).toBe(-1);
		});
	});
});
