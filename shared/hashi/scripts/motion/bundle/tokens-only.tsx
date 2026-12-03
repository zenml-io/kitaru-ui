// Bundle fixture: an app that reads motion values from @zenml/hashi/lib/motion and applies them as inline CSS
import { createRoot } from "react-dom/client";

import { cubicBezier, dur, ease, spring } from "@zenml/hashi/lib/motion";

createRoot(document.getElementById("root")!).render(
	<div
		data-stiffness={spring.settle.stiffness}
		style={{
			transitionProperty: "transform",
			transitionDuration: `${dur.glide}s`,
			transitionTimingFunction: cubicBezier(ease.glide),
		}}
	/>
);
