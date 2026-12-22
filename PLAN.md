# AI Briefing plan

## Goal

Build a structured AI briefing for news, model comparisons, prices, and task recommendations, with cloud generation using existing account allowance.

## Decisions

- Develop collaboratively, one agreed part at a time.
- Organize integrations under `connectors/` and keep prompts separate.
- Keep connectors independent of the eventual interface.
- Use Python for executable logic and JSON for configuration, with the interface design still open.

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
- [ ] Choose storage, publishing destination, and hosting.
- [ ] Agree on report cadence and notification preferences before scheduling recurring work.
- [x] Refine the interface preview following the agreed visual direction.

## Interface refinement

Maintain the interface under `ui/` using the agreed neutral palette, restrained blue accents, plain labels, and content-first reading experience. Build the site from dated reports for local preview.

- [x] Establish clearer typography, hierarchy, spacing, and responsive navigation.
- [x] Refine all six sections and add useful reading interactions.
- [x] Check the interface and document local preview instructions.

The original design preview was checked in Chrome on desktop and at 390px. The site now builds from Markdown and includes a four-column model choice table on Overview. Hosting remains a separate step.

## Scope note

Python implements public reads and settings loading. Authenticated writes, search, and scheduling use the existing cloud agent tools. No production schedule is configured by this preparation.
