import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
// The menu's items show without opening it, as Mantine's mock draws them.
vi.mock('@/_components/DropdownMenu', async () => ({
	DropdownMenu: (await import('#mocks/@mantine/core')).Menu,
}));
vi.mock('next/link', () => ({
	Link: vi.fn(({ children, href, ...props }) => (
		<a href={href} {...props}>
			{children}
		</a>
	)),
	default: vi.fn(({ children, href, ...props }) => (
		<a href={href} {...props}>
			{children}
		</a>
	)),
}));

import { PlannerContextSection } from './PlannerContextSection';

describe('PlannerContextSection', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	describe('single planner mode', () => {
		const singlePlanner = [{ id: 'planner-1', name: 'My Planner' }];

		it('renders the planner name as static text', () => {
			render(
				<PlannerContextSection
					currentId="planner-1"
					planners={singlePlanner}
				/>,
			);

			expect(screen.getByText('My Planner')).toBeDefined();
		});

		it('renders the name as plain text, not a link or a button', () => {
			render(
				<PlannerContextSection
					currentId="planner-1"
					planners={singlePlanner}
				/>,
			);

			const element = screen.getByTestId('planner-context-static');
			expect(element.textContent).toBe('My Planner');
			expect(screen.queryByRole('link')).toBeNull();
			expect(screen.queryByRole('button')).toBeNull();
		});

		it('does not render a chevron icon', () => {
			render(
				<PlannerContextSection
					currentId="planner-1"
					planners={singlePlanner}
				/>,
			);

			expect(screen.queryByTestId('icon-chevron-down')).toBeNull();
		});

		it('does not render a menu', () => {
			render(
				<PlannerContextSection
					currentId="planner-1"
					planners={singlePlanner}
				/>,
			);

			// Menu components should not be rendered in single planner mode
			expect(screen.queryByRole('menu')).toBeNull();
		});
	});

	describe('multi-planner mode', () => {
		const multiplePlanners = [
			{ id: 'planner-1', name: 'Planner One' },
			{ id: 'planner-2', name: 'Planner Two' },
		];

		it('renders a trigger with the current planner name', () => {
			render(
				<PlannerContextSection
					currentId="planner-1"
					planners={multiplePlanners}
				/>,
			);

			// Use getByTestId for the trigger since text appears multiple times
			const trigger = screen.getByTestId('planner-context-trigger');
			expect(trigger.tagName).toBe('BUTTON');
			expect(trigger.textContent).toContain('Planner One');
		});

		it('renders a chevron icon', () => {
			render(
				<PlannerContextSection
					currentId="planner-1"
					planners={multiplePlanners}
				/>,
			);

			expect(screen.getByTestId('icon-chevron-down')).toBeDefined();
		});

		it('renders menu items for all planners', () => {
			render(
				<PlannerContextSection
					currentId="planner-1"
					planners={multiplePlanners}
				/>,
			);

			/**
			 * Menu items are rendered in the DOM (even if visually hidden by Mantine).
			 * Check via testid instead of text since text appears in trigger too.
			 */
			expect(screen.getByTestId('planner-menu-item-planner-1')).toBeDefined();
			expect(screen.getByTestId('planner-menu-item-planner-2')).toBeDefined();
		});

		it('menu items are links pointing to correct URLs', () => {
			render(
				<PlannerContextSection
					currentId="planner-1"
					planners={multiplePlanners}
				/>,
			);

			// Menu items are links
			const links = screen.getAllByRole('link');
			expect(links).toHaveLength(2);
			expect(links[0].getAttribute('href')).toBe('/planner-1/calendar');
			expect(links[1].getAttribute('href')).toBe('/planner-2/calendar');
		});

		it('current planner item is rendered in the dropdown', () => {
			render(
				<PlannerContextSection
					currentId="planner-1"
					planners={multiplePlanners}
				/>,
			);

			// Check that the current planner's item exists in the dropdown
			const currentPlannerItem = screen.getByTestId(
				'planner-menu-item-planner-1',
			);
			expect(currentPlannerItem).toBeDefined();
		});
	});

	describe('current planner identification', () => {
		const planners = [
			{ id: 'planner-a', name: 'Planner A' },
			{ id: 'planner-b', name: 'Planner B' },
			{ id: 'planner-c', name: 'Planner C' },
		];

		it('correctly identifies the current planner by id', () => {
			render(
				<PlannerContextSection currentId="planner-b" planners={planners} />,
			);

			// Use the trigger to verify the correct planner is shown
			const trigger = screen.getByTestId('planner-context-trigger');
			expect(trigger.textContent).toContain('Planner B');
		});

		it('shows Unknown Planner when currentId does not match any planner', () => {
			render(
				<PlannerContextSection currentId="nonexistent" planners={planners} />,
			);

			const trigger = screen.getByTestId('planner-context-trigger');
			expect(trigger.textContent).toContain('Unknown Planner');
		});
	});
});
