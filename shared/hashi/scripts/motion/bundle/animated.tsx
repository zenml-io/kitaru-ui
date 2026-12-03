// Bundle fixture: a plain Button with a lazily loaded animated sample beside it. The entry chunk must stay free of the
// motion runtime; only the lazy chunk carries it
import * as React from "react";
import { createRoot } from "react-dom/client";

import { Button } from "@zenml/hashi/primitives/button";

const AnimatedSample = React.lazy(() => import("./animated-sample"));

createRoot(document.getElementById("root")!).render(
	<div>
		<Button>Save changes</Button>
		<React.Suspense fallback={null}>
			<AnimatedSample />
		</React.Suspense>
	</div>
);
