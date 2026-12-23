#!/usr/bin/env node
// Reads every page of a built site and fails on a broken link to one of its own pages
// or sections, an image with no description for people who can't see it, or a procedure,
// lesson or bench exercise that doesn't follow the shared layout.
// `pnpm check` builds the site, then runs this on dist/.
//
// Usage: node scripts/check-site.mjs <build folder>
// Exits 0 when the site is good. Otherwise prints one "<page>: <problem>" line for
// each problem and exits 1.
import { readFile, readdir } from 'node:fs/promises';
import { join, posix, relative, sep } from 'node:path';
import { load } from 'cheerio';
import { SITE_URL } from '../src/site-url.mjs';
import { layoutProblems } from './check-layout.mjs';

const SITE_HOST = new URL(SITE_URL).host;
// Images whose description has to be alt text.
const NEEDS_ALT = 'img, input[type="image" i], area[href]';

/** The address a built file is served at: laptop/index.html is served at /laptop/. */
const addressOf = (file) => '/' + file.replace(/(^|\/)index\.html$/, '$1');

/** The built file a link's path leads to, or undefined. */
function fileAt(path, files) {
	return [path, `${path}.html`, posix.join(path, 'index.html')].find((file) => files.has(file));
}

const hasId = ($, id) => $('[id]').get().some((element) => $(element).attr('id') === id);

/** What is wrong with a link on the page at `address`, or undefined. */
function linkProblem(href, address, { files, pages }) {
	let url, path, section;
	try {
		url = new URL(href, SITE_URL + address);
		if (url.host !== SITE_HOST) return undefined;
		path = decodeURIComponent(url.pathname.slice(1));
		section = decodeURIComponent(url.hash.slice(1));
	} catch {
		return `broken link ${href}`;
	}
	const file = fileAt(path, files);
	if (!file) return `broken link ${href}`;
	// Browsers treat #top as the top of the page, with no heading needed.
	if (!section || section.toLowerCase() === 'top' || !pages.has(file)) return undefined;
	if (!hasId(pages.get(file), section)) return `broken section link ${href}`;
	return undefined;
}

/** True when an image that needs alt text has it, or a drawing has a label or its own <title>. */
function isDescribed($, image) {
	if ($(image).is(NEEDS_ALT)) return Boolean($(image).attr('alt')?.trim());
	const labelIds = $(image).attr('aria-labelledby')?.split(/\s+/) ?? [];
	const label = $('[id]').filter((_, element) => labelIds.includes($(element).attr('id')));
	return [$(image).attr('aria-label'), label.text(), $(image).children('title').text()].some((text) => text?.trim());
}

/** An image's opening tag, to show which image has the problem. */
const openingTag = ($, image) => $.html($(image).clone().empty()).replace(/<\/\w+>$/, '');

function pageProblems(file, site) {
	const $ = site.pages.get(file);
	const address = addressOf(file);
	const linkProblems = $('a[href], area[href]')
		.get()
		.map((link) => linkProblem($(link).attr('href'), address, site))
		.filter(Boolean);
	// Alt text is always needed. A drawing can be hidden from screen readers
	// instead, as icons are, and the parts inside a drawing don't need their own.
	const imageProblems = $(`${NEEDS_ALT}, svg, [role="img"]`)
		.get()
		.filter((image) => $(image).is(NEEDS_ALT) || !$(image).is('[aria-hidden="true"], [aria-hidden="true"] *, svg *'))
		.filter((image) => !isDescribed($, image))
		.map((image) => `image with no description ${openingTag($, image)}`);
	return [...linkProblems, ...imageProblems, ...layoutProblems($, address)].map((problem) => `${address}: ${problem}`);
}

/** Every file in the build folder, and each page's HTML. */
async function readSite(dir) {
	const entries = await readdir(dir, { recursive: true, withFileTypes: true });
	const files = new Set(
		entries
			.filter((entry) => entry.isFile())
			.map((entry) => relative(dir, join(entry.parentPath, entry.name)).replaceAll(sep, '/')),
	);
	const pages = new Map();
	for (const file of files) {
		if (file.endsWith('.html')) pages.set(file, load(await readFile(join(dir, file), 'utf8')));
	}
	return { files, pages };
}

const [dir] = process.argv.slice(2);
if (!dir) {
	console.error('Usage: node scripts/check-site.mjs <build folder>');
	process.exit(1);
}
const site = await readSite(dir).catch((error) => {
	if (error.code === 'ENOENT') return { files: new Set(), pages: new Map() };
	throw error;
});
const problems = [...site.pages.keys()].flatMap((file) => pageProblems(file, site));
if (site.pages.size === 0) problems.push(`no pages found in ${dir}`);

for (const problem of problems) console.error(problem);
if (problems.length) {
	console.error(`Site check failed: ${problems.length} problem(s) in ${site.pages.size} pages`);
	process.exitCode = 1;
} else {
	console.log(`Site check passed: ${site.pages.size} pages`);
}
