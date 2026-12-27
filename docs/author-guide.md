# Author guide

How to write a procedure, a bench exercise or a lesson. [CONTEXT.md](../CONTEXT.md) says what those words mean. The home page, link pages and "not written yet" pages don't use this layout.

## Start a page

1. Copy [page-template.mdx](page-template.mdx) into the folder for its kind, and give it a short lowercase name, such as `new-motor-controller.mdx`.

   | Kind | Folder |
   | --- | --- |
   | Procedure | `src/content/docs/procedures/` |
   | Bench exercise | `src/content/docs/bench-exercises/` |
   | Lesson | `src/content/docs/lessons/` |

2. Replace everything in `[square brackets]`. Delete the notes and examples you don't need.
3. Add the page to `sidebar` in `astro.config.mjs`, in the group for its kind: `Procedures`, `Bench exercises` or `Lessons`. If the group isn't there yet, add it. Keep the groups in that order, between Home and Learn Java.

   ```js
   sidebar: [
   	{ label: 'Home', link: '/' },
   	{ label: 'Procedures', items: ['procedures/new-motor-controller'] },
   	'learn-java',
   	{ slug: 'cameras-and-photonvision', badge: 'Not written yet' },
   ],
   ```

   Each item is the page's folder and file name, without `.mdx`. The menu shows the page's title.
4. Run `pnpm check` and fix what it lists.
5. Read the page at phone width with `pnpm dev`.

## The data at the top

```yaml
learn: how to read the gyro from code
status:
  owner: Software mentor
  sections:
    - name: Give it a CAN ID
      state: not yet tested
    - name: Update the firmware
      state: tested
      hardware: SPARK MAX with a NEO
      software: REV Hardware Client 2.0.1
      date: December 20, 2026
```

- `learn` is for bench exercises and lessons only. It finishes the sentence "What you'll learn:".
- `owner` is a role, never a name. Only the roles listed in `src/page-layout.mjs` are accepted. Today that is just `Software mentor`.
- `sections` lists every section under Steps, in the same order as on the page.
- Each section needs its own name. It can't match another section or a main heading such as Safety, even with different punctuation.
- A tested section needs all three: hardware, software with its version number, and date. Write the date like `December 20, 2026`. It can't be in the future.
- Put quotes around any text that has a colon, or a space and then `#`, such as `"SPARK MAX #2"`. Without quotes, everything from the `#` on is lost.

The status box and the section labels are made from this data. Don't write either one by hand.

## The layout

Every page has these parts, in this order. The check fails if one is missing, moved or renamed, or if you add another `##` heading.

1. What you'll learn (bench exercises and lessons only; comes from `learn`)
2. Status box (comes from `status`)
3. `## When to use this`: also the place for background, under a `###` heading
4. `## What you need`: tools, parts, and software with versions
5. `## Safety`: the hazards in this job. If there are none, say so. If the job uses a battery, a motor or a robot, the first rule is that a mentor is always present
6. `## Steps`
7. `## Done when`: a check that the whole job worked
8. `## If it doesn't work`: the likeliest failures, and who to ask

### Sections

Split Steps into sections. A section is a group of steps that can be tested on its own. Even a short page has at least one. Steps that need different hardware go in their own section.

Start each section with its heading, using the same name as in the data. Don't use `###` for it. Nothing goes between `## Steps` and the first section, not even a sentence, because it would have no test state.

```mdx
<SectionHeading name="Give it a CAN ID" />
```

To link to a section, use its name in lowercase, with a hyphen in place of spaces and punctuation: `#give-it-a-can-id`. An apostrophe becomes a hyphen too, so "Check it's current" is `#check-it-s-current`.

### Steps

- One action in each step.
- Add `**You should see:**` where the student needs to know it worked.
- Use `<Steps>` for the numbers, and `<Tabs syncKey="os">` where Windows and Mac differ. The template shows both.

### Notes between steps

`<Steps>` can hold only one numbered list. To put a note between two steps, indent it by three spaces so it is part of the step above it. From step 10 on, use four spaces. If the indent is wrong, the build stops.

```mdx
<Steps>

1. Open the **Firmware** menu.

   <Aside type="caution" title="Question for the owner">
   Is this menu name still right in the 2027 version?
   </Aside>

2. Pick the newest version.

</Steps>
```

### Images

Put a page's images in `src/assets/`, in a folder with the same name as the page. Then add the image where it belongs, indented like a note if it is part of a step:

```mdx
![The CAN ID box in REV Hardware Client, set to 1](../../../assets/new-motor-controller/can-id.png)
```

The words in `[ ]` describe the image for someone who can't see it. The check fails without them. Before you add a screenshot, make sure it shows no names, logins or robot values.

## Content rules

- Write a page only if we have our own way of doing the job.
- Write out every step in order, even the ordinary ones. Link out for background, other options, downloads, and long vendor instructions that change often.
- Write for the 2027 robot. Where a step differs, add a short note titled "On the 2026 robot". Lessons use AdvantageKit's 2026 template until it has a swerve template for 2027.
- Give full steps for Windows and Mac. Nearly all of our students use Windows, so put its tab first and test those steps first. Work on the real robot, a Systemcore or the bench rig uses the software laptop, which runs Windows, so new steps for it need no Mac tab. For Linux, link to the official docs.
- Open and read a source before you state a fact from it. If you can't confirm something, add a "Question for the owner" note where it comes up.
- Use short, plain sentences. Readers are high school students, and some are new to this.

### What we publish

Team rules are public. Robot values are not.

| OK to publish | Never publish |
| --- | --- |
| Usual current limits: 20 A for NEO 550s and light loads, 50 A for drive, shooter and magazine | The CAN ID list |
| How to pick a CAN ID | Swerve offsets, measured wheel radius and gains |
| What a good result looks like | Robot code and strategy |
| File and constant names, to show where a value is kept | Passwords, logins, and the names or usernames of students or mentors |

## Test states

Every new section starts as `not yet tested`. Only a robot test changes that: a student who didn't write or correct the page follows it on real hardware, using only the page. A review doesn't count, by a person or by AI.

### When a section goes back to "not yet tested"

| Change | Result |
| --- | --- |
| Typo, clearer wording or a new photo | Stays tested |
| A step is added, removed or done differently | That section goes back |
| New hardware | Sections that depend on it go back |
| New season's software, or beta to full release | Setup pages go back |
| Small software update in season | Stays tested unless someone reports a problem |

Whoever changes the page updates the label in the same pull request. To send a section back, set `state: not yet tested` and delete its `hardware`, `software` and `date` lines.
