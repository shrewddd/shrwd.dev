import { ELEMENT_NODE, parse, TEXT_NODE, walkSync } from "ultrahtml";

interface Day {
	date: string;
	level: number;
	count: number;
}

function contributionCount(text: string) {
	const count = text.trim().match(/^(No|[\d,]+)\s+contributions?\b/i)?.[1];
	if (!count) return;
	return count.toLowerCase() === "no" ? 0 : Number(count.replaceAll(",", ""));
}

export function parseCalendar(html: string) {
	// GitHub renders weekday rows, with the counts in separate, linked tooltips.
	const cells = new Map<string, { date: string; level: number }>();
	const counts = new Map<string, number>();
	let reportedTotal: number | undefined;
	walkSync(parse(html), (node) => {
		if (node.type !== ELEMENT_NODE) return;
		const attrs = node.attributes;
		if (node.name === "td" && attrs["data-date"]) {
			cells.set(attrs.id, {
				date: attrs["data-date"],
				level: Number(attrs["data-level"]),
			});
		}
		const summary = attrs.id === "js-contribution-activity-description";
		if (!summary && !(node.name === "tool-tip" && attrs.for)) return;
		const text = node.children.find((child) => child.type === TEXT_NODE);
		const count = contributionCount(text?.value ?? "");
		if (count === undefined) return;
		if (summary) reportedTotal = count;
		else counts.set(attrs.for, count);
	});

	if (!cells.size) throw new Error("Missing GitHub contribution calendar");
	const days = Array.from(cells, ([id, { date, level }]) => {
		const count = counts.get(id);
		if (
			!Number.isFinite(Date.parse(date)) ||
			count === undefined ||
			!Number.isInteger(count) ||
			!Number.isInteger(level) ||
			level < 0 ||
			level > 4
		) {
			throw new Error(`Invalid GitHub contribution data for ${date}`);
		}
		return { date, level, count };
	}).sort((a, b) => a.date.localeCompare(b.date));

	const weeks: Day[][] = [];
	let total = 0;
	for (const day of days) {
		if (!weeks.length || new Date(day.date).getUTCDay() === 0) weeks.push([]);
		weeks[weeks.length - 1].push(day);
		total += day.count;
	}
	// Prefer the profile's yearly total when it differs from the visible cells.
	return { weeks, total: reportedTotal ?? total };
}

export async function getGitHubActivity(username: string) {
	try {
		const response = await fetch(
			`https://github.com/users/${encodeURIComponent(username)}/contributions`,
			{
				headers: { "Accept-Language": "en" },
				signal: AbortSignal.timeout(5000),
			},
		);
		if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
		return parseCalendar(await response.text());
	} catch (error) {
		console.warn(`Could not load GitHub activity for ${username}:`, error);
		return null;
	}
}
