import { redirect } from 'next/navigation';

import { AppShell } from '@mantine/core';

import { getUser } from '@/_actions/user';
import { reportUnexpectedError } from '@/_reporting/reportUnexpectedError';
import { catchify } from '@/_utils/catchify';
import { Header } from '@/app/_components/Header';
import { PageFrame } from '@/app/_components/PageFrame';
import { HEADER_HEIGHT } from '@/app/_constants';
import { calendarPath } from '@/app/_utils/calendarPath';
import { getLastOpenedPlannerId } from '@/app/_utils/getLastOpenedPlannerId';

import { BackButton } from './_components/BackButton';

const Layout = async ({ children }: { children: React.ReactNode }) => {
	const [user, userError] = await catchify(getUser);
	if (userError) await reportUnexpectedError(userError);
	const planners = user?.planners ?? [];

	if (!planners.length) return redirect('/');

	const plannerId = await getLastOpenedPlannerId(planners);

	return (
		<AppShell header={{ height: HEADER_HEIGHT }}>
			<PageFrame
				header={
					<Header leftSection={<BackButton href={calendarPath(plannerId)} />} />
				}
			>
				{children}
			</PageFrame>
		</AppShell>
	);
};

export default Layout;
