import type { CollectionEntry } from "astro:content";

export interface NavItem {
	title: string;
	href: string;
	children: NavItem[];
}

type Page = CollectionEntry<"pages">;

function comparePages(a: Page, b: Page) {
	const first = a.data.order ?? Infinity;
	const second = b.data.order ?? Infinity;
	if (first !== second) return first - second;
	return a.data.title.localeCompare(b.data.title, "en", { numeric: true });
}

function routeFor(page: Page) {
	const segments = page.id.replace(/\.mdx?$/, "").split("/");
	const isIndex = segments.at(-1) === "index";
	if (isIndex) segments.pop();
	const slug = segments.join("/");
	const href = slug ? `/${segments.map(encodeURIComponent).join("/")}/` : "/";
	const item: NavItem = { title: page.data.title, href, children: [] };
	return { page, slug, item, isIndex, parent: segments.slice(0, -1).join("/") };
}

export function buildNavigation(pages: Page[]) {
	const routes = pages.toSorted(comparePages).map(routeFor);
	const bySlug = new Map<string, ReturnType<typeof routeFor>>();
	for (const route of routes) {
		const existing = bySlug.get(route.slug);
		if (existing)
			throw new Error(
				`${existing.page.id} and ${route.page.id} both resolve to ${route.item.href}`,
			);
		bySlug.set(route.slug, route);
	}

	const home = bySlug.get("");
	if (!home) throw new Error("Missing homepage at src/content/pages/index.md");
	for (const { slug, parent, item, page } of routes) {
		if (!slug) continue;
		const sidebarParent = page.data.sidebarParent ?? parent;
		const folder = bySlug.get(sidebarParent);
		if (!folder?.isIndex)
			throw new Error(
				`Missing index.md or index.mdx in ${sidebarParent}/ for ${item.href}`,
			);
		folder.item.children.push(item);
	}

	// Main is a standalone link above the top-level sections.
	const { children, ...main } = home.item;
	return { routes, navigation: [{ ...main, children: [] }, ...children] };
}
