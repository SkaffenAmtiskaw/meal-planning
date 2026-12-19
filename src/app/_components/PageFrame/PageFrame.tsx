import { AppShellNavbar } from '@mantine/core';

import { MainContent } from '../MainContent';

type Props = {
	header: React.ReactNode;
	navbar?: React.ReactNode;
	children: React.ReactNode;
};

export const PageFrame = ({ header, navbar, children }: Props) => (
	<>
		{header}
		{navbar && <AppShellNavbar>{navbar}</AppShellNavbar>}
		<MainContent>{children}</MainContent>
	</>
);
