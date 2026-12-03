// The parts of the motion manifest that Foundations/Motion's ReplayCatalog reads
type Recipe = { story: string };

export type MotionEntry = {
	about?: string;
	hashi?: Recipe;
	source?: { state: string };
};

export declare const traces: Record<string, MotionEntry>;
export declare const frameFixtures: Record<string, MotionEntry>;
export declare const highNoise: Set<string>;
