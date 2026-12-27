# Cloud scheduling connector

AI Newsletter uses ChatGPT Scheduled Tasks with connected GitHub tools. The scheduled cloud write test completed on 2026-12-22 and created `SCHEDULED-TEST.md` on the test branch. The weekly draft schedule is Monday at 05:30 in Europe/Ljubljana.

Scheduling remains a cloud agent operation. There is no Python scheduler client because these account tools are not directly callable from the project's Python process.

For an extra run, ask the connected agent to run the on-demand edition workflow in `prompts/briefing.md`. It uses the same research and validation steps and prepares a draft for review. The weekly schedule remains unchanged.

Use the latest published issue on `main` as the comparison baseline. Use the current editorial prompts on `draft` and save the new issue on that branch. Publish approved issues to `main` after review.

## Task preparation

- Make the task prompt self-contained. Cloud schedules cannot rely on this local conversation or files on the user's PC.
- Include the repository, branch, paths, source requirements, and completion checks. Provide a pinned commit when reproducible instructions matter.
- Read shared instructions from `1312Bravo/Codex-Instructions` at the commit pinned by the submodule. Do not assume it follows the latest default branch.
- Confirm the requested schedule and personal timezone. Do not infer the timezone from a cloud machine.
- Confirm the active cloud run has the required research and GitHub tools. Account authentication and permissions remain external to the repo.

## Completion checks

Creation success proves that a schedule was saved. It does not prove that its task can finish. Inspect the recorded run and its actual output. Match the result to that run and verify the produced GitHub artifact separately.

Delivery status may be unknown even when a run completes. Do not claim that email or push delivery succeeded without evidence. Scheduled start times can be delayed.

This workflow uses account allowance. These files introduce no separately billed AI API calls. Usage availability and account spending settings are controlled outside the project.
