import { useState } from "react";
import {
	Property,
	PropertyList,
	type PropertyPlainValue,
} from "@zenml/hashi/components/PropertyList";
import { ArrowUpRight } from "lucide-react";
import { FilterInput } from "@zenml/hashi/components/FilterInput";

export function isSafeUrl(value: unknown): value is string {
	if (typeof value !== "string") return false;
	try {
		const url = new URL(value);
		return url.protocol === "https:" || url.protocol === "http:";
	} catch {
		return false;
	}
}

function MetadataValue({ value }: { value: unknown }) {
	if (isSafeUrl(value))
		return (
			<a
				href={value}
				target="_blank"
				rel="noreferrer"
				className="flex min-w-0 items-center gap-1 text-primary-text hover:underline"
			>
				<span className="min-w-0 truncate">{value}</span>
				<ArrowUpRight aria-hidden className="size-3 shrink-0" />
			</a>
		);
	return (
		<span className="min-w-0 font-mono break-words whitespace-pre-wrap">
			{JSON.stringify(value, null, 2)}
		</span>
	);
}

const isPrimitive = (value: unknown) =>
	["string", "number", "boolean"].includes(typeof value);

/** Text, numbers, booleans, empty values and flat lists of them; Property draws these */
const isPlain = (value: unknown): value is PropertyPlainValue =>
	!isSafeUrl(value) &&
	(value == null ||
		isPrimitive(value) ||
		(Array.isArray(value) && value.every(isPrimitive)));

export function MetadataCards({
	metadata,
}: {
	metadata: Record<string, unknown>;
}) {
	const [query, setQuery] = useState("");
	const needle = query.trim().toLowerCase();
	const primitives = Object.entries(metadata).filter(
		([, value]) =>
			value === null || typeof value !== "object" || Array.isArray(value)
	);
	const cards = [
		{ title: "Uncategorized", rows: primitives },
		...Object.entries(metadata).flatMap(([title, value]) =>
			value !== null && typeof value === "object" && !Array.isArray(value)
				? [{ title, rows: Object.entries(value) }]
				: []
		),
	]
		.map((card) => ({
			...card,
			rows: card.rows.filter(([key]) => key.toLowerCase().includes(needle)),
		}))
		.filter((card) => card.rows.length);
	return (
		<div className="flex flex-col gap-3 p-5">
			<FilterInput
				label="Filter metadata keys"
				placeholder="Filter keys"
				value={query}
				onChange={setQuery}
				className="w-70 max-w-full"
			/>
			{cards.length ? (
				<div className="flex flex-wrap items-start gap-4">
					{cards.map((card) => (
						<section
							key={card.title}
							className="flex w-110 max-w-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card"
						>
							<h3 className="flex h-10 items-center border-b border-muted bg-secondary px-4 text-body font-medium">
								{card.title}
							</h3>
							<PropertyList
								variant="inline"
								className="flex flex-col gap-2 px-4 py-2"
							>
								{card.rows.map(([key, value]) => (
									<Property
										key={key}
										label={key}
										labelMono
										value={
											isPlain(value) ? value : <MetadataValue value={value} />
										}
										mono
										wrap
										copy={typeof value === "string" && !isSafeUrl(value)}
									/>
								))}
							</PropertyList>
						</section>
					))}
				</div>
			) : (
				<div className="py-16 text-center text-body text-muted-foreground-text">
					<p>{needle ? "No metadata matches" : "No metadata found"}</p>
				</div>
			)}
		</div>
	);
}
