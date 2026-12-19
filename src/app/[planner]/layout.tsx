import 'server-only';

import { notFound } from 'next/navigation';

import { z } from 'zod';

import { checkAuthOrRedirect } from '@/_actions/auth/checkAuthOrRedirect';
import { zId } from '@/_utils/zId';
import { Header } from '@/app/_components/Header';
import { PageFrame } from '@/app/_components/PageFrame';

import { BurgerToggle, PlannerLayout, PlannerProvider } from './_components';

import { NavbarServer } from './_components/NavbarServer';

const zParams = z.object({
	planner: zId,
});

const Layout = async ({ children, params }: LayoutProps<'/[planner]'>) => {
	const { planner: id } = zParams.parse(await params);

	const result = await checkAuthOrRedirect(id, 'read');

	if (result.type === 'unauthorized') notFound();
	if (result.type === 'error') throw result.error;

	// TODO: Add suspense so the layout will still load while the auth is being checked
	return (
		<PlannerLayout>
			<PageFrame
				header={
					<Header
						leftSection={<BurgerToggle color="var(--mantine-color-chalk-5)" />}
					/>
				}
				navbar={<NavbarServer id={id} />}
			>
				<PlannerProvider accessLevel={result.accessLevel}>
					{children}
				</PlannerProvider>
			</PageFrame>
		</PlannerLayout>
	);
};

export default Layout;
