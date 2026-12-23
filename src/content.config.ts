import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { dateText, MAIN_HEADINGS, OWNERS, sectionId } from './page-layout.mjs';

const requiredText = z.string().trim().min(1);

const DATE_HELP = 'Write a real date, like this: December 20, 2026';
/** The date of a robot test. In the 2026-12-20 form, a date that doesn't exist turns into another day before it gets here. */
const testDate = z.string(DATE_HELP).transform((text, context) => {
	const date = new Date(`${text} UTC`);
	if (Number.isNaN(date.getTime()) || dateText(date) !== text) context.addIssue(DATE_HELP);
	else if (date.getTime() > Date.now()) context.addIssue('This date is in the future');
	return date;
});

/** One section of a page's steps, and whether it has passed a robot test. */
const section = z.discriminatedUnion('state', [
	z.strictObject({ name: requiredText, state: z.literal('not yet tested') }),
	z.strictObject({
		name: requiredText,
		state: z.literal('tested'),
		hardware: requiredText,
		software: requiredText.regex(/\d/, 'Include the version number'),
		date: testDate,
	}),
]);

/** The sections of a page. Each needs a link of its own, so no two headings can share an id. */
const sections = z
	.array(section)
	.min(1)
	.superRefine((list, context) => {
		// The build drops apostrophes from the ids of main headings, and sectionId turns them into hyphens.
		const taken = new Map(MAIN_HEADINGS.flatMap((name) => [name, name.replaceAll("'", '')].map((text) => [sectionId(text), name])));
		for (const [index, { name }] of list.entries()) {
			const id = sectionId(name);
			const addIssue = (message: string) => context.addIssue({ code: 'custom', path: [index, 'name'], message });
			if (!id) addIssue('Use letters or numbers in this name');
			else if (taken.has(id)) addIssue(`This name is too close to another heading on the page: "${taken.get(id)}"`);
			else taken.set(id, name);
		}
	});

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({
				/** What a student will learn. Lessons and bench exercises only. */
				learn: requiredText.optional(),
				/** The data behind the status box and the section labels. See docs/author-guide.md. */
				status: z.strictObject({ owner: z.enum(OWNERS), sections }).optional(),
			}),
		}),
	}),
};
