import { useState } from "react";
import {
	Property,
	PropertyList,
	type PropertyPlainValue,
} from "@zenml/hashi/components/PropertyList";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { FilterInput } from "@zenml/hashi/components/FilterInput";
import { CopyButton } from "@zenml/hashi/components/CopyButton";
import { cn } from "@zenml/hashi/lib/utils";

export function isSafeUrl(value: unknown): value is string {
	if (typeof value !== "string") return false;
	try {
		const url = new URL(value);
		return url.protocol === "https:" || url.protocol === "http:";
	} catch {
		return false;
	}
}

function MetadataValue({ name, value }: { name: string; value: unknown }) {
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
		<div className="relative min-w-0 rounded-md border border-border bg-secondary">
			<div className="max-h-80 overflow-auto py-2.5 pr-10 pl-3">
				<div className="w-max min-w-full font-mono text-xs leading-5 font-medium whitespace-pre text-foreground">
					<JsonNode path={name} value={value} level={0} last />
				</div>
			</div>
			<CopyButton
				text={JSON.stringify(value, null, 2)}
				label="Copy JSON"
				copiedLabel="Copied"
				size="icon-xs"
				className="absolute top-2 right-2"
			/>
		</div>
	);
}

const punctuation = "text-(--code-muted)";

function JsonLeaf({ value }: { value: unknown }) {
	return (
		<span
			className={
				typeof value === "string"
					? "text-(--code-string)"
					: "text-(--code-constant)"
			}
		>
			{JSON.stringify(value) ?? String(value)}
		</span>
	);
}

const plural = (count: number, noun: string) =>
	`${count} ${noun}${count === 1 ? "" : "s"}`;

/** One value of a JSON tree; objects and lists open to their children, the first two levels and small ones open at first */
function JsonNode({
	path,
	name,
	value,
	level,
	last,
}: {
	path: string;
	name?: string;
	value: unknown;
	level: number;
	last: boolean;
}) {
	const list = Array.isArray(value);
	const entries: [string, unknown][] =
		value !== null && typeof value === "object" ? Object.entries(value) : [];
	const [open, setOpen] = useState(level < 2 && entries.length <= 20);
	const label = name !== undefined && (
		<>
			<span className="text-(--code-type)">{JSON.stringify(name)}</span>
			<span className={punctuation}>: </span>
		</>
	);
	const comma = !last && <span className={punctuation}>,</span>;
	if (!entries.length)
		return (
			<div className="pl-4">
				{label}
				{value !== null && typeof value === "object" ? (
					<span className={punctuation}>{list ? "[]" : "{}"}</span>
				) : (
					<JsonLeaf value={value} />
				)}
				{comma}
			</div>
		);
	const [opening, closing] = list ? ["[", "]"] : ["{", "}"];
	return (
		<div className="pl-4">
			<div className="-ml-4 flex h-5 items-center">
				<button
					type="button"
					aria-label={path}
					aria-expanded={open}
					onClick={() => setOpen(!open)}
					className="group/json flex cursor-pointer items-center rounded-sm outline-ring focus-visible:outline-2"
				>
					<ChevronRight
						aria-hidden
						className={cn(
							"size-4 shrink-0 p-0.5 text-muted-foreground transition-transform group-hover/json:text-foreground",
							open && "rotate-90"
						)}
					/>
					{label}
					{open ? (
						<span className={punctuation}>{opening}</span>
					) : (
						<span className="rounded-sm bg-muted px-1 text-(--code-muted) group-hover/json:text-foreground">
							{opening}
							{plural(entries.length, list ? "item" : "key")}
							{closing}
						</span>
					)}
				</button>
				{!open && comma}
			</div>
			{open && (
				<>
					{entries.map(([key, child], index) => (
						<JsonNode
							key={key}
							path={list ? `${path}[${key}]` : `${path}.${key}`}
							name={list ? undefined : key}
							value={child}
							level={level + 1}
							last={index === entries.length - 1}
						/>
					))}
					<div className={punctuation}>
						{closing}
						{comma}
					</div>
				</>
			)}
		</div>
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

/** Objects and lists holding them; these get the card's full width as JSON */
const isStructured = (value: unknown) =>
	value !== null && typeof value === "object" && !isPlain(value);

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
							className={cn(
								"flex max-w-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card",
								card.rows.some(([, value]) => isStructured(value))
									? "w-130"
									: "w-110"
							)}
						>
							<h3 className="flex h-10 items-center border-b border-muted bg-secondary px-4 text-body font-medium">
								{card.title}
							</h3>
							<PropertyList
								variant="inline"
								className="flex flex-col gap-2 px-4 py-2"
							>
								{card.rows.map(([key, value]) =>
									isStructured(value) ? (
										<Property
											key={key}
											variant="stacked"
											label={key}
											labelMono
											value={<MetadataValue name={key} value={value} />}
											className="py-1"
											valueClassName="block"
										/>
									) : (
										<Property
											key={key}
											label={key}
											labelMono
											value={
												isPlain(value) ? (
													value
												) : (
													<MetadataValue name={key} value={value} />
												)
											}
											mono
											wrap
											copy={typeof value === "string" && !isSafeUrl(value)}
										/>
									)
								)}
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
