import { describe, expect, it } from "vitest";

import { parseDiff } from "./DiffView";

describe("parseDiff", () => {
	it("numbers rows from the hunk head, removed lines by the old file", () => {
		const rows = parseDiff(
			"--- a/x.py\n+++ b/x.py\n@@ -10,3 +10,3 @@\n a\n-b\n+c\n d\n"
		);
		expect(rows.map((row) => [row.kind, row.number, row.text])).toEqual([
			["hunk", null, "@@ -10,3 +10,3 @@"],
			["context", 10, "a"],
			["del", 11, "b"],
			["add", 11, "c"],
			["context", 12, "d"],
		]);
	});

	it("keeps lines inside a hunk that look like file headers", () => {
		const rows = parseDiff(
			"--- a/q.sql\n+++ b/q.sql\n@@ -1,2 +1,2 @@\n--- old comment\n+++ new comment\n select 1"
		);
		expect(rows.map((row) => [row.kind, row.number, row.text])).toEqual([
			["hunk", null, "@@ -1,2 +1,2 @@"],
			["del", 1, "-- old comment"],
			["add", 1, "++ new comment"],
			["context", 2, "select 1"],
		]);
	});

	it("ends a hunk whose counts run out, so the next file's headers stay out", () => {
		const rows = parseDiff(
			"@@ -1,1 +0,0 @@\n+oops\ndiff --git a/y b/y\n--- a/y\n+++ b/y\n@@ -1 +1 @@\n-a\n+b"
		);
		expect(rows.map((row) => [row.kind, row.text])).toEqual([
			["hunk", "@@ -1,1 +0,0 @@"],
			["hunk", "@@ -1 +1 @@"],
			["del", "a"],
			["add", "b"],
		]);
	});
});
