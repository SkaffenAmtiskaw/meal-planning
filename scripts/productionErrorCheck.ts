// Decides which PostHog error issues start the production-errors routine, and
// builds each one's text, for the production-errors workflow. Prints JSON with
// two parts:
// - `chosen`: the texts to send, each with the record the workflow adds to the
//   reported list once its /fire call succeeds: the issue's ID, status and
//   total occurrences. The text that says PostHog refused the key has a null
//   `issue` and neither of the others.
// - `reported`: the updated list, without the chosen issues, so an issue goes
//   into it only after its call succeeds.
// The text's exact shape is in step 1 of the production-errors skill, which
// reads it, so a change to it changes this script and the skill together.
// It uses Node's built-in modules only, so it needs no `pnpm install`.
// It reads from env:
// - POSTHOG_READ_KEY: a personal API key with only `error_tracking:read`
// - POSTHOG_PROJECT_ID: the project's ID
// Usage: pnpm -s errors:check [--reported <path to the reported list>]
// (-s hides pnpm's script banner, which would come before the JSON on stdout)

import { parseArgs } from 'node:util';

import { routineCheck } from './routineCheck.ts';

// The list keeps every issue's last known status, so an issue that drops out
// of the query's date range keeps the status it had. `issues` is missing when
// a run had no list and PostHog refused the key, so the next run still treats
// the list as missing rather than every issue as new. `totals` keeps each
// issue's total occurrences as last reported, and an issue without one there
// gets it on the next run.
type Reported = {
	issues?: Record<string, string>;
	totals?: Record<string, number>;
	refusalReported: boolean;
};

type Chosen =
	| { issue: string; status: string; total: number; text: string }
	| { issue: null; text: string };

type Issue = {
	id: string;
	name?: string | null;
	description?: string | null;
	status?: string;
	first_seen?: string | null;
	last_seen?: string | null;
	library?: string | null;
	aggregations?: { occurrences?: number } | null;
};

type Frame = {
	resolved_name?: string | null;
	function?: string | null;
	mangled_name?: string | null;
	source?: string | null;
	line?: number | null;
	column?: number | null;
	in_app?: boolean;
};

type Exception = {
	type?: string;
	value?: string;
	stacktrace?: { frames?: Frame[] };
};

type IssueEvent = {
	timestamp?: string;
	properties?: {
		$current_url?: string;
		$lib?: string;
		$exception_list?: Exception[] | unknown;
		$exception_release?: {
			version?: string;
			metadata?: { git?: { commit_id?: string } };
		} | null;
	};
};

const HOST = 'https://us.posthog.com';
// /fire takes a text of up to 65,536 characters.
const TEXT_LIMIT = 65_536;
// The workflow passes the chosen texts to its start step as one JSON array in
// an env var, and Linux refuses to start a process with an env var over
// 128 KiB. So the array's UTF-8 JSON stays under this many bytes, leaving room
// for jq's re-encoding, and each text fits it on its own.
const ENV_BUDGET = 100_000;
const MAX_CHOSEN = 5;
const PAGE_SIZE = 100;
// Before the app first reported an error, so a count from here is a total.
const TOTALS_FROM = '2026-11-01T00:00:00Z';

const { fail, required, readReported } = routineCheck('errors:check');

const projectId = required('POSTHOG_PROJECT_ID');
// Empty when the secret is missing; PostHog's refusal then becomes the text.
const readKey = process.env.POSTHOG_READ_KEY ?? '';

const { values: args } = parseArgs({
	options: { reported: { type: 'string' } },
});

const isReported = (list: unknown): list is Reported => {
	if (typeof list !== 'object' || list === null) {
		return false;
	}
	const { issues, totals, refusalReported } = list as Partial<Reported>;
	const isRecordOf = (record: unknown, type: 'string' | 'number'): boolean =>
		record === undefined ||
		(typeof record === 'object' &&
			record !== null &&
			Object.values(record).every((value) => typeof value === type));
	return (
		typeof refusalReported === 'boolean' &&
		isRecordOf(issues, 'string') &&
		isRecordOf(totals, 'number')
	);
};

const previous: Reported | undefined = args.reported
	? readReported(
			args.reported,
			isReported,
			'{ issues?: { <id>: <status> }, totals?: { <id>: <count> }, refusalReported: boolean }',
		)
	: undefined;

const print = (chosen: Chosen[], reported: Reported): void => {
	console.log(JSON.stringify({ chosen, reported }, null, 2));
};

// A 401 or 403 is reported in a text rather than stopping the run, so a
// revoked key reaches the user. Any other failure stops the run, which then
// saves nothing, and the next run tries again.
class RefusedError extends Error {}

const posthog = async <T>(path: string, body: object): Promise<T> => {
	const response = await fetch(
		`${HOST}/api/projects/${projectId}/error_tracking/query/${path}/`,
		{
			method: 'POST',
			headers: {
				Authorization: `Bearer ${readKey}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(body),
		},
	);
	if (response.status === 401 || response.status === 403) {
		const text = await response.text();
		let message = text;
		try {
			message = (JSON.parse(text) as { detail?: string }).detail ?? text;
		} catch {}
		throw new RefusedError(`HTTP ${response.status} ${message}`.trim());
	}
	if (!response.ok) {
		return fail(
			`PostHog API error ${response.status} on ${path}: ${await response.text()}`,
		);
	}
	return (await response.json()) as T;
};

// Every issue with an occurrence since `from`, whatever its status. Each one's
// occurrences are counted from then too. Without `from`, the range is PostHog's
// default, the last 7 days.
const fetchIssues = async (from?: string): Promise<Issue[]> => {
	const issues: Issue[] = [];
	let offset = 0;
	for (;;) {
		const page = await posthog<{ results: Issue[]; nextOffset?: number }>(
			'issues',
			{
				status: 'all',
				filterTestAccounts: false,
				limit: PAGE_SIZE,
				offset,
				...(from && { dateRange: { date_from: from } }),
			},
		);
		issues.push(...page.results);
		if (page.nextOffset === undefined) {
			return issues;
		}
		offset = page.nextOffset;
	}
};

const latestEvent = async (
	issueId: string,
): Promise<IssueEvent | undefined> => {
	const { results } = await posthog<{ results: IssueEvent[] }>('issue_events', {
		issueId,
		limit: 1,
		include: [
			'exception',
			'stacktrace',
			'environment',
			'navigation',
			'release',
		],
		filterTestAccounts: false,
		onlyAppFrames: false,
	});
	return results[0];
};

// Each value sits on one line of the text, so a newline in an error message
// can't pass for a line of its own.
const oneLine = (value: unknown): string => {
	if (value === undefined || value === null || value === '') {
		return 'none';
	}
	return String(value).replace(/\s*[\r\n]+\s*/g, ' ');
};

// A part PostHog didn't have is `none`, as for any other value. A function
// PostHog couldn't name comes through as its own `?`.
const frameLine = (frame: Frame): string => {
	const name = frame.resolved_name || frame.function || frame.mangled_name;
	const place = [frame.source, frame.line, frame.column]
		.map((part) => oneLine(part))
		.join(':');
	return oneLine(
		`${oneLine(name)} at ${place} (${frame.in_app ? 'in app' : 'not in app'})`,
	);
};

// Each exception's frames, the raising frame first. PostHog lists them from
// the outermost call to the frame that raised.
const exceptionLines = (event: IssueEvent | undefined): string[][] => {
	const list = event?.properties?.$exception_list;
	if (!Array.isArray(list)) {
		return [];
	}
	return (list as Exception[]).map((exception) => [
		`Exception: ${oneLine(exception.type)}: ${oneLine(exception.value)}`,
		...[...(exception.stacktrace?.frames ?? [])].reverse().map(frameLine),
	]);
};

// The bytes a value adds to the chosen array's JSON.
const jsonBytes = (value: unknown): number =>
	Buffer.byteLength(JSON.stringify(value), 'utf8');

// Room for the item's other fields and the array's commas.
const ITEM_OVERHEAD = 200;

const fits = (text: string): boolean =>
	text.length <= TEXT_LIMIT && jsonBytes(text) <= ENV_BUDGET - ITEM_OVERHEAD;

// Drops frames from the bottom until the text fits. An exception's own line
// is never dropped.
const fitText = (head: string[], exceptions: string[][]): string => {
	const blocks = exceptions.map((lines) => [...lines]);
	let dropped = 0;
	const build = () =>
		[
			...head,
			...blocks.flat(),
			...(dropped > 0 ? [`${dropped} frames dropped to fit`] : []),
		].join('\n');
	let text = build();
	while (!fits(text)) {
		const last = blocks.findLast((lines) => lines.length > 1);
		if (!last) {
			break;
		}
		last.pop();
		dropped += 1;
		text = build();
	}
	// With every frame dropped, the head or the exception lines can still be
	// too long, so the text is cut.
	text = text.slice(0, TEXT_LIMIT);
	while (!fits(text)) {
		text = text.slice(0, Math.floor(text.length * 0.9));
	}
	return text;
};

type Kind = 'new' | 'reopened' | 'repeated';

const issueText = (
	kind: Kind,
	issue: Issue,
	newOccurrences: number,
	event: IssueEvent | undefined,
): string => {
	const release = event?.properties?.$exception_release;
	const head = [
		`${kind} PostHog issue ${issue.id} ${HOST}/project/${projectId}/error_tracking/${issue.id}`,
		`Name: ${oneLine(issue.name)}`,
		`Description: ${oneLine(issue.description)}`,
		`First seen: ${oneLine(issue.first_seen)}`,
		`Last seen: ${oneLine(issue.last_seen)}`,
		`Occurrences: ${oneLine(issue.aggregations?.occurrences)}`,
		`New occurrences: ${newOccurrences}`,
		`Library: ${oneLine(issue.library)}`,
		`Latest event: ${oneLine(event?.timestamp)}`,
		`URL: ${oneLine(event?.properties?.$current_url)}`,
		`$lib: ${oneLine(event?.properties?.$lib)}`,
		`Release: ${oneLine(release?.version ?? release?.metadata?.git?.commit_id)}`,
	];
	return fitText(head, exceptionLines(event));
};

let issues: Issue[];
let totals: Record<string, number>;
try {
	issues = await fetchIssues();
	totals = Object.fromEntries(
		(await fetchIssues(TOTALS_FROM)).map(({ id, aggregations }) => [
			id,
			aggregations?.occurrences ?? 0,
		]),
	);
} catch (error) {
	if (!(error instanceof RefusedError)) {
		throw error;
	}
	// One session per refusal: once its text is sent, later runs stay quiet
	// until the key works again.
	const reported: Reported = { ...previous, refusalReported: false };
	if (previous?.refusalReported) {
		print([], { ...reported, refusalReported: true });
	} else {
		print(
			[
				{
					issue: null,
					text: `PostHog refused the read key: ${oneLine(error.message)}`,
				},
			],
			reported,
		);
	}
	process.exit(0);
}

// With no list, every current issue is recorded and none starts a session, so
// the errors already in PostHog don't each start one.
if (!previous?.issues) {
	print([], {
		issues: Object.fromEntries(
			issues.map(({ id, status }) => [id, status ?? 'unknown']),
		),
		totals,
		refusalReported: false,
	});
	process.exit(0);
}

const known = previous.issues;
const knownTotals = previous.totals ?? {};

// Why an issue starts a session, or undefined if it doesn't.
const kindOf = ({ id, status }: Issue): Kind | undefined => {
	if (status !== 'active') {
		return undefined;
	}
	if (known[id] === undefined) {
		return 'new';
	}
	if (known[id] === 'resolved') {
		return 'reopened';
	}
	return (totals[id] ?? 0) > (knownTotals[id] ?? Number.POSITIVE_INFINITY)
		? 'repeated'
		: undefined;
};

// Repeats go last, so they never hold back an error nobody has seen yet.
const candidates = issues
	.flatMap((issue) => {
		const kind = kindOf(issue);
		return kind ? [{ issue, kind }] : [];
	})
	.sort(
		(a, b) =>
			Number(a.kind === 'repeated') - Number(b.kind === 'repeated') ||
			(a.issue.first_seen ?? '').localeCompare(b.issue.first_seen ?? ''),
	);
const candidateIds = new Set(candidates.map(({ issue }) => issue.id));

// The candidates keep their old record: a chosen one is added once its call
// succeeds, and the rest wait for the next run. That covers the ones past the
// limit of 5 and the ones past the env budget.
const updated: Record<string, string> = { ...known };
const updatedTotals: Record<string, number> = { ...knownTotals };
for (const { id, status } of issues) {
	if (!candidateIds.has(id)) {
		updated[id] = status ?? 'unknown';
		updatedTotals[id] = totals[id] ?? 0;
	}
}
// A reported issue with no occurrence in the last 7 days still needs a total,
// or its next occurrence would have nothing to be compared with.
for (const id of Object.keys(known)) {
	if (!candidateIds.has(id) && totals[id] !== undefined) {
		updatedTotals[id] ??= totals[id];
	}
}

const chosen: Chosen[] = [];
for (const { issue, kind } of candidates) {
	if (chosen.length === MAX_CHOSEN) {
		break;
	}
	let event: IssueEvent | undefined;
	try {
		event = await latestEvent(issue.id);
	} catch (error) {
		if (!(error instanceof RefusedError)) {
			throw error;
		}
		fail(
			`PostHog refused the event query after the issues query: ${error.message}`,
		);
	}
	const total = totals[issue.id] ?? 0;
	const item: Chosen = {
		issue: issue.id,
		status: 'active',
		total,
		text: issueText(kind, issue, total - (knownTotals[issue.id] ?? 0), event),
	};
	// In order, so a text that doesn't fit ends the run's choosing rather
	// than letting a later issue jump ahead of it.
	if (jsonBytes([...chosen, item]) > ENV_BUDGET) {
		break;
	}
	chosen.push(item);
}

print(chosen, {
	issues: updated,
	totals: updatedTotals,
	refusalReported: false,
});
