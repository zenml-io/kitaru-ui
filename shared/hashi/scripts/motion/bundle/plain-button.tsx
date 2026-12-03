// Bundle fixture: an app that renders one plain Hashi Button and nothing else
import { createRoot } from "react-dom/client";

import { Button } from "@zenml/hashi/primitives/button";

createRoot(document.getElementById("root")!).render(
	<Button>Save changes</Button>
);
