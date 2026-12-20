import { z } from "astro/zod";

const label = z.string().trim().min(1);
const group = z
	.object({
		category: label,
		items: z.array(label).min(1).readonly(),
		more: z.array(label).readonly().default([]),
	})
	.transform(({ category, items, more }) => ({
		category,
		items: [...new Set(items)],
		more: [...new Set(more)].filter((name) => !items.includes(name)),
	}));

export const skillSetSchema = z.array(group).readonly();
export type SkillSet = z.input<typeof skillSetSchema>;
