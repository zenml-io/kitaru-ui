export type Palette = "sage" | "orange" | "kaizen";
export type PaletteTheme = "light" | "dark";

type PaletteHalf = {
	colors: [string, string, string, string];
	background: string;
};

export const BACKDROP_PALETTES: Record<
	Palette,
	Record<PaletteTheme, PaletteHalf>
> = {
	sage: {
		// ZenML green: the --zen-green-* tokens from styles/zenml-palettes.css
		// (token named on each value), so the backdrop reads as green rather
		// than warm grey. Same tokens as SIGNUP_SHOWCASE.zenml.light.
		light: {
			colors: [
				"#F6F9F1", // --zen-green-porcelain
				"#EBF0D8", // --zen-green-beige
				"#BECAA6", // --zen-green-dry-sage
				"#F6F9F1", // --zen-green-porcelain
			],
			background: "#F6F9F1", // --zen-green-porcelain
		},
		dark: {
			colors: ["#243029", "#1F2A22", "#3A5443", "#243029"],
			background: "#1F2A22",
		},
	},
	orange: {
		light: {
			colors: ["#FCE9D6", "#FAF8F4", "#F1C9A0", "#FCE9D6"],
			background: "#FAF8F4",
		},
		dark: {
			colors: ["#3A352F", "#34302B", "#7A4F30", "#3A352F"],
			background: "#34302B",
		},
	},
	kaizen: {
		// The Kaizen warm stone and sage: the sidebar exploration's canvas,
		// hover and avatar-tint grounds in light; its dark canvas and surface
		// grounds, with the brand sage mixed into one of them, in dark.
		light: {
			colors: [
				"#F6F3EE", // canvas
				"#DFE4D5", // avatar tint
				"#C3CBB1", // brand sage mixed into the canvas
				"#EEE8DC", // user bubble
			],
			background: "#F6F3EE", // canvas
		},
		dark: {
			colors: ["#1C1A17", "#24211D", "#2F3A27", "#1C1A17"],
			background: "#1C1A17", // dark canvas
		},
	},
};

export type SignupShowcaseTheme = {
	shaderColors: [string, string, string, string];
	panel: string;
	blobA: string;
	blobB: string;
	speed: number;
	scale: number;
	rotation: number;
	noise: number;
	blend: boolean;
};

export type SignupBrand = "kitaru" | "zenml";

/**
 * Signup showcase configuration, keyed by brand then theme. Unlike
 * BACKDROP_PALETTES, this layers two radial-gradient blobs beneath a dots
 * shader and uses theme-specific shader geometry.
 *
 * ZenML values are the --zen-green-* tokens from styles/zenml-palettes.css,
 * converted from oklch to hex (token named on each value). The blob alphas
 * (E6 / CC) and the shader geometry match the Kitaru half of the same theme.
 */
export const SIGNUP_SHOWCASE: Record<
	SignupBrand,
	Record<PaletteTheme, SignupShowcaseTheme>
> = {
	kitaru: {
		light: {
			shaderColors: ["#F0CDB4", "#F3D8BA", "#F3D7B9", "#F4DABD"],
			panel: "#FAF8F4",
			blobA: "#FCE9D6E6",
			blobB: "#F1C9A0CC",
			speed: 1.65,
			scale: 1.25,
			rotation: 30,
			noise: 0.55,
			blend: false,
		},
		dark: {
			shaderColors: ["#071512", "#E28C46", "#995000", "#071512"],
			panel: "#34302B",
			blobA: "#3A352FE6",
			blobB: "#7A4F30CC",
			speed: 2,
			scale: 1.75,
			rotation: -24,
			noise: 1,
			blend: true,
		},
	},
	zenml: {
		light: {
			shaderColors: [
				"#F6F9F1", // --zen-green-porcelain
				"#EBF0D8", // --zen-green-beige
				"#E3E8CD", // --zen-green-beige-2
				"#BECAA6", // --zen-green-dry-sage
			],
			panel: "#F6F9F1", // --zen-green-porcelain
			blobA: "#EBF0D8E6", // --zen-green-beige
			blobB: "#BECAA6CC", // --zen-green-dry-sage
			speed: 1.65,
			scale: 1.25,
			rotation: 30,
			noise: 0.55,
			blend: false,
		},
		dark: {
			shaderColors: [
				"#151E19", // --zen-green-carbon
				"#3C4C38", // --zen-green-granite
				"#7A9268", // --zen-green-palm-leaf
				"#151E19", // --zen-green-carbon
			],
			panel: "#151E19", // --zen-green-carbon
			blobA: "#3C4C38E6", // --zen-green-granite
			blobB: "#63775ECC", // --zen-green-dusty-olive
			speed: 2,
			scale: 1.75,
			rotation: -24,
			noise: 1,
			blend: true,
		},
	},
};
