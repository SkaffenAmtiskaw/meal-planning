// A shortcut card: what it's called, such as "Next day", and the ISO date it picks.
export type DateShortcut = { label: string; date: string };

export type DatePickerPanelProps = {
	// The selected date as an ISO date, or null when none is selected.
	value: string | null;
	// Called with the ISO date of the day picked.
	onChange: (date: string) => void;
	// ISO dates that get a dot under their number, such as the days with meals.
	markedDates?: string[];
	// Said after a marked day's date, such as "has meals".
	markedDateLabel?: string;
	// What a pick does, such as "Move to", shown above the cards on desktop.
	label?: string;
	// Cards above the grid that each pick their date. The caller works them out.
	shortcuts?: DateShortcut[];
	// One line of help under the grid.
	hint?: string;
	// Whether a Today button under the days picks today.
	withTodayFooter?: boolean;
};
