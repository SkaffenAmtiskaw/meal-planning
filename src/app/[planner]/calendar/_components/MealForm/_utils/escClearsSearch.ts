// Whether Esc in the Saved recipes search clears it. While linking, Esc ends link mode instead.
export const escClearsSearch = ({
	hasText,
	linking,
}: {
	hasText: boolean;
	linking: boolean;
}): boolean => hasText && !linking;
