import { Inter, Roboto } from 'next/font/google';
import { headers } from 'next/headers';
import { userAgent } from 'next/server';
import type { ReactNode } from 'react';

import { MantineProvider, mantineHtmlProps } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';

import clsx from 'clsx';

import { IsMobileProvider, LayersProvider, TimeZoneProvider } from '@/_hooks';
import { JumpKeyProvider } from '@/_jumpKey';
import { cssVariablesResolver, theme } from '@/_theme';
import { WEEK_START } from '@/_utils/weekStart';

import { SaveTimeZoneWrapper } from './_hooks/useSaveTimeZone/SaveTimeZoneWrapper';
import { SessionRefreshWrapper } from './_hooks/useSessionRefresh/SessionRefreshWrapper';
import { getCookieTimeZone } from './_utils/getCookieTimeZone';

import '@mantine/core/styles.css';
// Mantine requires the dates styles to load after the core styles.
import '@mantine/dates/styles.css';

const inter = Inter({
	subsets: ['latin'],
	weight: ['400', '500', '600'],
});

const roboto = Roboto({
	subsets: ['latin'],
	weight: ['500'],
	variable: '--font-roboto',
});

export const metadata = {
	title: 'Meal Planner',
};

export default async function RootLayout({
	children,
}: {
	children: ReactNode;
}) {
	/**
	 * Reading the request's headers renders every route per request. A tablet
	 * counts as desktop.
	 */
	const { device } = userAgent({ headers: await headers() });
	const isMobile = device.type === 'mobile';

	return (
		<html lang="en" {...mantineHtmlProps}>
			<head>
				<link rel="shortcut icon" href="/favicon.svg" />
				<meta
					name="viewport"
					content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no"
				/>
			</head>
			<body
				className={clsx(inter.className, roboto.variable)}
				// A page that centers its content with h="100%" needs the body to fill the screen, and the body isn't a Mantine component, so no Mantine prop can size it.
				style={{ height: '100vh' }}
			>
				<MantineProvider
					defaultColorScheme="light"
					theme={theme}
					cssVariablesResolver={cssVariablesResolver}
				>
					<DatesProvider
						settings={{ firstDayOfWeek: WEEK_START, consistentWeeks: true }}
					>
						<IsMobileProvider guess={isMobile}>
							<TimeZoneProvider timeZone={await getCookieTimeZone()}>
								<LayersProvider>
									<JumpKeyProvider>
										<SaveTimeZoneWrapper>
											<SessionRefreshWrapper>{children}</SessionRefreshWrapper>
										</SaveTimeZoneWrapper>
									</JumpKeyProvider>
								</LayersProvider>
							</TimeZoneProvider>
						</IsMobileProvider>
					</DatesProvider>
				</MantineProvider>
			</body>
		</html>
	);
}
