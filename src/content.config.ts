import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const collections = {
	pages: defineCollection({
		loader: glob({
			base: "./src/content/pages",
			pattern: "**/*.{md,mdx}",
			// Keep index files distinct from same-named sibling documents.
			generateId: ({ entry }) => entry,
		}),
		schema: z.object({
			title: z.string().trim().min(1),
			description: z.string().trim().min(1),
			order: z.number().optional(),
			sidebarParent: z.string().optional(),
			showTitle: z.boolean().default(true),
		}),
	}),
};
