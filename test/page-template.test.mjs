// Copies the page template into a temporary copy of the site, the way an author would,
// then builds it and reads the finished pages.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';

const root = fileURLToPath(new URL('..', import.meta.url));
const NOT_TESTED = '      state: not yet tested\n';
const TESTED =
	'      state: tested\n      hardware: SPARK MAX with a NEO\n      software: REV Hardware Client 2.0.1\n      date: December 20, 2026\n';

let site;
let template;
before(async () => {
	// Astro needs the copy near the site's packages, so it can't go in the system's
	// temporary folder. Git ignores .astro/.
	await mkdir(join(root, '.astro'), { recursive: true });
	site = await mkdtemp(join(root, '.astro/page-template-'));
	const paths = ['src', 'public', 'scripts', 'astro.config.mjs', 'package.json', 'tsconfig.json'];
	await Promise.all(paths.map((path) => cp(join(root, path), join(site, path), { recursive: true })));
	template = await readFile(join(root, 'docs/page-template.mdx'), 'utf8');
});
after(() => rm(site, { recursive: true, force: true }));

const text = (element) => element.text().replace(/\s+/g, ' ').replaceAll('’', "'").trim();

async function addPage(path, source) {
	const file = join(site, 'src/content/docs', path);
	await mkdir(dirname(file), { recursive: true });
	await writeFile(file, source);
	return () => rm(file);
}

function run(...args) {
	const { status, stdout, stderr } = spawnSync(process.execPath, args, { cwd: site, encoding: 'utf8' });
	return { status, out: stdout + stderr };
}
const build = () => run(join(root, 'node_modules/astro/bin/astro.mjs'), 'build');
const readPage = async (path) => load(await readFile(join(site, 'dist', path, 'index.html'), 'utf8'));

test('pages made from the template pass the check and show their owner and test states', async () => {
	assert.ok(template.includes(NOT_TESTED));
	await addPage('lessons/new.mdx', template);
	await addPage('bench-exercises/new.mdx', template);
	const procedure = template.replace(/^learn:.*\n/m, '');
	await addPage('procedures/new.mdx', procedure);
	// Only the first section is marked tested.
	await addPage('procedures/tested.mdx', procedure.replace(NOT_TESTED, TESTED));
	const built = build();
	assert.equal(built.status, 0, built.out);
	const checked = run('scripts/check-site.mjs', 'dist');
	assert.equal(checked.status, 0, checked.out);

	const lesson = await readPage('lessons/new');
	assert.match(text(lesson('main .learn')), /^What you'll learn: ./);

	const page = await readPage('procedures/new');
	const box = page('main section[aria-label="Page status"]');
	assert.match(text(box), /Owner: Software mentor/);
	assert.ok(box.find('li').length > 0);
	for (const row of box.find('li').get()) assert.match(text(page(row)), /Not yet tested$/);

	const tested = await readPage('procedures/tested');
	const rows = tested('main section[aria-label="Page status"] li').get().map((row) => text(tested(row)));
	assert.match(rows[0], /Tested December 20, 2026$/);
	assert.match(rows[1], /Not yet tested$/);
	const [first, second] = tested('main .sl-markdown-content .test-state').get().map((label) => text(tested(label)));
	assert.match(first, /^Tested December 20, 2026\s*Hardware: SPARK MAX with a NEO\s*Software: REV Hardware Client 2\.0\.1$/);
	assert.equal(second, 'Not yet tested');
});

const testedOn = (date) => (page) => page.replace(NOT_TESTED, TESTED.replace('December 20, 2026', date));
const renameSecond = (name) => (page) => page.replaceAll('Second section', name);
const nextYear = new Date().getUTCFullYear() + 1;

for (const [name, change, message] of [
	['a name as the owner', (page) => page.replace('owner: Software mentor', 'owner: Sam'), /status\.owner: .*Software mentor/],
	['a section with no state', (page) => page.replace(NOT_TESTED, ''), /Expected `state` to be/],
	['a tested section with no date', (page) => page.replace(NOT_TESTED, TESTED.replace(/ +date.*\n/, '')), /sections\.0\.date/],
	['a tested section with no version number', (page) => page.replace(NOT_TESTED, TESTED.replace(/ 2\.0\.1/, '')), /Include the version number/],
	['a date that does not exist', testedOn('February 30, 2026'), /sections\.0\.date: .*real date/],
	['a date that does not exist, in numbers', testedOn('2026-02-30'), /sections\.0\.date: .*real date/],
	['a date in the future', testedOn(`January 10, ${nextYear}`), /sections\.0\.date: .*future/],
	['two sections with the same name', renameSecond('First section'), /sections\.1\.name: .*"First section"/],
	['two section names that differ only in punctuation', renameSecond('First - section!'), /sections\.1\.name: .*"First section"/],
	['a section named like a main heading', renameSecond('Safety'), /sections\.1\.name: .*"Safety"/],
	['a section named like a main heading with an apostrophe', renameSecond('If it doesnt work'), /sections\.1\.name: .*"If it doesn't work"/],
	['a section name with no letters or numbers', renameSecond("'!!!'"), /sections\.1\.name: Use letters or numbers in this name/],
	['a heading for a section that is not in the page data', (page) => page.replace(/<SectionHeading name="/, '$&Not '), /"Not First section" is not in this page's `sections`/],
]) {
	test(`a page with ${name} does not build, and the message says why`, async () => {
		const remove = await addPage('procedures/bad.mdx', change(template));
		const { status, out } = build();
		await remove();
		assert.notEqual(status, 0, out);
		assert.match(out, message);
	});
}
