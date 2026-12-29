# Bravo AI Newsletter

An AI report covering model releases, pricing, and recommendations for coding and everyday work.

## Project status

The ChatGPT scheduled cloud workflow has researched and written a test report to GitHub. Each newspaper-style issue leads with What's New by provider and follows with a Current State guide organized by area of work. Weekly drafts are prepared on `draft` for review. Approved editions on `main` are published through GitHub Pages.

## Public website

[Open Bravo AI Newsletter](https://1312bravo.github.io/ai-briefing/). The [Pages workflow](.github/workflows/pages.yml) validates and deploys editions from `main` when reports or site files change. Drafts on `draft` remain outside the website until approved and copied to `main`.

## Interface preview

News stories can include an inline Read more section, and Current State tasks can include See a worked example. These optional expansions keep background and examples on the same page. Essential explanations, steps and checks remain visible. Use the H5 markers described in [the report format](prompts/report.md) to author them. Older editions retain their existing presentation.

From the repository root, run these commands, then open [the local preview](http://127.0.0.1:8765). Run the build again after adding or editing a report.

```powershell
py -3 -m core.build_site
py -3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

If the Python launcher cannot find an installation, run the commands with the full path to your Python executable in place of `py -3`.

Keep dated editions in `reports/` using the [report format](prompts/report.md). The site opens the newest structurally valid issue and lists all valid issues in Archive. Each major section has its own page, and section links preserve the date when reading an archived issue. The build skips invalid issues and reports the validation errors. Editorial verification of sources remains part of [report validation](prompts/validation.md).

Edit `ui/styles.css` for appearance, `ui/issue.js` for issue rendering, and `ui/app.js` for reading interactions. Shared date formatting, HTML escaping and edition links live in `ui/shared.js`. The static build uses the Python standard library.

## Development checks

Use Python 3.11 or later. Node.js 22 or later is used for the JavaScript tests; the website itself needs no Node.js runtime or package installation.

```shell
python -m unittest discover -s tests -v
node --test tests/test_ui.cjs
python -m core.build_site --strict
```

On Windows, use `py -3` in place of `python` when the launcher is configured, or use the full path to a working Python executable.

The normal preview build skips invalid dated reports and keeps valid issues in the archive. `--strict` rejects any invalid dated report before writing site files. Both modes reject a build with no valid reports and leave existing output untouched on report validation failure. The Pages workflow runs both test suites and the strict build before deploying.

Parser and build tests use small fictional editions in `tests/fixtures/reports/`, including the older report format. JavaScript tests load the shared helpers and renderer without the application or a browser DOM. When changing interactions, also check navigation, filters and prompt copying in the local preview.

## Editorial skills

The production workflow in [the briefing](prompts/briefing.md#skill-workflow) uses the main Codex agent as editor-in-chief, supervising seven regular editorial agents and one designer used when needed. Each specialist follows one primary skill and its linked editorial references.

| Newspaper role | Codex agent | Primary skill |
| --- | --- | --- |
| Editor-in-chief | Main thread | [editor-in-chief](.agents/skills/editor-in-chief/SKILL.md) |
| Research reporter | [research_reporter](.codex/agents/research_reporter.toml) | [ai-research](.agents/skills/ai-research/SKILL.md) |
| Model analyst | [model_analyst](.codex/agents/model_analyst.toml) | [model-analysis](.agents/skills/model-analysis/SKILL.md) |
| Pricing and value analyst | [pricing_analyst](.codex/agents/pricing_analyst.toml) | [pricing-analysis](.agents/skills/pricing-analysis/SKILL.md) |
| Service journalist | [workflow_advisor](.codex/agents/workflow_advisor.toml) | [workflow-advice](.agents/skills/workflow-advice/SKILL.md) |
| Staff writer | [staff_writer](.codex/agents/staff_writer.toml) | [newsletter-writing](.agents/skills/newsletter-writing/SKILL.md) |
| Copy editor | [copy_editor](.codex/agents/copy_editor.toml) | [editorial-style](.agents/skills/editorial-style/SKILL.md) |
| Fact checker | [fact_checker](.codex/agents/fact_checker.toml) | [fact-checking](.agents/skills/fact-checking/SKILL.md) |
| Newspaper designer, when needed | [newspaper_designer](.codex/agents/newspaper_designer.toml) | [newspaper-design](.agents/skills/newspaper-design/SKILL.md) |

Agent definitions live in `.codex/agents/`, Codex's project discovery directory. Skills live in `.agents/skills/`. The definitions contain the assignment boundaries and instructions to read each primary skill. They inherit the parent's model, reasoning settings, tools and permissions. No model or permission overrides are configured. See the [official custom-agent guide](https://learn.chatgpt.com/docs/agent-configuration/subagents#custom-agents) for the file format.

In a Codex session that discovers repository skills, invoke a focused skill by name, for example `$editorial-style`, and identify the draft to edit. For a full issue, invoke `$editor-in-chief` or ask the agent to follow `prompts/briefing.md` with the desired coverage window and draft destination. If newly added skills are absent from the session's skill list, open a fresh session or explicitly ask the agent to read the relevant `SKILL.md`.

The editor-in-chief keeps an issue brief, selects stories after research and routes revisions to the relevant desk. The usual sequence is research, commissioning, model and pricing analysis, workflow advice, writing, focused specialist peer review, copy editing and fact checking, followed by final editorial review. The [peer-review guide](prompts/peer-review.md) assigns news framing to the researcher, capabilities to the model analyst, billing and value claims to the pricing analyst, and practical usefulness to the workflow advisor. The writer addresses findings, the copy editor gives titles a dedicated pass, and material corrections receive targeted rechecks. Human approval governs publication. Review performed by the same agent is described as self-review.

The pricing analyst researches public API rates, subscription terms and usage limits, and develops value recommendations with the model analyst's task evidence. Pricing & Value uses structured quick choices, selective provider guidance and labeled row notes alongside the existing table. These editorial additions use the current report format. Provider guidance in the introduction remains independent of table filters. See [the editorial decisions](notes/editorial-workflow.md#pricing-and-model-choices) for scope and responsibilities.

Practical examples belong in What's New as well as Current State. Suitable news articles can include a short Try it, an Example prompt and a separate Check, using ordinary paragraphs. Current State supports fuller workflows, task prompts and optional worked examples. See the [editorial decisions and example](notes/editorial-workflow.md) for a small exercise and the distinction between an illustrative answer and an actual model trial.

For every edition, the editor-in-chief sets section balance and assigns story treatments such as lead, standard article or brief update. The writer follows that guidance, and the copy editor refines titles and prose. Length guidance stays flexible so major developments receive useful depth and minor updates stay concise.

The newspaper designer maintains the reusable template and visual system. Commission it for requested improvements or specific layout problems. Routine issues reuse the established design, with warm paper, dark ink, a Georgia Bravo wordmark, a smaller Segoe UI descriptor, Segoe UI headings and body, thin rules and restrained navigation. Small refinements can proceed within an implementation assignment. Substantial changes to the brand, typography, palette, navigation or reading layout are discussed with the user before implementation.

Before publication, the editor-in-chief reviews the rendered edition on desktop and a narrow screen for headline wrapping, expanded articles and pricing-table fit, then records what was checked and any limitations in the review note. Bring concrete layout problems to the designer. Shared-template changes also need current and archived issue checks, keyboard review and relevant print verification.

For example, ask Codex to run the following task from this repository.

```text
Use the newspaper team to prepare a draft edition. Follow prompts/briefing.md,
delegate the specialist work, and return the draft Markdown and review note.
```

The main thread delegates bounded tasks and collects results. Specialists return handoffs by default, and the main thread integrates the shared draft. Independent assignments may run in parallel within the current session's limits. Final fact checking uses a fresh agent context when available. Skills remain available for focused work without running the complete team.

For a design review, ask for a focused assignment such as the following.

```text
Have newspaper_designer review headline spacing and pricing-table readability.
Follow the current newspaper style and return findings and proposed refinements.
Discuss substantial visual changes with me before implementing them.
```

If the current session does not expose newly added custom agents, use a fresh Codex session to load the project definitions. The team instructions also support a fallback in which general subagents explicitly read the matching TOML instructions and skill. Report the actual execution mode. If subagents are unavailable, use sequential execution and disclose self-review. Instructions limiting file edits describe agent behavior and do not create a separate sandbox.

Skills depend on linked prompts and connector guides in this repository. Keep those references available alongside them. The prompts remain the shared editorial rules and report schema. Skills define each stage's inputs, work and handoff.

For scheduled cloud runs, the task must explicitly read the briefing and skill files from the branch containing them when automatic discovery is unavailable. Verify that access in a trial run. Adding these files does not update an existing schedule or configure separate agents. Draft review and publication approval follow the existing workflow.

Use the [issue brief and review outline](prompts/issue-review.md) to coordinate an edition and report completed checks. Apply the [correction guidance](notes/corrections.md) when revising a published issue. The [scheduling guide](connectors/scheduling/README.md) defines the canonical instruction branch and saved publication authorization.

## Project map

- `core/report_parser.py` owns Markdown rendering, report validation, pricing calculations and compatibility with older report formats. Parsing failures use `ValueError` so callers can apply the chosen validation policy.
- `core/build_site.py` discovers and orders editions, applies preview or strict validation, and generates the cache-versioned static files in `dist/`.
- `ui/shared.js` supplies formatting and link helpers; `ui/issue.js` renders report data; `ui/app.js` controls page state and interactions. They load in that order after `report-data.js`, using plain deferred scripts without a bundler.
- `tests/` covers report contracts, build behavior, shared helpers, issue rendering and connectors. Add report format regressions to these fixtures and tests rather than relying on the latest published issue.
- [Connectors](connectors/README.md) defines GitHub, research, and scheduling operations for the cloud agent.
- [Connector prompts](prompts/connectors/) contains reusable connection checks and write-test instructions.
- [Project decisions](notes/project-decisions.md) records agreed direction and open architecture choices.
- [Working plan](PLAN.md) tracks the next steps.

Backend logic uses Python, with JSON for settings. Python connectors support public GitHub reads and source fetching. The scheduled cloud agent handles search, GitHub writes, and scheduling through its connected tools. Weekly draft generation is scheduled for Mondays at 05:30 Europe/Ljubljana.
