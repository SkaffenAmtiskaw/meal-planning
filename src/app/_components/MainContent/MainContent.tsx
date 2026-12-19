import { AppShellMain } from '@mantine/core';

type Props = {
	children: React.ReactNode;
};

export const MAIN_CONTENT_ID = 'main-content';

export const MainContent = ({ children }: Props) => (
	<AppShellMain
		id={MAIN_CONTENT_ID}
		h="100%"
		// A link within the page can move focus here, while Tab skips it.
		tabIndex={-1}
		className="mantine-focus-never"
	>
		{children}
	</AppShellMain>
);
