# AI Newsletter instructions

## Shared guidance

The shared instructions are pinned in `.instructions/Codex-Instructions/` as a Git submodule.

- Read `.instructions/Codex-Instructions/README.md` for the shared instruction layout.
- Follow the workflow and Code Style sections of `.instructions/Codex-Instructions/skills/vibecode-app-builder/SKILL.md` when building this application.
- Use `.instructions/Codex-Instructions/skills/plan-md-workflow/SKILL.md` for substantial planning and design discussions.
- Use `.instructions/Codex-Instructions/skills/data-science-project-workflow/SKILL.md` when work involves data analysis or modeling.
- Consult other shared skills when relevant. The submodule's own AGENTS.md governs maintenance of the instructions repository.

If the submodule is missing, initialize it with `git submodule update --init --recursive` when access is available. For cloud tasks using GitHub tools, read the shared files from `1312Bravo/Codex-Instructions` at the commit pinned by the submodule.

## Project decisions

- Build collaboratively. Discuss major architecture, storage, deployment, billing, and AI behavior decisions before implementing them.
- Use `ui/` for the interface, `core/` for shared logic, and `connectors/` for external integrations as needed.
- Keep prompts separate from application code. Keep credentials out of source, reports, and logs.
- Verify time-sensitive report claims using dated sources. Separate published facts, benchmarks, and recommendations.
- Preserve previous reports if an update fails validation.
- Preserve the established UI style when adding or changing features. Read `notes/ui-style.md` and reuse the shared styles and patterns in `ui/`. Discuss substantial visual changes with the user before implementing them.
- Keep personal information, employer details, internal material, account usage records and credentials out of repository files and logs. Use public sources and generic examples.
