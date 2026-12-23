// Builds the real site into a temporary folder and reads the pages a visitor gets.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';

const root = fileURLToPath(new URL('..', import.meta.url));
let dir;
let home;

before(async () => {
	dir = await mkdtemp(join(tmpdir(), 'team4405-software-'));
	const astro = join(root, 'node_modules/astro/bin/astro.mjs');
	execFileSync(process.execPath, [astro, 'build', '--outDir', dir], { cwd: root, stdio: 'pipe' });
	home = load(await readFile(join(dir, 'index.html'), 'utf8'));
});
after(() => rm(dir, { recursive: true, force: true }));

// The build turns straight apostrophes into curly ones.
const text = (element) => element.text().replace(/\s+/g, ' ').replaceAll('’', "'").trim();

test('the home page says what the site covers', () => {
	const main = text(home('main'));
	for (const kind of ['Procedures', 'Bench exercises', 'Lessons']) assert.ok(main.includes(kind), kind);
});

test("the home page says this is one team's way of working and not official guidance", () => {
	const main = text(home('main'));
	assert.match(main, /one team's way of working/i);
	assert.match(main, /not official guidance/i);
});

test('the home page links to the CAD site', () => {
	assert.ok(home('main a[href="https://team4405-cad.netlify.app/"]').length > 0);
});

test('every page ends with the team footer, with no mention of Autodesk', async () => {
	for (const file of ['index.html', '404.html']) {
		const page = load(await readFile(join(dir, file), 'utf8'));
		assert.match(text(page('main')), /by FRC Team 4405, The Atoms Family\. Not affiliated with, .*trademarks of FIRST\.$/);
		assert.doesNotMatch(page.html(), /autodesk/i);
	}
});
