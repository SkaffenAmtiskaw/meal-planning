import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { listDayHeading } from './_helpers/listDayHeading';
import { listDayHeadingPhrase } from './_helpers/listDayHeadingPhrase';
import { openList } from './_helpers/openList';

for (const accessLevel of ['owner', 'read'] as const) {
	test(`with ${accessLevel} access, each list day is a heading read with its full date, and today's is read as the current date`, async ({
		context,
		page,
	}) => {
		const today = DateTime.now();
		const tomorrow = today.plus({ days: 1 });
		await openPlannerCalendar(page, context, { accessLevel });
		await openList(page);

		for (let days = 0; days < 7; days++) {
			await expect(listDayHeading(page, today.plus({ days }))).toHaveCount(1);
		}

		const screenReader = await startScreenReader(page);
		await listDayHeading(page, today).focus();
		await listDayHeading(page, tomorrow).focus();
		await expect
			.poll(() => screenReader.spokenPhrases())
			.toEqual([
				`${listDayHeadingPhrase(today)}, current date`,
				listDayHeadingPhrase(tomorrow),
			]);
	});
}
