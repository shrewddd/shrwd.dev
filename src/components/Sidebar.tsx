import { ChevronRight, PanelLeft } from "lucide-react";
import { type KeyboardEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import type { NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";

interface SidebarProps {
	items: NavItem[];
	currentPath: string;
}

function activeBranches(items: NavItem[], path: string): string[] | undefined {
	for (const item of items) {
		if (item.href === path) return item.children.length ? [item.href] : [];
		const nested = activeBranches(item.children, path);
		if (nested) return [item.href, ...nested];
	}
}

export function Sidebar({ items, currentPath }: SidebarProps) {
	const [open, setOpen] = useState(false);
	const [expanded, setExpanded] = useState(
		() => new Set(activeBranches(items, currentPath)),
	);

	useEffect(() => {
		setOpen(false);
		setExpanded(
			(previous) =>
				new Set([...previous, ...(activeBranches(items, currentPath) ?? [])]),
		);
	}, [items, currentPath]);

	function setBranch(href: string, expand: boolean) {
		setExpanded((previous) => {
			const next = new Set(previous);
			if (expand) next.add(href);
			else next.delete(href);
			return next;
		});
	}

	function renderItem({ href, title, children }: NavItem) {
		const branch = children.length > 0;
		const active = currentPath === href;
		const visible = expanded.has(href);
		return (
			<li key={href}>
				<div
					className={cn(
						"flex items-center rounded-md hover:bg-sidebar-accent/50 focus-within:text-foreground",
						active && "bg-sidebar-accent text-foreground",
					)}
				>
					{branch && (
						<Button
							variant="ghost"
							size="icon-xs"
							className="size-9 workspace:size-6 text-muted-foreground aria-expanded:bg-transparent no-js:hidden"
							aria-label={`${visible ? "Collapse" : "Expand"} ${title}`}
							aria-expanded={visible}
							onClick={() => setBranch(href, !visible)}
						>
							<ChevronRight
								className={cn(
									"motion-safe:transition-transform",
									visible && "rotate-90",
								)}
							/>
						</Button>
					)}
					<a
						href={href}
						title={title}
						aria-current={active ? "page" : undefined}
						className={cn(
							"min-w-0 flex-1 truncate rounded-sm py-2.5 pr-2 hover:text-foreground focus-visible:-outline-offset-2 focus-visible:outline-2 workspace:py-1",
							!branch && "pl-9 workspace:pl-6",
							"no-js:pl-3",
						)}
						onClick={(event) => {
							if (
								event.metaKey ||
								event.ctrlKey ||
								event.shiftKey ||
								event.altKey
							)
								return;
							if (branch) setBranch(href, true);
							setOpen(false);
						}}
					>
						{title}
					</a>
				</div>
				{branch && (
					<ul
						className={cn(
							"ml-4 border-l border-sidebar-border pl-1 workspace:ml-3",
							!visible && "hidden no-js:block",
						)}
					>
						{children.map(renderItem)}
					</ul>
				)}
			</li>
		);
	}

	const tree = (
		<nav
			aria-label="Pages"
			className="text-sm text-muted-foreground"
			onKeyDown={navigateTree}
		>
			<ul>{items.map(renderItem)}</ul>
		</nav>
	);

	return (
		<>
			<aside className="page-tree">{tree}</aside>
			<Sheet open={open} onOpenChange={setOpen}>
				<SheetTrigger
					render={<Button variant="ghost" size="icon-lg" />}
					aria-label="Open navigation"
					className="mb-5 workspace:hidden no-js:hidden"
				>
					<PanelLeft />
				</SheetTrigger>
				<SheetContent
					side="left"
					className="max-w-xs overflow-y-auto bg-background p-4 motion-reduce:transition-none data-[side=left]:w-9/10"
				>
					<SheetTitle className="px-2">Pages</SheetTitle>
					{tree}
				</SheetContent>
			</Sheet>
		</>
	);
}

function navigateTree(event: KeyboardEvent<HTMLElement>) {
	if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
	const row = (event.target as HTMLElement).closest("li");
	if (!row) return;
	const toggle = row.querySelector("button");
	const expanded = toggle?.getAttribute("aria-expanded") === "true";
	const link = row.querySelector("a");
	function focusAdjacent(direction: number) {
		const links = [...event.currentTarget.querySelectorAll("a")].filter(
			(anchor) => anchor.checkVisibility(),
		);
		if (link) links[links.indexOf(link) + direction]?.focus();
	}
	switch (event.key) {
		case "j":
		case "ArrowDown":
			focusAdjacent(1);
			break;
		case "k":
		case "ArrowUp":
			focusAdjacent(-1);
			break;
		case "l":
		case "ArrowRight":
			if (expanded) focusAdjacent(1);
			else toggle?.click();
			break;
		case "h":
		case "ArrowLeft":
			if (expanded) toggle?.click();
			else row.parentElement?.closest("li")?.querySelector("a")?.focus();
			break;
		case "Escape":
			if (row.closest("aside")) document.getElementById("content")?.focus();
			return;
		default:
			return;
	}
	event.preventDefault();
}
