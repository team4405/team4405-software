# Updating the site's content

Short steps for each kind of change. Read [AGENTS.md](../AGENTS.md) first: its rules apply to all of them. The [author guide](author-guide.md) has the details of the layout.

- [Change wording](#change-wording)
- [Change a step](#change-a-step)
- [Answer an owner question](#answer-an-owner-question)
- [Record a robot test](#record-a-robot-test)
- [Add an image](#add-an-image)
- [Add a page](#add-a-page)
- [Change the menu](#change-the-menu)
- [Change the home page intro](#change-the-home-page-intro)
- [Check and preview](#check-and-preview)
- [Publish](#publish)
- [When a check fails](#when-a-check-fails)

## Change wording

1. Find the text: `grep -rn "a few words" src/content/docs`. If nothing comes up, try fewer words. Bold marks and links can split a sentence.
2. Edit it. Leave the tags, such as `<Steps>`, and the spaces at the start of each line as they are.
3. If the same thing is said on another page, change it there too.
4. Check that a student would still do exactly the same thing. If not, follow [Change a step](#change-a-step).

To rename a section, change its name in two places: `sections` at the top of the page, and its `<SectionHeading>`. Its link changes too, so search for the old one, such as `grep -rn "#pick-a-can-id" src/content/docs`, and update each link. Then change the name in [owner-questions.md](owner-questions.md) if it is there. The `##` headings can't be renamed.

## Change a step

1. Find out what is true now. Ask the person for the exact words on screen, the app and its version, and Windows or Mac. Or open and read a source. Don't fill gaps from memory.
2. Edit the step, then the "You should see" line and any image that goes with it.
3. If you added or removed a step, look for step numbers in the text, such as "do steps 4 to 7", on this page and on pages that link to it.
4. Read **Safety**, **Done when** and **If it doesn't work** on the same page, and fix anything that no longer fits.
5. If the section was tested, set it back to `not yet tested`. The author guide says [when and how](author-guide.md#when-a-section-goes-back-to-not-yet-tested).
6. If you can't confirm something, add a note where it comes up, and list the question in [owner-questions.md](owner-questions.md) under the same page and section:

   ```mdx
   <Aside type="caution" title="Question for the owner">
   Is this menu name still right in the 2027 version?
   </Aside>
   ```

   Inside `<Steps>`, [indent the note](author-guide.md#notes-between-steps).
7. If you changed a safety step or a warning, tell the person, so that a mentor can review it.

## Answer an owner question

1. Find the question in [owner-questions.md](owner-questions.md), then its note on the page. This lists them all: `grep -rn -A 4 "Question for the owner" src/content/docs`.
2. Check where the answer comes from. A choice about how we work has to come from the software mentor. A fact needs a source you have read, or someone who tried it. If you can't tell, ask.
3. If the answer is a robot value, don't write it down. Say where the value is kept instead.
4. Put the answer in the page, where a student needs it. Fix words nearby that call it a guess.
5. Take the note out. If the note asks more than one thing, take out only the part that was answered.
6. Delete the question from `owner-questions.md`, and change the date at the top of that file. If its "Answer now" or "Has to wait" list is now empty, delete that line too.
7. Search for other pages that say something different.
8. If the answer changes what a student does, follow [Change a step](#change-a-step) as well.

## Record a robot test

Only a [robot test](../CONTEXT.md) counts. A review doesn't, by a person or by an AI.

1. Ask for whatever the person hasn't told you:
   - Which sections did the student follow, using only the page?
   - Did that student write or correct any of the page? If so, it doesn't count.
   - What hardware did they use?
   - What software did they use, and which version?
   - What was the date?
2. Check that the steps haven't changed since that date: `git log -p -- src/content/docs/<folder>/<page>.mdx`.
3. At the top of the page, change only the sections they followed. The author guide shows [how to write it](author-guide.md#the-data-at-the-top).
4. If something on the page was wrong or unclear, fix it. If the fix changes a step, that section stays `not yet tested` until another student tries it.
5. Delete any owner question that the test answered, as in [Answer an owner question](#answer-an-owner-question).

Never write down who did the test.

A lesson needs only a laptop, and the author guide doesn't say yet what counts as real hardware for one. Ask the software mentor before you mark a lesson's section tested.

## Add an image

1. Get a real screenshot or photo from a person. Never make one up, and don't copy one from another site.
2. Look at the whole picture. It must not show a name, username, login, face or robot value. Crop it or ask for another. A photo from a phone can also hold the place it was taken, so remove that data before you add the file.
3. Put it in `src/assets/<page name>/`, with a short lowercase name, such as `can-id.png`.
4. Add it to the page, with words that describe it. The author guide shows [how](author-guide.md#images).
5. Look at it in the preview, at phone width too.

A new photo doesn't change a section's test state. If the picture shows different steps, follow [Change a step](#change-a-step).

## Add a page

1. Check that we have our own way of doing the job. If we don't, link to the official docs from a page we already have.
2. Pick the kind: procedure, bench exercise or lesson. [CONTEXT.md](../CONTEXT.md) says what each one is.
3. Follow [Start a page](author-guide.md#start-a-page) in the author guide. It covers the template, the folder and the menu.
4. Leave every section as `not yet tested`.
5. A lesson's title starts with its number, such as `"Lesson 7: ..."`. If it goes between two others, renumber the later ones and every mention of them: `grep -rn "Lesson [0-9]" src/content/docs`.
6. Add each owner question to [owner-questions.md](owner-questions.md), under the page's name.

## Change the menu

The menu is `sidebar` in `astro.config.mjs`. The author guide shows [what an item looks like](author-guide.md#start-a-page).

- **Words:** the menu shows each page's `title`. Change it in the page, not in the menu.
- **Order:** move the item. `pnpm test` checks parts of the order, because students do some pages before others. If it fails, ask whether the new order is meant. If it is, change the test to match and say so.
- **New page:** `pnpm check` doesn't notice a page that is missing from the menu, so look for it in the preview.
- **File name:** changing a page's file name changes its address. Update the menu, every link to it and `test/site.test.mjs`. Links from other sites will break, so avoid it once the site is live.

## Change the home page intro

The intro plays once on each device, for someone who arrives from another site. To see it again, click **Play the intro** under the logo.

- **Timing:** change the numbers in `src/home-intro/timeline.ts`. They are in seconds.
- **One moment:** in the preview, add `?intro=` and a time to the address, such as `/?intro=4.2`. The intro stops there, so you can look at it closely.
- **The code in it:** it comes from Lesson 3's snippet file, so it changes when the lesson does. Never put robot code or robot values in it.
- **The logo:** if it changes, the ASCII gears in `src/home-intro/` and the measurements at the top of `film.ts` have to change too.

**Don't make it flash.** More than three large flashes in a second can cause a seizure in some people. If you make the light brighter, faster or change more often, ask the software mentor to check it before it goes live.

## Check and preview

```sh
pnpm dev     # open the address it prints, and look at the page you changed
pnpm check   # build the site, then check every page
pnpm test    # test the check, the page template and the finished pages
```

- Look at the page at phone width too, about 375 pixels.
- If `pnpm dev` hands the prompt straight back, the preview is running in the background. Stop it with `pnpm astro dev stop`.
- Open each new link to another site. The checks don't.
- Read your whole diff and look for anything private: `git diff` and `git status`.

We have run these steps only on a Mac. If something is different on Windows, please add it here.

## Publish

Only when the person asks:

1. Run `git config user.name` and `git config user.email`. Everyone can see both on every commit. The name should be a GitHub username, and the address should end in `@users.noreply.github.com`. If not, stop and send the person to [Hide your email address](../src/content/docs/procedures/set-up-your-laptop.mdx) on the laptop page.
2. Run `pnpm check` and `pnpm test`. Netlify runs only `pnpm check`.
3. Commit on a branch, not on `main`. Say what changed for the reader, such as "Say how we label motor controllers". Leave out names and anything private.
4. Push the branch and open a pull request. Say what changed, whether the checks passed, and what still needs a person. Point out any change to a safety step or a warning.
5. A mentor reviews it and merges it to `main`.

Netlify builds a preview of each pull request, and it publishes `main`. If `pnpm check` fails there, the change doesn't go live.

## When a check fails

Fix the page, not the check. These messages come from `pnpm check`. For a build error, read the first lines of the error and skip the long list under them.

| Message | What to do |
| --- | --- |
| `broken link /...` | No page has that address. Fix the link. |
| `broken section link ...#...` | The section was renamed, or the link is misspelled. [How section links work](author-guide.md#sections) |
| `image with no description <img ...>` | Write what the image shows, in the `[ ]` or in `alt`. |
| `missing ...`, `out of order: ...` or `not part of the layout: ...` | A `##` heading was removed, moved, renamed or added. Match [the layout](author-guide.md#the-layout). |
| `steps outside a section` | Something comes between `## Steps` and the first `<SectionHeading>`. Move it. |
| `section with no test state: ...` | A `###` heading was used under Steps. Use `<SectionHeading>`. |
| `status box lists ..., but Steps has ...` | Make `sections` at the top match the headings under Steps, in the same order. |
| ``"..." is not in this page's `sections` `` | A `<SectionHeading>` has a name that isn't in `sections`. Make the two match. |
| ``The `<Steps>` component expects its content to be a single ordered list`` | A note between steps isn't indented. [Fix the spaces](author-guide.md#notes-between-steps). |
| `data does not match collection schema` | The next line names the field and what is wrong. [The data at the top](author-guide.md#the-data-at-the-top) |
| `Nested mappings are not allowed in compact mappings` | Text at the top of the page has a colon. Put quotes around that text. |
| `[UNRESOLVED_IMPORT] Could not resolve ...` | The image or file isn't at that path. Check the folder and the spelling. |
| ``The slug `"..."` specified in the Starlight sidebar config does not exist`` | The menu names a page that isn't there. Fix `sidebar`. |

If `pnpm test` fails but `pnpm check` passes, read the name of the failed test. Many of them make sure that a page still warns students before a risky step, or still has a fact or link they need. Put back what is missing. If the test itself is out of date, explain why and ask before you change it.
