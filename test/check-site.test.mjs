// Runs the site check's command against small hand-written sites, each with one thing
// wrong, to prove the check can fail. Tests look only at its exit code and messages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_URL } from '../src/site-url.mjs';
import { sectionId } from '../src/page-layout.mjs';

const cli = fileURLToPath(new URL('../scripts/check-site.mjs', import.meta.url));

const page = (main) =>
	`<!doctype html><html lang="en"><head><title>T</title></head><body><main><h1 id="_top">T</h1>${main}</main></body></html>`;

const goodSite = {
	'index.html': page('<h2 id="start">Start</h2><a href="/laptop/">Laptop</a>'),
	'laptop/index.html': page('<h2 id="git">Git</h2><a href="/">Home</a>'),
};

/** Check the good site with some of its files replaced or added. */
async function check(t, files = {}) {
	const dir = await mkdtemp(join(tmpdir(), 'check-site-'));
	t.after(() => rm(dir, { recursive: true, force: true }));
	for (const [path, body] of Object.entries({ ...goodSite, ...files })) {
		if (body === undefined) continue;
		await mkdir(dirname(join(dir, path)), { recursive: true });
		await writeFile(join(dir, path), body);
	}
	return runCheck(dir);
}

function runCheck(dir) {
	const { status, stdout, stderr } = spawnSync(process.execPath, [cli, dir], { encoding: 'utf8' });
	return { status, out: stdout + stderr };
}

/** The check failed, with this one problem and no others. */
function assertOnlyProblem({ status, out }, problem) {
	assert.equal(status, 1, out);
	assert.deepEqual(out.trim().split('\n').slice(0, -1), [problem]);
}

test('a good site passes', async (t) => {
	const { status, out } = await check(t);
	assert.equal(status, 0, out);
	assert.match(out, /2 pages/);
});

test('a link to a page that does not exist fails', async (t) => {
	const result = await check(t, { 'index.html': page('<a href="/labtop/">Laptop</a>') });
	assertOnlyProblem(result, '/: broken link /labtop/');
});

test('a section link to a heading that does not exist fails', async (t) => {
	const samePage = await check(t, { 'index.html': page('<h2 id="start">Start</h2><a href="#strat">Start</a>') });
	assertOnlyProblem(samePage, '/: broken section link #strat');

	const otherPage = await check(t, { 'index.html': page('<a href="/laptop/#java">Java</a>') });
	assertOnlyProblem(otherPage, '/: broken section link /laptop/#java');
});

for (const [name, image, problem] of [
	['an <img> with no alt', '<img src="/arm.png">', 'image with no description <img src="/arm.png">'],
	['an <img> with an empty alt', '<img src="/arm.png" alt="">', 'image with no description <img src="/arm.png" alt="">'],
	['an <img> with a blank alt', '<img src="/arm.png" alt=" ">', 'image with no description <img src="/arm.png" alt=" ">'],
	['an <svg> with no name', '<svg class="wiring"><path d="M0 0"/></svg>', 'image with no description <svg class="wiring">'],
	['an <svg> with an empty <title>', '<svg><title></title></svg>', 'image with no description <svg>'],
	['an image button with no alt', '<input type="image" src="/go.png">', 'image with no description <input type="image" src="/go.png">'],
	['an image map link with no alt', '<map name="m"><area href="/laptop/"></map>', 'image with no description <area href="/laptop/">'],
	['a role="img" element with no name', '<div role="img"></div>', 'image with no description <div role="img">'],
]) {
	test(`${name} fails`, async (t) => {
		assertOnlyProblem(await check(t, { 'index.html': page(image) }), `/: ${problem}`);
	});
}

test('working links and described images pass', async (t) => {
	const { status, out } = await check(t, {
		'index.html': page(
			'<h2 id="café">Café</h2><a href="#caf%C3%A9">Same page</a> <a href="#">Top</a> <a href="#top">Top</a> <a href="/laptop/#Top">Top</a>' +
				'<a href="laptop/#git">Other page</a> <a href="/laptop">No slash</a> <a href="/wiring.pdf">File</a> <a href="/wiring.pdf#page=2">File page</a>' +
				`<a href="${SITE_URL}/laptop/">Full address</a>` +
				'<a href="https://example.com/gone/#nope">Other site</a> <a href="mailto:a@example.com">Email</a>' +
				'<img src="/arm.png" alt="An arm"><input type="image" src="/go.png" alt="Go"><input type="text">' +
				'<map name="m"><area href="/laptop/" alt="Laptop"><area shape="default"></map>' +
				'<svg aria-label="Wiring"></svg><svg><title>Wiring</title></svg>' +
				'<b id="name">Wiring</b><svg aria-labelledby="name"><svg></svg></svg>' +
				'<svg aria-hidden="true"></svg><span aria-hidden="true"><svg></svg></span>',
		),
		'wiring.pdf': 'pdf',
	});
	assert.equal(status, 0, out);
});

test('a broken link that uses the full address of this site fails', async (t) => {
	for (const site of [SITE_URL, SITE_URL.replace('https:', 'http:')]) {
		const href = `${site}/labtop/`;
		assertOnlyProblem(await check(t, { 'index.html': page(`<a href="${href}">Laptop</a>`) }), `/: broken link ${href}`);
	}
});

test('a link that is not a valid address fails', async (t) => {
	for (const href of ['http://', '/100%/', '#100%']) {
		assertOnlyProblem(await check(t, { 'index.html': page(`<a href="${href}">x</a>`) }), `/: broken link ${href}`);
	}
});

test('every problem on every page is listed', async (t) => {
	const { status, out } = await check(t, {
		'index.html': page('<a href="/one/">1</a><img src="/arm.png">'),
		'laptop/index.html': page('<a href="#two">2</a>'),
	});
	assert.equal(status, 1);
	assert.match(out, /^\/: broken link \/one\/$/m);
	assert.match(out, /^\/: image with no description <img src="\/arm\.png">$/m);
	assert.match(out, /^\/laptop\/: broken section link #two$/m);
	assert.match(out, /3 problem/);
});

test('a folder with no pages, or no folder at all, fails', async (t) => {
	const empty = await check(t, { 'index.html': undefined, 'laptop/index.html': undefined });
	assert.equal(empty.status, 1, empty.out);
	assert.match(empty.out, /no pages/i);

	const missing = runCheck(join(tmpdir(), 'check-site-no-such-folder'));
	assert.equal(missing.status, 1, missing.out);
	assert.match(missing.out, /no pages/i);
});

const heading = (level, text) => `<h${level} id="${sectionId(text)}">${text}</h${level}>`;
const LEARN = '<p class="learn">What you’ll learn: how to read a sensor.</p>';
/** A status box that lists these sections. */
const boxFor = (...names) =>
	'<section class="status-box"><p>Owner: <span class="owner">Software mentor</span></p><ul>' +
	names.map((name) => `<li><a href="#${sectionId(name)}">${name}</a></li>`).join('') +
	'</ul></section>';
const BOX = boxFor('Set the CAN ID');
const NOT_TESTED = '<div class="test-state"><strong>Not yet tested</strong></div>';
/** The label on a tested section, with some of its details changed or removed. */
const testedLabel = (details = {}) => {
	const { hardware, software, date } = { hardware: 'SPARK MAX', software: 'REV Hardware Client 2.0', date: '2027-01-10', ...details };
	return (
		`<div class="test-state"><strong>Tested</strong> <time datetime="${date}">${date}</time>` +
		`<dl><dt>Hardware</dt><dd class="hardware">${hardware}</dd><dt>Software</dt><dd class="software">${software}</dd></dl></div>`
	);
};
const STEPS = heading(3, 'Set the CAN ID') + NOT_TESTED + '<ol><li>Plug it in.</li></ol>';
const LAYOUT = {
	box: BOX,
	use: heading(2, 'When to use this'),
	need: heading(2, 'What you need'),
	safety: heading(2, 'Safety'),
	steps: heading(2, 'Steps') + STEPS,
	done: heading(2, 'Done when'),
	fix: heading(2, 'If it doesn’t work'),
};
/** A small page in the shared layout, with some of its parts changed. */
const layoutPage = (parts = {}) => page(Object.values({ ...LAYOUT, ...parts }).join(''));
/** The same page with other steps, and a status box that lists their sections. */
const withSteps = (steps, names = [...steps.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((match) => match[1])) =>
	layoutPage({ box: boxFor(...names), steps: heading(2, 'Steps') + steps });
const checkProcedure = (t, body) => check(t, { 'procedures/motor/index.html': body });

test('a procedure, a lesson and a bench exercise in the shared layout pass', async (t) => {
	const { status, out } = await check(t, {
		'procedures/motor/index.html': layoutPage(),
		'procedures/tested/index.html': withSteps(heading(3, 'Set the CAN ID') + testedLabel()),
		'lessons/git/index.html': layoutPage({ box: LEARN + BOX }),
		'bench-exercises/gyro/index.html': layoutPage({ box: LEARN + BOX }),
		// Subheadings are fine in other parts of the layout, and need no label.
		'procedures/more/index.html': layoutPage({ use: heading(2, 'When to use this') + heading(3, 'Background') }),
	});
	assert.equal(status, 0, out);
});

for (const [name, parts, problem] of [
	['no status box', { box: '' }, 'missing Status box'],
	['no "When to use this"', { use: '' }, 'missing When to use this'],
	['no "What you need"', { need: '' }, 'missing What you need'],
	['no "Safety"', { safety: '' }, 'missing Safety'],
	['no "Steps"', { box: boxFor(), steps: '' }, 'missing Steps'],
	['no "Done when"', { done: '' }, 'missing Done when'],
	['no "If it doesn\'t work"', { fix: '' }, "missing If it doesn't work"],
	[
		'"Safety" after "Steps"',
		{ safety: '', done: LAYOUT.safety + LAYOUT.done },
		"out of order: Status box, When to use this, What you need, Steps, Safety, Done when, If it doesn't work",
	],
	[
		'the status box after "When to use this"',
		{ box: '', use: LAYOUT.use + BOX },
		"out of order: When to use this, Status box, What you need, Safety, Steps, Done when, If it doesn't work",
	],
	['a main heading that is not in the layout', { done: heading(2, 'Set the limit') + LAYOUT.done }, 'not part of the layout: Set the limit'],
	['a line on what you\'ll learn', { box: LEARN + BOX }, "not part of the layout: What you'll learn"],
	['a name instead of a role as the owner', { box: BOX.replace('Software mentor', 'Sam') }, 'owner is not a role: Sam'],
]) {
	test(`a procedure with ${name} fails`, async (t) => {
		assertOnlyProblem(await checkProcedure(t, layoutPage(parts)), `/procedures/motor/: ${problem}`);
	});
}

for (const kind of ['lessons', 'bench-exercises']) {
	test(`a page in ${kind} with no line on what you'll learn, or no status box, fails`, async (t) => {
		const path = `${kind}/first/index.html`;
		assertOnlyProblem(await check(t, { [path]: layoutPage() }), `/${kind}/first/: missing What you'll learn`);
		assertOnlyProblem(await check(t, { [path]: layoutPage({ box: LEARN }) }), `/${kind}/first/: missing Status box`);
	});
}

for (const [name, steps, problem] of [
	['with no test state', STEPS.replace(NOT_TESTED, ''), 'section with no test state: Set the CAN ID'],
	['with a blank test state', STEPS.replace('Not yet tested', ' '), 'section with no test state: Set the CAN ID'],
	['after a labeled one, with no test state', STEPS + heading(3, 'Update it'), 'section with no test state: Update it'],
	['marked tested without hardware', heading(3, 'A') + testedLabel({ hardware: '' }), 'section marked tested without hardware: A'],
	['marked tested without software', heading(3, 'A') + testedLabel({ software: '' }), 'section marked tested without software version: A'],
	['marked tested without a version number', heading(3, 'A') + testedLabel({ software: 'WPILib' }), 'section marked tested without software version: A'],
	['marked tested without a date', heading(3, 'A') + testedLabel({ date: '' }), 'section marked tested without date: A'],
	['marked only "Tested"', heading(3, 'A') + '<p class="test-state">Tested</p>', 'section marked tested without hardware, software version, date: A'],
]) {
	test(`a section ${name} fails`, async (t) => {
		assertOnlyProblem(await checkProcedure(t, withSteps(steps)), `/procedures/motor/: ${problem}`);
	});
}

const section = (name) => heading(3, name) + NOT_TESTED;
for (const [name, body, problem] of [
	['in a different order', withSteps(section('A') + section('B'), ['B', 'A']), 'status box lists B, A, but Steps has A, B'],
	['the status box does not list', withSteps(section('A') + section('B'), ['A']), 'status box lists A, but Steps has A, B'],
	[
		'outside Steps',
		layoutPage({ box: boxFor('Set the CAN ID', 'A'), safety: LAYOUT.safety + section('A') }),
		'status box lists Set the CAN ID, A, but Steps has Set the CAN ID',
	],
	[
		'that share an id with another heading',
		layoutPage({ use: LAYOUT.use + heading(3, 'Set the CAN ID') }),
		'more than one heading with the id set-the-can-id',
	],
]) {
	test(`sections ${name} fail`, async (t) => {
		assertOnlyProblem(await checkProcedure(t, body), `/procedures/motor/: ${problem}`);
	});
}

test('a section in the status box with no heading fails', async (t) => {
	const { status, out } = await checkProcedure(t, withSteps(section('A'), ['A', 'B']));
	assert.equal(status, 1);
	assert.match(out, /^\/procedures\/motor\/: status box lists A, B, but Steps has A$/m);
});

test('steps that are not in a labeled section fail', async (t) => {
	const problem = '/procedures/motor/: steps outside a section';
	assertOnlyProblem(await checkProcedure(t, withSteps('<ol><li>Plug it in.</li></ol>')), problem);
	assertOnlyProblem(await checkProcedure(t, withSteps('<p>Plug it in.</p>')), problem);
	assertOnlyProblem(await checkProcedure(t, withSteps('<ol><li>Plug it in.</li></ol>' + STEPS)), problem);
});

for (const [name, content] of [
	['a paragraph', '<p>Unplug it first.</p>'],
	['a bulleted list', '<ul><li>Unplug it first.</li></ul>'],
	['a note', '<aside><p>Unplug it first.</p></aside>'],
	['plain text', 'Unplug it first.'],
]) {
	test(`${name} between Steps and the first section fails`, async (t) => {
		assertOnlyProblem(await checkProcedure(t, withSteps(content + STEPS)), '/procedures/motor/: steps outside a section');
	});
}

test('a status box link that goes to another section fails', async (t) => {
	const body = withSteps(section('A') + section('B')).replace('<a href="#b">B</a>', '<a href="#a">B</a>');
	assertOnlyProblem(await checkProcedure(t, body), '/procedures/motor/: status box links to #a for the section B');
});

test('a page with a status box outside the folders for procedures, lessons and bench exercises fails', async (t) => {
	assertOnlyProblem(
		await check(t, { 'motor/index.html': layoutPage() }),
		'/motor/: status box on a page that is not in procedures/, bench-exercises/ or lessons/',
	);
});
