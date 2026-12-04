import type { DateTime } from 'luxon';

import { formatDate } from '@/_utils/formatDate';

import { formatWeekRange } from './formatWeekRange';

import type { CalendarViewType } from '../../Calendar';

const formatMonthLabel = (date: DateTime): string =>
	formatDate(date, 'monthYear');

export const LABEL_FORMATTERS: Record<
	CalendarViewType,
	(date: DateTime) => string
> = {
	list: formatMonthLabel,
	month: formatMonthLabel,
	week: formatWeekRange,
};
