import type { Page } from '../../_fixtures';

// A meal's card in the month grid or the week view, in the day cell with this accessible name. The two views name their cells differently, so the name also says which view it's in.
export const gridMealCard = (page: Page, cellName: string, meal: string) =>
	page
		.getByRole('gridcell', { name: cellName })
		.getByRole('button', { name: meal });
