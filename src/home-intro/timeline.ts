// When everything in the intro happens, in seconds. Change the timing here.
//
// The idea is "noise to setpoint". The intro starts as noise, and each part homes in on its
// target the way a robot's mechanism does, with a small overshoot and a settle.
export const TIME = {
	typeStart: 0.2,
	enter: 1.38,
	/** The cursor pulls the command in and moves to the center. */
	reelIn: 0.36,
	/** Lines of code print outward from the cursor. */
	print: 1.74,
	/** The straight lines curl into rings, and the rings start to turn. */
	curl: 2.35,
	curlLength: 0.85,
	/** Late enough that the lines have closed into rings, so they don't cross. */
	spin: 2.95,
	spinUp: 0.6,
	/** The rings stop at their targets, from the inside out. */
	lockFirst: 3.5,
	lockLast: 4.5,
	/** The electrons leave the nucleus. */
	electrons: 3.65,
	/** Characters turn into solid ink. */
	ink: 5.35,
	inkLength: 0.45,
	/** The gear turns one tooth. */
	tick: 5.78,
	words: 5.9,
	/** The logo moves to its place on the page. */
	glide: 6.7,
	glideLength: 0.75,
	/** The page comes up around it, once the logo is clear of the words. */
	reveal: 7.0,
	revealLength: 0.65,
	end: 7.65,
};

export const COMMAND = './gradlew deploy';

/** When each character of the command is typed: quick, uneven, with a short stop before "deploy". */
export const keyTimes = (() => {
	const gaps = [0, 52, 88, 61, 44, 58, 71, 49, 55, 150, 84, 57, 46, 66, 51, 60];
	let at = TIME.typeStart;
	return gaps.map((gap) => (at += gap / 1000));
})();

/** The spring every mechanism here uses: how far it is from its target `x` seconds after the loop closes. */
export function spring(x: number, error: number, speed: number, stiffness: number, damping = 0.58): number {
	if (x <= 0) return error;
	const wave = stiffness * Math.sqrt(1 - damping * damping);
	return Math.exp(-damping * stiffness * x) * (error * Math.cos(wave * x) + ((speed + damping * stiffness * error) / wave) * Math.sin(wave * x));
}

/** How far something has turned at 1 turn-unit per second, if it takes `length` seconds to get up to speed. */
export function runUp(t: number, start: number, length: number): number {
	const u = (t - start) / length;
	if (u <= 0) return 0;
	return u >= 1 ? length * 0.5 + (t - start - length) : length * (u ** 3 - u ** 4 / 2);
}

export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const smooth = (x: number) => {
	const u = clamp(x);
	return u * u * u * (u * (u * 6 - 15) + 10);
};
export const mix = (a: number, b: number, amount: number) => a + (b - a) * amount;
