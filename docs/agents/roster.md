# Agent roster

The agents this repo routes issues to. Trimmed by hand to the ones that fit this
repo. Re-running `triage --setup` replaces this file with every installed agent
and drops `general-purpose`, so trim it again afterward.

## general-purpose

Use when the issue is about writing or changing page content: procedures, bench
exercises, lessons, and the Java code and VS Code snippets a lesson uses. Built into
Claude Code, so `triage --setup` does not find it.

## web-agents:frontend-developer

Use when the issue is about the site itself: the Astro and Starlight setup, layout,
components, styling, navigation, stub and link pages, and the checks on the built
site. Use when the user asks to build, implement, add, or change HTML/CSS or vanilla/TS browser JavaScript, lay out or make a page responsive, fix CSS layout, write an accessible component without a framework, add a custom element, or wire up a build. Not for React (use react-developer) or Drupal Canvas/SDC.
