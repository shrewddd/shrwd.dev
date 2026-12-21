import { ChevronsUpDown } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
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
	const movements = useRef<Animation[]>([]);

	function toggle() {
		const list = document.getElementById(controls);
		if (!list || matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setExpanded(!expanded);
			return;
		}

		// The rows, following article content and footer all move together.
		const targets = Array.from(list.children);
		let sibling = list.parentElement?.nextElementSibling;
		while (sibling) {
			targets.push(sibling);
			sibling = sibling.nextElementSibling;
		}
		const footer = document.querySelector("body > footer");
		if (footer) targets.push(footer);

		// Capture the current visual positions before cancelling an interrupted move.
		const tops = () => {
			const scroll = window.scrollY;
			return targets.map((el) => el.getBoundingClientRect().top + scroll);
		};
		const before = tops();
		for (const animation of movements.current) animation.cancel();
		movements.current = [];

		// Commit the final layout once, then let the compositor move each row.
		flushSync(() => setExpanded(!expanded));
		const after = tops();
		const style = getComputedStyle(list);
		const duration = style.getPropertyValue("--duration-skills-resize").trim();
		const timing = {
			duration:
				Number.parseFloat(duration) * (duration.endsWith("ms") ? 1 : 1000),
			easing: style.getPropertyValue("--ease-skills"),
		};
		targets.forEach((element, index) => {
			const delta = before[index] - after[index];
			if (!delta) return;
			movements.current.push(
				element.animate(
					[{ translate: `0 ${delta}px` }, { translate: "0 0" }],
					timing,
				),
			);
		});
	}

	return (
		<Button
			variant="link"
			className="h-10 cursor-pointer px-0 text-sm text-muted-foreground hover:text-foreground hover:no-underline no-js:hidden"
			aria-controls={controls}
			aria-expanded={expanded}
			onClick={toggle}
		>
			{expanded ? "See less" : "See more"}
			<ChevronsUpDown aria-hidden="true" />
		</Button>
	);
}
