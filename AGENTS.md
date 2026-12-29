# AI Newsletter instructions

## Workflow

- Inspect the project and understand the goal before editing. Implement small, clearly requested changes directly.
- Discuss substantial design or product decisions before implementing them. Keep durable decisions in `notes/` and practical instructions in the README or connector guides.
- For substantial planning, maintain `PLAN.md` with goals, decisions, open questions and actionable tasks. Update it after meaningful progress and remove stale items.
- For analysis or modeling, validate inputs, record assumptions and transformations, use reproducible steps and check results against a simple baseline.
- Review completed work for duplication, stale notes and unnecessary complexity. Keep cleanup within the requested scope.

## Newspaper team in Codex

- For a complete newsletter edition, the main agent acts as editor-in-chief and follows `.agents/skills/editor-in-chief/SKILL.md`. Delegate regular editorial assignments to the seven editorial agents in `.codex/agents/` and collect their handoffs before advancing dependent stages. Use the eighth specialist, `newspaper_designer`, for requested visual work or concrete layout problems.
- Use `research_reporter` with `ai-research`, `model_analyst` with `model-analysis`, `pricing_analyst` with `pricing-analysis`, `workflow_advisor` with `workflow-advice`, `staff_writer` with `newsletter-writing`, `copy_editor` with `editorial-style`, and `fact_checker` with `fact-checking`. Each has one primary skill and may read its linked references.
- Use `newspaper_designer` with `newspaper-design` for the reusable visual system. Preserve the existing minimalist newspaper identity and follow `notes/ui-style.md`. Discuss substantial visual changes with the user before implementing them. For an implementation assignment, the designer may edit relevant files within the agreed scope and coordinate shared-file changes with the main agent.
- The editor-in-chief sets section balance, story priorities and intended depth for each edition. The staff writer follows that brief, and the copy editor refines headlines and language. Keep length guidance flexible and tied to reader value. Route typography, spacing and responsive layout to the designer.
- Give each specialist a bounded assignment, the issue brief and relevant source material. For focused requests, use only the relevant roles. Parallelize independent assignments when useful and respect the current session's concurrency limits. Wait for required evidence before commissioning dependent work.
- Keep specialist work in returned handoffs unless an assignment names output files. The main agent integrates the shared draft. Specialists return to the parent for further assignments and do not spawn their own teams.
- After the first draft and before copy editing, commission focused specialist reviews using `prompts/peer-review.md`. The researcher checks news framing, the model analyst checks capability assumptions, the pricing analyst checks billing and value claims, and the workflow advisor checks practical usefulness. Route corrections through the editor-in-chief and record their disposition. Give titles a dedicated copy-editing pass, and include useful practical examples in What's New as well as Current State.
- Start final fact checking in a fresh agent context where supported, with the final draft, raw evidence and verification criteria. Send corrections back to the responsible specialist and recheck affected material.
- Use named custom agents when the runtime exposes them. If definitions have not loaded but general subagents are available, give each subagent the corresponding `.codex/agents/<name>.toml` instructions and primary skill explicitly. Report this fallback accurately. If delegation is unavailable, perform the stages sequentially and disclose self-review.
- Apply these team instructions to newsletter production. Ordinary repository maintenance uses the agents appropriate to the requested work.

## Code style

- Prefer clear names, small modules and straightforward functions. Keep entry points focused on configuration and orchestration.
- Explain important logic with short comments. Use multiline formatting when it improves readability.
- Keep prompts editable and separate from application code. Keep generated files, logs, environments and secrets out of source control.

## Project decisions

- Build collaboratively. Discuss major architecture, storage, deployment, billing, and AI behavior decisions before implementing them.
- Use `ui/` for the interface, `core/` for shared logic, and `connectors/` for external integrations as needed.
- Keep prompts separate from application code. Keep credentials out of source, reports, and logs.
- Verify time-sensitive report claims using dated sources. Separate published facts, benchmarks, and recommendations.
- Preserve previous reports if an update fails validation.
- Preserve the established UI style when adding or changing features. Read `notes/ui-style.md` and reuse the shared styles and patterns in `ui/`. Discuss substantial visual changes with the user before implementing them.
- Keep personal information, employer details, internal material, account usage records and credentials out of repository files and logs. Use public sources and generic examples.
