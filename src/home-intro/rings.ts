// Works out where every character starts, turns and stops.
//
// The code starts as straight lines. Each line curls into half of a ring, and each ring turns
// and stops at its target. Every place on a ring is then matched to the nearest place in the
// ASCII gear, so a character only has a short hop to make at the end.
import { lessonCode, pageOfCode } from './code';
import { TIME, mix, runUp } from './timeline';

/** What a character is part of once the gear has formed. */
const KIND = { margin: -1, empty: 0, outline: 1, gear: 2, atom: 3, command: 4 };
/** How much closer together letters are than lines. */
export const LETTER = 0.6;
export const FIRST_CHARACTER = 32;
// The page of code: three files side by side, each this many characters wide.
const COLUMNS = 3;
const COLUMN = 52;
/** Half the width of the page, in rows. */
export const PAGE = (COLUMNS * COLUMN * LETTER) / 2;
const PER_CHARACTER = 12;
const RINGS = 32;

export interface Rings {
	columns: number;
	rows: number;
	/** 12 numbers for each character: see the attributes in shaders.ts. */
	characters: Float32Array;
	count: number;
	/** 4 numbers for each ring: speed, when its loop closes, and how far it turns in all. */
	motion: Float32Array;
}

const code = (text: string) => {
	const at = text.charCodeAt(0) - FIRST_CHARACTER;
	return at >= 0 && at < 96 ? at : 0;
};

/** The same "random" numbers every time, so the intro never changes between visits. */
function randomNumbers(seed: number) {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
		return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
	};
}

/** @param art The ASCII gear. A colon marks the gear's purple part, which is filled with code. */
export function makeRings(art: string, command: string): Rings {
	const drawing = art.replace(/\n+$/, '').split('\n');
	const rows = drawing.length;
	const columns = Math.round(rows / LETTER);
	const random = randomNumbers(4405);
	const lines = lessonCode();
	// The gear is filled with the same code, as one run with one space between lines.
	const run = lines.flatMap((line) => [...line.slice(Math.max(0, line.findIndex(({ weight }) => weight > 0))), { text: ' ', weight: 0 }]);
	let next = 900;
	const nextCharacter = () => run[next++ % run.length];

	// The ASCII gear's places, measured in rows from its center.
	const places = [];
	for (let row = 0; row < rows; row++) {
		for (let column = 0; column < columns; column++) {
			const x = ((column + 0.5) / columns - 0.5) * rows;
			const y = row + 0.5 - (781 / 1566) * rows;
			const radius = Math.hypot(x, y);
			const drawn = drawing[row][column] ?? ' ';
			// The nucleus is a light, not characters.
			if (radius < rows * 0.03 || radius > rows / 2 + 0.6) continue;
			let kind = KIND.empty;
			let text = ' ';
			let weight = 0;
			if (drawn === ':') {
				kind = KIND.gear;
				({ text, weight } = nextCharacter());
			} else if (drawn !== ' ') {
				kind = radius < rows * 0.22 ? KIND.atom : KIND.outline;
				text = drawn;
				weight = 1;
			}
			places.push({ x, y, radius, kind, text, weight });
		}
	}
	places.sort((a, b) => a.radius - b.radius);

	const out: number[] = [];
	const motion = new Float32Array(RINGS * 4);
	const last = Math.ceil(rows / 2);
	let direction = 1;
	let band = 2;
	let taken = 0;
	const width = COLUMN * COLUMNS;
	const page = pageOfCode(lines, last * 2 + 2, COLUMNS, COLUMN);
	for (let ring = 0; ring <= last; ring++) {
		const radius = ring + 0.5;
		const half = Math.floor((Math.PI * radius) / LETTER);

		// Rings turn in bands of two to four, and bands take turns in each direction.
		if (band-- === 0) {
			direction = -direction;
			band = 1 + Math.floor(random() * 3);
		}
		const speed = direction * Math.min(2.4, 14 / radius) * mix(0.8, 1.2, random());
		const lock = mix(TIME.lockFirst, TIME.lockLast, Math.max(0, ring - 1) / (last - 1)) + mix(-0.06, 0.06, random());
		const turned = speed * (runUp(lock, TIME.spin, TIME.spinUp) + 0.26);
		motion.set([speed, lock, turned, 0], ring * 4);

		const slots = [];
		for (const side of [1, -1]) {
			const row = page[last + (side > 0 ? -ring : ring + 1)];
			for (let i = 0; i < width; i++) {
				const character = row[i];
				const angle = ((i - (width - 1) / 2) * LETTER) / radius;
				if (ring === 0 || Math.abs(i - (width - 1) / 2) > half / 2) {
					if (character.weight > 0) out.push(ring, angle, side, KIND.margin, 0, 0, random(), 0, code(character.text), 0, character.weight, 0);
					continue;
				}
				const end = (side > 0 ? angle : Math.PI - angle) + turned;
				slots.push({ side, angle, end: ((end % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), ...character });
			}
		}
		const targets = places
			.slice(taken, taken + slots.length)
			.map((place) => ({ ...place, end: (Math.atan2(place.x, -place.y) + 2 * Math.PI) % (2 * Math.PI) }))
			.sort((a, b) => a.end - b.end);
		taken += slots.length;
		slots.sort((a, b) => a.end - b.end);
		slots.forEach((slot, i) => {
			const target = targets[i] ?? { x: 0, y: 0, kind: KIND.empty, text: ' ', weight: 0 };
			out.push(ring, slot.angle, slot.side, target.kind);
			out.push(target.x, target.y, random(), 0);
			out.push(code(slot.text), code(target.text), slot.weight, target.weight);
		});
	}

	// The command: its place in the line, and when it is typed (filled in by the shader).
	[...`> ${command}`].forEach((text, i) => {
		out.push(0, i, 0, KIND.command, 0, 0, random(), 0, code(text), code(text), 1, 1);
	});

	return { columns, rows, characters: new Float32Array(out), count: out.length / PER_CHARACTER, motion };
}
