# AGENTS.md

Instructions for any AI assistant working in this repo (Claude Code, Codex, Gemini CLI, Cursor and others). `CLAUDE.md` and `GEMINI.md` only point here, so edit this file, not those.

## What this is

Team 4405 Software: the public site that shows how one high school FRC team sets up, calibrates and tests its robot software and hardware. It is a static site (Astro and Starlight, pages in MDX, pnpm).

Most people who ask you for changes are students and mentors, not web developers. Find the right file, make the change, check it, and explain the result in plain language. Students follow these pages at real robots, so a wrong step can hurt someone or ruin a part.

## Before you edit

1. Run `git status` and `git branch --show-current`. Keep any uncommitted work you find.
2. If you are on `main`, make a branch, such as `git switch -c fix-can-id-wording`.
3. Find the task in [docs/updating-content.md](docs/updating-content.md) and follow its steps. Before you write or change a page, read the [author guide](docs/author-guide.md) too.

If the request is unclear, ask one short question. A question from the person is not a request to edit.

## Where content lives

| To change | Edit |
| --- | --- |
| A procedure, bench exercise or lesson | `src/content/docs/procedures/`, `bench-exercises/` or `lessons/` |
| Home, Learn Java, Cameras and PhotonVision | `src/content/docs/<page>.mdx` |
| A section's test state | The data at the top of its page |
| The menu | `sidebar` in `astro.config.mjs` |
| An image | `src/assets/<page name>/` |
| The motor mount to print | `public/models/neo-bench-mount.3mf` |
| The snippet file in Lesson 3 | `src/assets/make-a-new-subsystem/subsystem.code-snippets` |
| The open questions | The note on the page, and `docs/owner-questions.md` |
| The note at the bottom of every page | `src/components/SiteFooter.astro` |
| The home page intro | `src/home-intro/`. Its timing is in `timeline.ts` |
| What a word means | `CONTEXT.md` |

## Rules

**This repo is public.**

- Never add robot values (the CAN ID list, swerve offsets, measured wheel radius, gains), robot code, strategy, passwords, logins, or names or usernames of students or mentors. This covers pages, images, docs, branch names, commit messages and pull requests.
- If a request includes one, leave it out and say so. The author guide lists [what we publish](docs/author-guide.md#what-we-publish).

**Say only what is true.**

- Never mark a section "tested" unless a person says that a student who did not write or correct the page followed it on real hardware, and gives the hardware, software version and date. A review by a person or an AI does not count.
- When a step is added, removed or done differently, set that section back to "not yet tested". See [when a section goes back](docs/author-guide.md#when-a-section-goes-back-to-not-yet-tested).
- Never guess a menu name, wiring step, current limit or version. Open and read a source first. If you can't confirm it, add a "Question for the owner" note to the page and list it in [docs/owner-questions.md](docs/owner-questions.md).

**Keep students safe.**

- Do not weaken a safety step or a warning. If you change, move or remove one, point it out so that a mentor can review it.

**Work carefully.**

- Use the words defined in [CONTEXT.md](CONTEXT.md), and not the ones it says to avoid.
- Do not weaken a check or a test to make it pass. Fix the page, or explain the problem.
- Work on a branch. Do not commit, push, open a pull request or merge unless asked. Pushing `main` publishes the site.
- Do not add or upgrade packages for a content change.

## Writing style

- Readers are high school students, and some are new to this. Use short, plain sentences. Say "you".
- Put one action in each numbered step. Add `**You should see:**` where the student needs to know it worked.
- Bold the exact words on screen, such as **Take Control**. Use code style for what a student types, and for file and code names.
- Explain a technical word where it first appears on the page.
- Use American spelling: "color", "center".
- Start a new page from the [page template](docs/page-template.mdx). The [author guide](docs/author-guide.md) has the layout and the content rules.

## Commands

The [README](README.md#run-it) says which versions of Node.js and pnpm you need.

```sh
pnpm install         # first time only
pnpm dev             # preview the site; open the address it prints
pnpm astro dev stop  # stop the preview if it runs in the background
pnpm check           # build the site, then check every page
pnpm test            # test the check, the page template and the finished pages
```

`pnpm check` can't tell whether a fact is right, whether a link to another site works, or whether something private slipped in. Check those yourself.

## Before you say it is done

Run `pnpm check` and `pnpm test`, and read your whole diff. If one can't run, say which and why. Then tell the person, in plain language:

1. what changed, and on which page and section;
2. whether the checks passed;
3. what still needs a person: a robot test, an answer from the owner, or a mentor's review of a safety change. Name any section you set back to "not yet tested", and anything you left out because it is private;
4. that nothing is live until it is merged to `main` on GitHub and Netlify publishes it.

[docs/README.md](docs/README.md) says what each document is for.
