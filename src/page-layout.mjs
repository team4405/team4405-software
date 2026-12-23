// The layout every procedure, lesson and bench exercise uses. The components that draw
// the pages and the check that reads the finished pages both use it.

/** The roles that can own a page. A name is never shown. */
export const OWNERS = ['Software mentor'];

export const NOT_YET_TESTED = 'Not yet tested';
export const TESTED = 'Tested';

export const STATUS_BOX = 'Status box';
export const LEARN = "What you'll learn";
export const STEPS = 'Steps';
/** The main (##) headings of a page, in order. */
export const MAIN_HEADINGS = ['When to use this', 'What you need', 'Safety', STEPS, 'Done when', "If it doesn't work"];
const LAYOUT = [STATUS_BOX, ...MAIN_HEADINGS];

/** The folder a page is in decides its layout. */
export const LAYOUTS = {
	procedures: LAYOUT,
	'bench-exercises': [LEARN, ...LAYOUT],
	lessons: [LEARN, ...LAYOUT],
};

/** The id of a section's heading, so the status box can link to it. */
export const sectionId = (name) =>
	name
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, '-')
		.replace(/^-|-$/g, '');

/** A date the way authors write it and students read it: December 20, 2026. */
export const dateText = (date) => date.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
