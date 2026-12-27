# Team 4405 Software

The public site that documents how FRC Team 4405 sets up, calibrates and tests its robot software and hardware. It is a companion to the [Team 4405 CAD site](https://team4405-cad.netlify.app/).

**Want to change the site?** You can ask an AI tool in plain English. Start with [docs/README.md](docs/README.md). The steps for each kind of change are in [docs/updating-content.md](docs/updating-content.md), and the rules every AI tool follows are in [AGENTS.md](AGENTS.md).

It is built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build). Pages are written in MDX.

## Run it

You need [Node.js](https://nodejs.org) 22.23.4 or later and [pnpm](https://pnpm.io) 10.

```sh
pnpm install   # first time only
pnpm dev       # run the site while you edit; open the address it prints
```

If `pnpm dev` hands the prompt straight back, the site is running in the background. Stop it with `pnpm astro dev stop`.

## Write a page

Copy [docs/page-template.mdx](docs/page-template.mdx) and follow the [author guide](docs/author-guide.md). Procedures, bench exercises and lessons all use the same layout, and each section shows whether it has passed a robot test.

## Build it

```sh
pnpm build     # build the site into dist/
pnpm preview   # look at the built site
```

There is one build. Everyone sees the same pages.

## Check it

```sh
pnpm check     # build the site, then check every finished page
pnpm test      # prove the check can fail, and check the page template and the finished pages
```

Run `pnpm check` before you open a pull request. It fails on:

- a link to a page on this site that doesn't exist
- a link to a section that doesn't exist
- an image with no description (`alt` text)
- a procedure, bench exercise or lesson with no status box, or with parts of the layout missing or out of order
- a status box that doesn't list the same sections as the page, in the same order
- a section with no test state, or marked tested without the hardware, software version and date

It does not check links to other sites. Check those by hand when you write a page.

Netlify runs `pnpm check` for every preview and for the live site. If it fails, the change doesn't go live.

## Where things are

| Path | What it is |
| --- | --- |
| `src/content/docs/` | The pages |
| `docs/author-guide.md` | How to write a page, and when a section goes back to "not yet tested" |
| `docs/page-template.mdx` | The start of a new page. It is not published |
| `docs/owner-questions.md` | Every open question for the owner, grouped by page. It is not published |
| `docs/writing-comparison/` | Three unsigned drafts of one page and the facts behind them, for choosing a writing style. It is not published |
| `src/page-layout.mjs` | The order of the parts of a page, and the roles that can own one |
| `src/content.config.ts` | The data a page can have at the top of its file |
| `src/components/SectionHeading.astro` | A section's heading and its test state |
| `src/components/StatusBox.astro` | The box at the top of a page, added by `PageTitle.astro` |
| `src/components/SiteFooter.astro` | The note at the bottom of every page |
| `src/components/HomeIntro.astro` | When the home page intro plays, and how to skip it. `Hero.astro` adds it to the home page |
| `src/home-intro/` | The intro itself. `timeline.ts` has its timing, and `gear-large.txt` and `gear-small.txt` are the ASCII gear |
| `src/styles/custom.css` | Colors and small style changes |
| `src/assets/branding/` | The team logo and gear mark, for light and dark themes |
| `public/models/` | 3D models that students can download and print |
| `src/site-url.mjs` | The site's public address |
| `scripts/check-site.mjs` | The check that `pnpm check` runs. `check-layout.mjs` is the part that reads the page layout |
| `test/` | Tests for the check and the built site |
| `astro.config.mjs` | Site title and sidebar |
| `CONTEXT.md` | The words we use on the site and what they mean |

`package.json` lists `satteri` only because Starlight's `<Steps>` can't find it under pnpm otherwise. Keep it on the same version as Starlight's own.
