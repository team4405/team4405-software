// The part of the site check that reads the shared layout: the status box, the order of
// the parts of a page, and the test state of each section.
import { LAYOUTS, LEARN, NOT_YET_TESTED, OWNERS, STATUS_BOX, STEPS, TESTED } from '../src/page-layout.mjs';

/** What a student reads, on one line. The build turns straight apostrophes into curly ones. */
const textOf = (element) => element.text().replaceAll('’', "'").replace(/\s+/g, ' ').trim();

/** The parts of the page, in the order a student meets them. */
const partsOf = ($) =>
	$('main :is(.learn, .status-box, h2)')
		.get()
		.map((part) => {
			if ($(part).is('.learn')) return LEARN;
			return $(part).is('.status-box') ? STATUS_BOX : textOf($(part));
		});

function orderProblems(parts, layout) {
	const missing = layout.filter((part) => !parts.includes(part));
	const extra = parts.filter((part) => !layout.includes(part));
	const found = parts.filter((part) => layout.includes(part));
	const expected = layout.filter((part) => parts.includes(part));
	return [
		...missing.map((part) => `missing ${part}`),
		...extra.map((part) => `not part of the layout: ${part}`),
		...(found.join() === expected.join() ? [] : [`out of order: ${found.join(', ')}`]),
	];
}

/** Whether the first thing under the Steps heading is a section, so that nothing there goes without a label. */
function startsWithSection($) {
	const heading = $('main h2').filter((_, element) => textOf($(element)) === STEPS).first();
	// Starlight wraps each heading in a <div> with its link.
	const wrapper = heading.closest('.sl-heading-wrapper');
	let next = (wrapper.length ? wrapper : heading).get(0).nextSibling;
	while (next && (next.type === 'comment' || (next.type === 'text' && !next.data.trim()))) next = next.nextSibling;
	return $(next).is('h3, .sl-heading-wrapper.level-h3');
}

/** The sections under Steps, each with its label. */
function readSections($) {
	const sections = [];
	let inSteps = false;
	for (const element of $('main').find('h2, h3, .test-state').get()) {
		if ($(element).is('h2')) inSteps = textOf($(element)) === STEPS;
		else if (!inSteps) continue;
		else if ($(element).is('h3')) sections.push({ name: textOf($(element)), id: $(element).attr('id') });
		else if (sections.length) sections.at(-1).label ??= $(element);
	}
	return sections;
}

function sectionProblem({ name, label }) {
	const state = label ? textOf(label) : '';
	if (state === NOT_YET_TESTED) return undefined;
	if (!state.startsWith(TESTED)) return `section with no test state: ${name}`;
	const missing = [
		!textOf(label.find('.hardware')) && 'hardware',
		!/\d/.test(textOf(label.find('.software'))) && 'software version',
		!label.find('time').attr('datetime') && 'date',
	].filter(Boolean);
	return missing.length ? `section marked tested without ${missing.join(', ')}: ${name}` : undefined;
}

/** Whether the status box lists the sections under Steps, and links to the right headings. */
function boxProblems($, box, sections) {
	const links = box.find('li a').get().map((link) => ({ name: textOf($(link)), href: $(link).attr('href') }));
	const listed = links.map((link) => link.name);
	const found = sections.map((section) => section.name);
	const wrongLinks = links.filter(({ name, href }, index) => name === found[index] && href !== `#${sections[index].id}`);
	const ids = $('main [id]').get().map((element) => $(element).attr('id'));
	const repeated = new Set(sections.map((section) => section.id).filter((id) => id && ids.indexOf(id) !== ids.lastIndexOf(id)));
	return [
		...(listed.join('\n') === found.join('\n') ? [] : [`status box lists ${listed.join(', ') || 'nothing'}, but Steps has ${found.join(', ')}`]),
		...wrongLinks.map(({ name, href }) => `status box links to ${href} for the section ${name}`),
		...[...repeated].map((id) => `more than one heading with the id ${id}`),
	];
}

/** What is wrong with the layout of the page at `address`. */
export function layoutProblems($, address) {
	const [, folder, name] = address.split('/');
	const layout = name && Object.hasOwn(LAYOUTS, folder) ? LAYOUTS[folder] : undefined;
	const box = $('main .status-box');
	if (!layout) {
		const folders = Object.keys(LAYOUTS).map((kind) => `${kind}/`);
		return box.length ? [`status box on a page that is not in ${folders.slice(0, -1).join(', ')} or ${folders.at(-1)}`] : [];
	}
	const parts = partsOf($);
	const problems = orderProblems(parts, layout);
	const owner = textOf(box.find('.owner'));
	if (box.length && !OWNERS.includes(owner)) problems.push(`owner is not a role: ${owner}`);
	if (parts.includes(STEPS)) {
		const sections = readSections($);
		if (!startsWithSection($)) problems.push('steps outside a section');
		if (box.length && sections.length) problems.push(...boxProblems($, box, sections));
		problems.push(...sections.map(sectionProblem).filter(Boolean));
	}
	return problems;
}
