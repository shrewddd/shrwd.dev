import { z } from "astro/zod";

const label = z.string().trim().min(1);
const group = z
	.object({
		category: label,
		expandedOnly: z.boolean().default(false),
		items: z.array(label).min(1).readonly(),
		more: z.array(label).readonly().default([]),
	})
	.transform(({ category, expandedOnly, items, more }) => ({
		category,
		expandedOnly,
		items: [...new Set(items)],
		more: [...new Set(more)].filter((name) => !items.includes(name)),
	}));

export const skillSetSchema = z.array(group).readonly();
export type SkillSet = z.input<typeof skillSetSchema>;
