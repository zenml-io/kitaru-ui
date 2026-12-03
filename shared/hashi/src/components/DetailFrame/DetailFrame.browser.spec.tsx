import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { DetailFrame } from "./DetailFrame";

const tabs = [
	{ value: "overview", label: "Overview" },
	{ value: "logs", label: "Logs" },
] as const;

it("server renders every tab as a named host link, then the actions and body", () => {
	const html = renderToStaticMarkup(
		<DetailFrame
			label="Run sections"
			activeTab="logs"
			tabs={tabs}
			LinkToTab={({ tab, ...props }) => <a href={`/run/${tab}`} {...props} />}
			actions={<button type="button">Rerun</button>}
			notice={<p>Couldn&apos;t refresh</p>}
		>
			<p>Run content</p>
		</DetailFrame>
	);
	expect(
		[...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g)].map(
			([, href, content]) => [href, content]
		)
	).toEqual([
		["/run/overview", "Overview"],
		["/run/logs", "Logs"],
	]);
	expect(html).toContain('aria-label="Run sections"');
	expect(html).toMatch(/Logs<\/a>.*Rerun.*Couldn.*refresh.*Run content/s);
});
