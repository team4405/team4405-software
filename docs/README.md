# Docs

These documents are for people who work on the site. They aren't pages on the site, but this repo is public, so anyone can read them.

## Ask an AI to change the site

You don't need to know how the site is built.

1. Copy the repo to your laptop. Anyone can copy it. To send a change back, ask a mentor for access on GitHub.
2. Open the repo's folder in your AI coding tool, such as Claude Code, Codex, Gemini CLI or Cursor. It should read the rules in [AGENTS.md](../AGENTS.md) by itself. If it doesn't seem to know them, type: **"Read AGENTS.md first."**
3. The first time, ask: **"Check that I have what the README says I need, then install the site's packages."**
4. Say what you want in your own words. Name the page and the section, and paste the sentence you mean if you can.
5. Ask to see it: **"Start the preview and give me the link."**
6. When you are happy, say: **"Commit this on a branch and open a pull request."** A mentor reviews it. Nothing is live until it is merged to `main` on GitHub and Netlify publishes it.

An AI chat that can't open your files can help with wording, but it can't make or check the change.

### Requests that work well

Fill in the blanks with what you saw or did.

- "On the New motor controller page, answer the owner question about labels. The software mentor says we make them with ___."
- "In 'Update the firmware', the button I saw said ___. I used REV Hardware Client version ___ on Windows 11. Fix that step."
- "Students get lost in 'Do the still test' on the gyro page. Make it clearer, but don't change what they do."
- "A student who didn't write or correct the New motor controller page followed 'Pick a CAN ID' on real hardware: ___. The software was ___, version ___, and the date was ___. Mark that section tested."
- "Add this screenshot to step 3 of 'Install PathPlanner' on the laptop page."
- "List the owner questions about the swerve page that we can answer now. Don't change anything."

### What an AI can't do alone

- **See your screen or your robot.** Tell it the exact words you saw, the app and its version, and Windows or Mac.
- **Say that a section is tested.** Only a [robot test](../CONTEXT.md) counts, and a student has to do it.
- **Answer for the team.** Questions about how we do things go to the software mentor.
- **Decide that something is safe.** A mentor reviews every change to a safety step or a warning.

### Keep private things out

Don't put robot values, robot code, strategy, passwords, or anyone's name or username in a request, a screenshot or the repo. The author guide lists [what we publish](author-guide.md#what-we-publish). If something private gets into the repo, tell the software mentor right away. Deleting it in a later change doesn't take it out of the history.

## What is in this folder

| Document | Use it for |
| --- | --- |
| [updating-content.md](updating-content.md) | Short steps for each kind of change. Written for AI assistants, and people can follow them too |
| [author-guide.md](author-guide.md) | How to write a page, what we publish, and when a section goes back to "not yet tested" |
| [page-template.mdx](page-template.mdx) | The start of a new page |
| [owner-questions.md](owner-questions.md) | Every open question for the owner, grouped by page |
| [writing-comparison/](writing-comparison/) | Three drafts of one page, for choosing a writing style. Don't edit them |
| [agents/](agents/) | Settings for the tools that hand issues to AI agents. Not needed for a content change |

Two more are in the main folder: [CONTEXT.md](../CONTEXT.md) says what our words mean, and the [README](../README.md) covers the site's code and its checks.
