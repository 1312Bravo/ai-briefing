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
- [x] Use `draft` for review, `main` for approved editions, and GitHub Pages for hosting.
- [x] Schedule weekly drafts for Monday 05:30 Europe/Ljubljana. Subscriptions are deferred.
- [x] Inspect the active weekly task and its completed December 28 draft result. Automatic publication under the revised task remains to be verified in a later run.
- [x] Refine the interface preview following the agreed visual direction.

## Peer review and practical value

- [x] Add a focused review round between the first draft and copy editing, with specific responsibilities and recorded resolutions.
- [x] Strengthen practical examples in What's New and Current State, including inputs, a prompt or action, an expected result and a separate check.
- [x] Give article titles a dedicated copy-editing pass and check them against the final articles.
- [x] Review the instructions with specialists and validate references, agent definitions and example rendering.

The initial implementation uses the existing sections and Markdown format. A separate practical tab or special edition remains a product option for discussion.

Validation covered eight skills, seven agent definitions and 86 local links. A temporary report fixture confirmed that the news exercise renders as visible Try it, Example prompt and Check paragraphs above Read more, with the existing task prompt intact. The workflow advisor and copy editor reviewed the approach, and a fresh fact checker found no material instruction inconsistencies. The illustrative answer key was checked against its source notes. A complete edition using the revised review sequence remains to be evaluated.

## Dedicated pricing analyst

- [x] Add a pricing-analysis skill and pricing_analyst agent for public billing research and task-specific value recommendations.
- [x] Separate capability and billing responsibilities, integrate both handoffs and update regular team routing.
- [x] Structure quick choices, provider guidance and row notes using the existing report format.
- [x] Validate discovery files, references, representative behavior and format compatibility, then obtain independent review.

The existing sections and table schema are retained. The change concerns the Pricing & Value summary and notes. Provider filtering of explanatory prose and richer row disclosures remain design options for discussion.

Validation covered nine skill definitions, eight agent TOML files and 95 local links. The bundled skill validator lacked PyYAML, so direct metadata and reference checks were used. A temporary report fixture verified structured pricing prose and inline row labels while preserving table columns and example bills. Both existing reports parse. A general subagent following the new pricing definition passed a fictional billing and recommendation trial, including tier thresholds, annual subscription terms and insufficient task evidence. The model analyst reviewed the responsibility split, the designer reviewed format constraints from source, and a fresh fact checker found no material gaps. Native discovery of the new role and a live pricing-research run remain unverified. Published reports and the external schedule were not changed.

## December 28 republication

- [ ] Publish the approved peer-review and pricing-agent instructions to main.
- [ ] Research and revise the December 28 issue using a December 28 05:30 Europe/Ljubljana cutoff and news through December 27.
- [ ] Complete specialist peer review, title editing, independent fact checking and format/rendering checks.
- [ ] Publish the validated revision and verify the Pages deployment and saved content.

Preserve the publication date and previous issue. Mark retrospective verification accurately and keep later developments outside this edition.

## Editorial skills

- [x] Add reusable research, model analysis, workflow advice, writing, editorial style and fact-checking skills under `.agents/skills/`.
- [x] Connect the skills through `prompts/briefing.md` and document local and cloud usage.
- [x] Validate skill metadata, reference links and workflow handoffs.
- [x] Review role boundaries and add an editor-in-chief skill for commissioning, coordination and final editorial review.
- [x] Strengthen specialist handoffs, revision handling and evidence checks, then validate all seven skills and 43 local reference links.
- [x] Add six native Codex agent definitions linked to the specialist skills, with editor-in-chief in the main thread.
- [x] Connect agent dispatch, handoffs and revision routing in repository instructions and document usage.
- [x] Validate six TOML definitions, seven skills and 51 local links. Smoke-test a fresh fact-checker handoff through the general-subagent fallback using fictional evidence.
- [x] Confirm native custom-agent discovery. Named copy editor and newspaper designer ran in the team review.
- [x] Run the existing December 28 issue through all six named editorial roles. Correct evidence and pricing caveats, expand reading descriptions and review the revised rendering. This was an existing-issue trial, without a new market-discovery pass or empirical model trials.
- [ ] Verify skill loading in the scheduled cloud environment before relying on automatic discovery.

## Newspaper design and editorial structure

- [x] Add an on-demand newspaper designer skill and Codex agent grounded in the existing minimalist design.
- [x] Clarify per-edition section balance, article depth and headline responsibilities in the existing editorial skills.
- [x] Document when design work runs and the discussion required before substantial visual changes.
- [x] Validate eight skills, seven agent definitions and 61 local links. Smoke-test the designer's scope and style preservation through a general subagent following its saved definition, with code inspection only.

## Designer review and refinements

- [x] Review the existing source with the newspaper designer. Browser inspection exposed an older served build that does not match the workspace assets.
- [x] Refine focus indicators, model-guide minimum width, workflow subtitle weight and numeric pricing columns. Record reusable decisions in `notes/ui-style.md`.
- [x] Pass 27 Python tests, four JavaScript tests and the strict build for both editions.
- [x] Restore current-build browser access through the host preview at port 8768. Confirm the revised Overview and Worth Your Time presentation on desktop and a 390px viewport during the second editorial pass.
- [x] Verify desktop pricing fit, mobile provider wrapping and table containment, archived masthead and revised reading layout with keyboard navigation.
- [ ] Visually verify print pagination and clipping. The tools did not expose a usable print preview. Print-only table sizing was corrected from source inspection, and expansion restoration has automated coverage.

## Second editorial refinement

- [x] Review the current issue with the copy editor and inspect the live reading layout using the designer's recommendations.
- [x] Apply six wording edits and refine Worth Your Time title hierarchy, preserving source links, navigation targets, pricing rows and visual identity.
- [x] Pass 27 Python tests, four JavaScript tests and the strict build. Verify the revised Overview and Worth Your Time on desktop and a 390px viewport, then restore the normal viewport.

## Filter presentation

- [x] Simplify provider choices into wrapping plain names, quiet group labels, fewer rules and one shared search hint.
- [x] Verify desktop and 390px presentation, multi-selection and removal, provider-search hiding, model alternatives and task filtering. Pass four JavaScript tests, syntax checks and the strict build.
- [x] Flatten the provider selector into one alphabetical index with an inline All providers reset. Verify multi-selection/reset in pricing and news, desktop and 390px presentation, four UI tests and the strict build.

## Editorial priorities and UI cleanup

- [x] Update five editorial skills and shared prompts for main-provider research attention with relevance determining publication and depth.
- [x] Require informative Worth Your Time paragraphs grounded in inspected material and preserve the renderer's bullet format.
- [x] Remove search borders and focus boxes, use an underlined label for keyboard focus, and remove the news provider-coverage explanation. Verify the live controls, eight skills, UI tests and strict build.
- [x] Agree on useful visible articles with optional inline background for news and worked examples for workflows.
- [x] Add optional H5 report markers, validated parsing, accessible inline disclosures and print handling while preserving older issues.
- [x] Add comparison methodology to the lead Codex story and an illustrative spreadsheet reconciliation example. Pass 34 Python tests, six UI tests and the strict build. Verify news keyboard expansion and mobile worked-example rendering. Print opening/restoration is tested automatically, with visual print layout still pending.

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
- Use the shared collapsible alphabetical provider index in What's New. Start with **All providers** and allow multiple selections.
- **Current State** organizes workflows into Everyday Use, Writing & Communication, Programming, Data & Analysis, and Design & Creative Work. Include areas with useful advice and add another area when a distinct reader need calls for it.
- Within each area, group recommendations by task. Data & Analysis can include spreadsheet work, modeling, and evaluation. Design & Creative Work can include visual exploration, layout, and refinement.
- For each task, give a suggested model or tool, why it fits, and a practical workflow. Include pricing or access details where they affect the choice.
- **Pricing & Value** has its own issue page. Give readers comparable example costs and plan-access notes, then offer a filterable provider table with separate input and output rates.
- [x] Update the Markdown format, editorial prompts, and pilot preview. Keep the older report format readable in the archive.
- [x] Align the editorial prompts on relevance, dated coverage, cross-provider pricing, and evidence for recommendations.
- [x] Review and revise the December 27 rehearsal against the December 22 published pilot.

## Code maintenance

Goal: make future changes easier while preserving report formats, site output and the existing interface.

- [x] Fix malformed pricing rates and add parser and build regression coverage.
- [x] Separate report parsing from build orchestration and share strict validation with publishing.
- [x] Move frontend formatting and link helpers out of the application entry point.
- [x] Refresh contributor instructions and stale status notes.
- [x] Run tests, compare existing edition data and rendering, and review the final diff.

Validation: 27 Python tests and four JavaScript tests pass, along with the strict build and application syntax checks. Both existing editions produce byte-identical data; all 20 section renders, including archive variants, match the original output. No runtime dependencies or visual changes were added. Broader product and architecture decisions remain in the sections above.

## Scope note

Python implements public reads and settings loading. Authenticated writes, search, and scheduling use the existing cloud agent tools. The production schedule is managed outside the repository. Check its saved configuration and results before reporting its status.

## Team validation and follow-through

- [x] Resolve conflicting masthead guidance and stale workflow notes.
- [x] Add a compact issue brief and review outline and published correction guidance.
- [x] Verify desktop, mobile, archive and pricing presentation of the approved design. Visual print verification remains above.
- [x] Run the current issue through all six editorial roles, including source-based Worth Your Time revisions and fresh final fact checking.
- [x] Inspect and update the existing scheduled task's instructions while preserving its cadence and publication authorization. Read back the saved prompt and unchanged schedule, timezone and enabled state.
- [x] Review the completed changes, validate skill references and format, and record remaining limitations in `notes/team-review.md`. All 40 tests and the strict build pass.
