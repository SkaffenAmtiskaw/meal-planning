import { AppShellNavbar } from '@mantine/core';

import { MainContent } from './_components/MainContent';
import { SkipLink } from './_components/SkipLink';

type Props = {
	header: React.ReactNode;
	navbar?: React.ReactNode;
	children: React.ReactNode;
};

export const PageFrame = ({ header, navbar, children }: Props) => (
	<>
		{/* First on the page, so the first Tab reaches it ahead of the header. */}
		<SkipLink />
		{header}
		{navbar && <AppShellNavbar>{navbar}</AppShellNavbar>}
		<MainContent>{children}</MainContent>
	</>
);
