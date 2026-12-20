import type { SkillSet } from "@/lib/skills";

export const defaultSkills = [
	{
		category: "Languages",
		items: ["TypeScript", "JavaScript", "Python"],
		more: ["C#"],
	},
	{
		category: "Frontend",
		items: ["React", "Tailwind CSS", "Astro", "TanStack", "shadcn/ui"],
	},
	{
		category: "Backend",
		items: ["Bun", "Express", "FastAPI", "tRPC"],
		more: ["Node.js", "OpenAPI", "Zod"],
	},
	{
		category: "Databases",
		items: ["PostgreSQL", "SQL", "Drizzle"],
		more: ["MongoDB", "SQLite"],
	},
	{
		category: "Infra",
		items: ["Railway", "Docker"],
		more: ["Vercel", "AWS S3"],
	},
	{
		category: "Workflow",
		expandedOnly: true,
		items: ["Neovim", "T3 Code", "GitHub", "Linear"],
		more: ["Codex", "Claude Code"],
	},
	{
		category: "Learning",
		expandedOnly: true,
		items: ["C++", "OCaml", "Swift"],
	},
] as const satisfies SkillSet;

// About shows every category but still lets readers expand individual skills.
export const aboutSkills = defaultSkills.map((group) => ({
	...group,
	expandedOnly: false,
})) satisfies SkillSet;

export const rootSkills = [
	{
		category: "Languages",
		items: ["TypeScript", "Python", "C#"],
	},
	{
		category: "Frontend",
		items: ["React", "Tailwind CSS", "Astro", "TanStack", "shadcn/ui"],
	},
	{
		category: "Backend",
		items: ["Bun", "Express", "FastAPI", "tRPC", "OpenAPI"],
	},
	{
		category: "Databases",
		items: ["PostgreSQL", "SQL", "Drizzle"],
	},
	{
		category: "Infra",
		items: ["Railway", "Docker"],
	},
] as const satisfies SkillSet;
