// The Java in the intro: the four files a student makes in Lesson 3, read from the same
// snippet file the lesson uses. Change the lesson and the intro changes with it.
import snippets from '../assets/make-a-new-subsystem/subsystem.code-snippets?raw';

export interface Character {
	text: string;
	/** How brightly it is drawn, from 0 to 1. Comments are dim and keywords are bright. */
	weight: number;
}

const NAME = 'Conveyor';
const PARTS: [RegExp, number][] = [
	[/^(\/\*\*.*|\/\/.*)/, 0.42],
	[/^"[^"]*"/, 0.7],
	[/^@\w+/, 0.8],
	[/^(package|import|static|public|private|final|class|interface|implements|extends|default|void|double|int|return|new|this|if)\b/, 1],
	[/^\w+/, 0.72],
	[/^./, 0.55],
];

/** Fills in the subsystem's name the way VS Code does. */
const fillIn = (line: string) =>
	line
		.replace(/\$\{TM_FILENAME_BASE\/[^/]*\/\$\{1:\/downcase\}\/\}/g, NAME.toLowerCase())
		.replace(/\$\{TM_FILENAME_BASE\/[^/]*\/\/\}/g, NAME);

function readLine(line: string): Character[] {
	const characters: Character[] = [];
	for (let rest = line; rest; ) {
		const [part, weight] = PARTS.map(([pattern, weight]) => [rest.match(pattern)?.[0], weight] as const).find(([match]) => match)!;
		for (const text of part!) characters.push({ text, weight: text === ' ' ? 0 : weight });
		rest = rest.slice(part!.length);
	}
	return characters;
}

/** The lesson's code, one list of characters for each line. */
export function lessonCode(): Character[][] {
	const files = Object.values(JSON.parse(snippets)) as { body: string[] }[];
	return files.flatMap((file) => file.body).map((line) => readLine(fillIn(line)));
}

/** Lays the code out in columns, the way an editor shows files side by side. */
export function pageOfCode(lines: Character[][], rows: number, columns: number, width: number): Character[][] {
	const inner = width - 3;
	// Wrap a long line onto the next row, a little further in, without splitting a word.
	const wrap = (line: Character[]): Character[][] => {
		if (line.length <= inner) return [line];
		const start = line.findIndex(({ weight }) => weight > 0);
		const breaks = line.slice(0, inner).findLastIndex(({ text }, at) => at > start && ' .(,'.includes(text)) + 1;
		const end = breaks > start + 1 ? breaks : inner;
		const margin = Array.from({ length: Math.min(start + 4, 12) }, () => ({ text: ' ', weight: 0 }));
		return [line.slice(0, end), ...wrap([...margin, ...line.slice(end)])];
	};
	const wrapped = lines.flatMap(wrap);
	return Array.from({ length: rows }, (_, row) =>
		Array.from({ length: columns * width }, (_, at) => wrapped[(Math.floor(at / width) * rows + row) % wrapped.length][at % width] ?? { text: ' ', weight: 0 }),
	);
}
