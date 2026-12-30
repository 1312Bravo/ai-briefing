# Project decisions

- Keep useful news explanations and workflow steps visible, with optional inline expansions for deeper background and worked examples. Store supporting content beneath an H5 Read more or Worked example marker at the end of the relevant article. Preserve older issue formats and dated anchors. Print includes supporting content and restores the reader's disclosure choices afterward.

- Give OpenAI, Anthropic and Google extra research attention for everyday and coding use. Reader relevance, practical availability, novelty and evidence determine news selection, order and depth. Other providers can lead when warranted. Avoid provider quotas and preserve broad pricing coverage.
- Worth Your Time entries use short descriptive paragraphs, usually three or four purposeful sentences on the topic, argument or approach and a concrete takeaway. Base them on inspected content, attribute claims and disclose access limits. Preserve the existing single-line Markdown bullet format.

- Use nine newspaper team skills under `.agents/skills/`. The editor-in-chief owns commissioning, priorities, section balance, intended article depth, assignments, revision routing and final editorial review. Seven regular specialist skills cover research, model analysis, pricing analysis, workflow advice, writing, copy editing and fact checking. The newspaper-design skill maintains the reusable visual system when needed. Keep `prompts/briefing.md` as the production entry point and existing prompts as shared editorial references.
- Run Codex newsletter production with the main thread as editor-in-chief and eight project agent definitions under `.codex/agents/`. Use seven for regular editorial work and commission the newspaper designer for requested improvements or concrete layout problems. Each specialist follows one primary skill. Inherit model, reasoning, tools and permissions from the parent. Keep editorial output in returned handoffs unless specific output files are assigned, and let the main thread integrate the shared draft. Respect runtime concurrency limits and dependencies between assignments.
- Use fresh contexts for final fact checking when supported. If named agents have not loaded, general subagents can explicitly follow their definitions. Report that fallback and any sequential self-review. Scheduled cloud delegation remains unverified.
- Keep factual findings traceable through revisions. Final editorial review resolves material findings using corrections, qualification or omission and reports remaining limitations. Publication follows the user's authorization, including an existing scheduled publication instruction. Describe review by the same agent as self-review.
- Coordinate issues with the compact outline in `prompts/issue-review.md`. Use `notes/corrections.md` for dated factual corrections and substantive updates to published editions.
- Editorial styling applies to issue content. The editor-in-chief gives flexible length guidance, the writer follows the story treatment and the copy editor owns headline wording. Newspaper design follows `notes/ui-style.md` and improves the existing minimalist style. Discuss substantial visual changes with the user before implementation. Routine editions reuse the shared template. Verify explicit skill-file access in the scheduled cloud environment before depending on automatic discovery.

- Keep dated Markdown reports in GitHub as the source for the site. The build uses the newest structurally valid report and keeps previous valid editions in Archive.
- Group the issue into an overview, What's New by provider, and Current State by area of work. Include practical tasks such as planning, programming, analysis, modeling and design when relevant.
- Use a standing cross-provider reference covering supported models documented in API catalogs or subscription products, with dated source links and a short comparison when it helps readers choose. Include older callable versions and mark channel-specific shutdown dates. Exclude retired or redirected aliases from actionable comparisons and group equivalent snapshots. Keep one row per model, put product access in Details, and show API rates only when verified. Keep recommendations selective.

- Use newspaper-style section pages with a shared issue date and masthead. Provide Latest and Archive navigation.

- Use plain text labels throughout the interface. Avoid pill and bubble styling for categories.

- Use a clean neutral interface with white, gray, charcoal and restrained blue accents. Omit generic taglines and explanations of the app’s purpose. Start with useful report content.

- Build collaboratively and discuss major architecture, storage, deployment, billing, and AI behavior choices before implementation.
- Use `ui/` for the interface, `core/` for shared logic, and `connectors/` for external integrations as needed.
- Keep report parsing and validation in `core/report_parser.py` and static-site orchestration in `core/build_site.py`. Local previews skip invalid editions; publication uses the same loader in strict mode and rejects invalid dated reports before writing output. Keep shared frontend helpers in `ui/shared.js`, followed by the renderer and application as deferred scripts. Use standard-library Python tests and Node's built-in test runner without adding application dependencies.
- Use the tested ChatGPT scheduled cloud workflow with connected GitHub tools and account allowance. No separately billed AI API integration is planned.
- Keep agent prompts under `prompts/`, separate from connector definitions and future application code.
- Use Python for executable project logic and JSON for configuration. Initial connectors use Python 3.11+ and the standard library.
- Python handles public source fetching, public GitHub reads, and configuration loading. The cloud agent performs research search, GitHub writes, and scheduling through its connected tools.
- The publication is named Bravo AI Newsletter. The existing remote repository remains `1312Bravo/ai-briefing`.
- Store editions as Markdown in GitHub. Review drafts on `draft`, publish approved editions on `main`, and host the site with GitHub Pages. Schedule drafts Mondays at 05:30 Europe/Ljubljana. Subscriptions and notifications are deferred.
- Reports use English. A substantial complete issue may take roughly 10–20 minutes to read. Let the material determine the length.
- Prioritize accuracy and reliability, then usage and cost. Include reasoning effort, confidence, practical examples and meaningful changes from previous reports.
- Start the report generator with GPT-6.2 Sol at Medium reasoning and Standard speed where the scheduler offers those settings. Validate quality and allowance consumption before enabling recurring reports.
- Generate the weekly draft at 05:30 each Monday in Europe/Ljubljana, including local daylight saving changes. The news window ends on the previous complete local day.
- Use `main` for published issues and GitHub Pages for the public site. Prepare drafts on `draft` for review. Allow on-demand editions through the connected agent using the same validation process.
