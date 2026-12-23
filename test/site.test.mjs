// Builds the real site into a temporary folder and reads the pages a visitor gets.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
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
	home = await readPage('index.html');
});
after(() => rm(dir, { recursive: true, force: true }));

const readPage = async (file) => load(await readFile(join(dir, file), 'utf8'));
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

test('Learn Java links to all three courses, with Java Koans first', async () => {
	const page = await readPage('learn-java/index.html');
	const courses = ['github.com/jletroui/FrcJavaKoans', 'www.codecademy.com/learn/learn-java', 'codingbat.com/java'];
	const links = page('main a[href]').get().map((link) => page(link).attr('href'));
	const positions = courses.map((course) => links.findIndex((href) => href.startsWith(`https://${course}`)));
	assert.ok(!positions.includes(-1), `missing a course: ${links}`);
	assert.deepEqual(positions, positions.toSorted((a, b) => a - b));
});

test('Learn Java says who each course suits and what is free', async () => {
	const page = await readPage('learn-java/index.html');
	for (const label of ['Good for:', "What's free:"]) {
		const labels = page('main strong').filter((_, element) => text(page(element)) === label);
		assert.equal(labels.length, 3, label);
	}
});

test('the cameras page is marked as not written yet and links to the PhotonVision docs', async () => {
	const page = await readPage('cameras-and-photonvision/index.html');
	assert.match(text(page('main aside').first()), /not written yet/i);
	assert.ok(page('main a[href="https://docs.photonvision.org/"]').length > 0);
});

test('a visitor can reach both pages from the menu, and Learn Java from the home page', async () => {
	const page = await readPage('learn-java/index.html');
	for (const address of ['/learn-java/', '/cameras-and-photonvision/']) {
		assert.equal(page(`nav.sidebar a[href="${address}"]`).length, 1, address);
	}
	assert.ok(home('main a[href="/learn-java/"]').length > 0);
});

test('every page ends with the team footer, with no mention of Autodesk', async () => {
	const files = (await readdir(dir, { recursive: true })).filter((file) => file.endsWith('.html'));
	for (const file of files) {
		const page = await readPage(file);
		assert.match(text(page('main')), /by FRC Team 4405, The Atoms Family\. Not affiliated with, .*trademarks of FIRST\.$/, file);
		assert.doesNotMatch(page.html(), /autodesk/i, file);
	}
});
