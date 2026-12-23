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
