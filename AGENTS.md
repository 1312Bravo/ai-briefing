# AI Newsletter instructions

## Workflow

- Inspect the project and understand the goal before editing. Implement small, clearly requested changes directly.
- Discuss substantial design or product decisions before implementing them. Keep durable decisions in `notes/` and practical instructions in the README or connector guides.
- For substantial planning, maintain `PLAN.md` with goals, decisions, open questions and actionable tasks. Update it after meaningful progress and remove stale items.
- For analysis or modeling, validate inputs, record assumptions and transformations, use reproducible steps and check results against a simple baseline.
- Review completed work for duplication, stale notes and unnecessary complexity. Keep cleanup within the requested scope.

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
