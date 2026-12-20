import { ChevronsUpDown } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface SkillsToggleProps {
	controls: string;
	initiallyExpanded: boolean;
}

export function SkillsToggle({
	controls,
	initiallyExpanded,
}: SkillsToggleProps) {
	const [expanded, setExpanded] = useState(initiallyExpanded);

	useEffect(() => {
		const list = document.getElementById(controls);
		if (!list) return;

		// Measure the natural height inside each animated wrapper, including row spacing.
		const rows = list.querySelectorAll<HTMLElement>("dl");
		const observer = new ResizeObserver((entries) => {
			for (const { target, borderBoxSize } of entries) {
				target.parentElement?.style.setProperty(
					"--row-height",
					`${borderBoxSize[0].blockSize}px`,
				);
			}
		});
		for (const row of rows) {
			if (!row.offsetHeight)
				row.parentElement?.style.setProperty("--row-height", "0px");
			observer.observe(row, { box: "border-box" });
		}
		return () => {
			observer.disconnect();
			for (const row of rows)
				row.parentElement?.style.removeProperty("--row-height");
		};
	}, [controls]);

	return (
		<Button
			variant="link"
			className="h-10 cursor-pointer px-0 text-sm text-muted-foreground hover:text-foreground hover:no-underline no-js:hidden"
			aria-controls={controls}
			aria-expanded={expanded}
			onClick={() => setExpanded(!expanded)}
		>
			{expanded ? "See less" : "See more"}
			<ChevronsUpDown aria-hidden="true" />
		</Button>
	);
}
