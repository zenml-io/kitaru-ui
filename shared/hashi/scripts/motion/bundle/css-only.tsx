// Bundle fixture: an app that animates through the CSS twins only, with Hashi's stylesheet and no motion runtime
import "@zenml/hashi/globals.css";

import { createRoot } from "react-dom/client";

createRoot(document.getElementById("root")!).render(
	<div className="size-3 rounded-full bg-primary transition-transform duration-(--motion-glide) ease-glide hover:translate-x-4" />
);
