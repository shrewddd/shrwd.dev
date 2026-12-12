import { useState } from "react";

export function GridSize() {
	const [side, setSide] = useState(32);
	return (
		<div className="my-6 grid gap-4 rounded-lg border p-5">
			<label className="grid gap-3">
				Side length
				<input
					type="range"
					min={1}
					max={128}
					value={side}
					onChange={(event) => setSide(event.target.valueAsNumber)}
				/>
			</label>
			<output>
				{side} × {side} = {side * side} cells
			</output>
		</div>
	);
}
