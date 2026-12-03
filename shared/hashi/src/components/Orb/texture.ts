// Shared noise for the live orb's grain-gradient look (dir-01's shader adds simplex noise and film grain).
// Drawn once per page into tiny data URIs and seeded, so every load and every pixel diff is the same.

function random(seed: number) {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function draw(
	size: number,
	seed: number,
	pixel: (value: number) => [number, number, number, number]
): string {
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const context = canvas.getContext("2d");
	if (!context) return "none";
	const image = context.createImageData(size, size);
	const next = random(seed);
	for (let index = 0; index < size * size; index++)
		image.data.set(pixel(next()), index * 4);
	context.putImageData(image, 0, 0);
	return `url(${canvas.toDataURL()})`;
}

let cached: { pale: string; deep: string; grain: string } | null = null;

/**
 * `pale` and `deep` are 5px alpha fields; stretched over the orb, bilinear smoothing turns them into soft
 * patches. `grain` is per-pixel white or black at random strength, so it lightens and darkens around zero.
 */
export function textures() {
	if (!cached) {
		const blob = (value: number): [number, number, number, number] => [
			0,
			0,
			0,
			Math.round(value ** 1.6 * 255),
		];
		cached = {
			pale: draw(5, 7, blob),
			deep: draw(5, 19, blob),
			grain: draw(48, 3, (value) => {
				const signed = value * 2 - 1;
				const tone = signed > 0 ? 255 : 0;
				return [tone, tone, tone, Math.round(Math.abs(signed) * 255)];
			}),
		};
	}
	return cached;
}
