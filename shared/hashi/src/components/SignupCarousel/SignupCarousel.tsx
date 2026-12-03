"use client";
// Auto-advancing copy carousel for the signup showcase pane. Slides are
// passed in (see `lib/signup-copy` for the per-brand sets); the timer pauses
// on hover and focus, and `autoAdvance={false}` freezes it for reduced motion.
import { useEffect, useRef, useState } from "react";
import type { SignupSlide } from "../../lib/signup-copy";
import { cn } from "../../lib/utils";

function TimerFill({ durationMs }: { durationMs: number }) {
	const [running, setRunning] = useState(false);

	useEffect(() => {
		let secondFrame = 0;
		const firstFrame = requestAnimationFrame(() => {
			secondFrame = requestAnimationFrame(() => setRunning(true));
		});
		return () => {
			cancelAnimationFrame(firstFrame);
			cancelAnimationFrame(secondFrame);
		};
	}, []);

	return (
		<span
			className="absolute inset-0 origin-left bg-primary"
			style={{
				transform: running ? "scaleX(1)" : "scaleX(0)",
				transition: running ? `transform ${durationMs}ms linear` : "none",
			}}
		/>
	);
}

export function SignupCarousel({
	slides,
	autoAdvance,
	intervalMs = 5000,
}: {
	slides: SignupSlide[];
	autoAdvance: boolean;
	intervalMs?: number;
}) {
	const [active, setActive] = useState(0);
	const [paused, setPaused] = useState(false);
	const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

	useEffect(() => {
		if (!autoAdvance || paused) return;
		timerRef.current = setInterval(() => {
			setActive((previous) => (previous + 1) % slides.length);
		}, intervalMs);
		return () => {
			if (timerRef.current) clearInterval(timerRef.current);
		};
	}, [active, autoAdvance, intervalMs, paused, slides.length]);

	return (
		<div
			className="flex flex-col items-center gap-6"
			onPointerEnter={() => setPaused(true)}
			onPointerLeave={() => setPaused(false)}
			onFocus={() => setPaused(true)}
			onBlur={() => setPaused(false)}
		>
			<div className="grid">
				{slides.map((slide, index) => {
					const activeSlide = index === active;
					const Icon = slide.icon;
					return (
						<div
							key={slide.title}
							className={cn(
								"col-start-1 row-start-1 flex flex-col items-center gap-4 transition-opacity duration-500 ease-out motion-reduce:transition-none",
								activeSlide ? "opacity-100" : "pointer-events-none opacity-0"
							)}
							aria-hidden={!activeSlide}
						>
							<div className="flex size-14 items-center justify-center rounded-lg border border-border bg-card/70">
								<Icon className="size-6 text-primary-text" />
							</div>
							<h2 className="text-2xl font-semibold tracking-tight text-balance">
								{slide.title}
							</h2>
							<p className="max-w-[400px] text-center text-sm leading-[22px] text-pretty text-muted-foreground">
								{slide.body}
							</p>
						</div>
					);
				})}
			</div>

			<div className="flex items-center gap-2">
				{slides.map((slide, index) => {
					const activeDot = index === active;
					const showTimer = activeDot && autoAdvance && !paused;
					return (
						<button
							key={slide.title}
							type="button"
							aria-label={`Show slide ${index + 1}`}
							aria-current={activeDot}
							onClick={() => setActive(index)}
							className={cn(
								"relative h-2 cursor-pointer transition-[width] duration-200 ease-out after:absolute after:-inset-2 after:content-[''] motion-reduce:transition-none",
								activeDot ? "w-5" : "w-2"
							)}
						>
							<span
								className={cn(
									"absolute inset-0 overflow-hidden rounded-full transition-[background-color] duration-200 ease-out motion-reduce:transition-none",
									activeDot && !showTimer ? "bg-primary" : "bg-primary/30"
								)}
							>
								{showTimer && <TimerFill durationMs={intervalMs} />}
							</span>
						</button>
					);
				})}
			</div>
		</div>
	);
}
