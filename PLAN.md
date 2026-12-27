# AI Newsletter plan

## Goal

Build an AI newsletter for a broad audience. Each issue covers what changed and gives readers a practical guide to the models, tools, and workflows they can use.

## Decisions

- Develop collaboratively, one agreed part at a time.
- Organize integrations under `connectors/` and keep prompts separate.
- Keep connectors independent of the eventual interface.
- Use Python for executable logic and JSON for configuration.

## Progress

- [x] Verify GitHub integration and a scheduled cloud write on a test branch.
- [x] Prepare GitHub, research, and scheduling connector contracts and agent instructions.
- [x] Document connector limitations and project decisions.
- [x] Add Python public GitHub reads, static source fetching, a configuration loader, and command-line checks.
- [x] Prepare English briefing prompts reflecting the reader's priorities and two levels of detail.
- [x] Draft a first briefing and record the proposed generator settings.
- [x] Review the pilot and carry its editorial improvements into the prompts.

## Next decisions

- [x] Agree on Python and implement the first executable connector operations.
- [x] Define the dated Markdown format and load the newest valid issue in the site.
- [ ] Verify which model and reasoning settings the cloud scheduler exposes and check allowance consumption on a representative run.
- [x] Choose GitHub `draft` for review, `main` for approved editions, and GitHub Pages for the public site.
- [x] Choose weekly Monday draft runs at 05:30 Europe/Ljubljana. Subscriptions are deferred.
- [ ] Enable and verify the weekly cloud draft run.
- [ ] Configure GitHub Pages for approved editions from `main`.
- [x] Refine the interface preview following the agreed visual direction.

## Newsletter interface

- [x] Present each dated report as a newspaper-style issue with a separate page for each major section.
- [x] Open the latest issue by default and link to older issues through the archive.
- [x] Show an estimated reading time and keep the overview concise.
- [x] Add front-page headlines that link directly to dated stories and workflow tasks.
- [x] Add compact mobile provider controls for longer lists and clearer orientation in archived issues.
- Keep the issue readable on mobile and in print. Review the design after publishing more editions.

## Editorial and navigation

- Start with a brief editor’s overview, then **What’s New** and **Current State**. Each archived issue should show what changed and what was recommended at the time.
- **What’s New** covers developments since the previous issue, including model releases, tool updates, and meaningful changes to price, availability, or recommendations.
- Cover relevant model providers broadly, including open-weight developers. Use provider names for model releases and cover tools such as Cursor and Codex where readers use them.
- Use a compact tab row within What’s New. Start with **All providers** so readers can scan the issue, then let them switch to one provider.
- **Current State** organizes workflows into Everyday Use, Writing & Communication, Programming, Data & Analysis, and Design & Creative Work. Include areas with useful advice and add another area when a distinct reader need calls for it.
- Within each area, group recommendations by task. Data & Analysis can include spreadsheet work, modeling, and evaluation. Design & Creative Work can include visual exploration, layout, and refinement.
- For each task, give a suggested model or tool, why it fits, and a practical workflow. Include pricing or access details where they affect the choice.
- **Pricing & Value** has its own issue page. Give readers comparable example costs and plan-access notes, then offer a filterable provider table with separate input and output rates.
- [x] Update the Markdown format, editorial prompts, and pilot preview. Keep the older report format readable in the archive.
- [x] Align the editorial prompts on relevance, dated coverage, cross-provider pricing, and evidence for recommendations.
- [x] Review and revise the December 27 rehearsal against the December 22 published pilot.

## Scope note

Python implements public reads and settings loading. Authenticated writes, search, and scheduling use the existing cloud agent tools. No production schedule is configured by this preparation.
