// Types for logo-contract.mjs. The helper stays plain JS because the authoring
// script runs under bare `node`, but the asset test is TypeScript and imports
// the same module, so the contract needs a declaration to cross that boundary.

export declare const DOMINANT_SIZE: 20;
export declare const CENTER: 12;
export declare const TOLERANCE: 0.1;
export declare const CANVAS: 24;

/** Rendered ink of an SVG string. */
export type LogoInk = {
	dominant: number;
	cx: number;
	cy: number;
	x: number;
	y: number;
	width: number;
	height: number;
};

/**
 * Measurements are all-null when the SVG renders empty, so `dominant === null`
 * narrows `cx` and `cy` too.
 */
export type ContractResult =
	| ({ ok: boolean } & LogoInk)
	| { ok: false; dominant: null; cx: null; cy: null };

export declare function measureInk(
	svgString: string,
	userWidth?: number
): LogoInk | null;
export declare function checkContract(svgString: string): ContractResult;
