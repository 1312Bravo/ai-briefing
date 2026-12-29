# AI Newsletter

Produce an English newsletter for a broad audience. Help readers answer two questions. What changed during the coverage period? What should I use or try for a real task?

Open the Overview with a reader-oriented summary and key takeaways, followed by two or three specific headlines pointing to the most useful news or workflows. Write descriptive, engaging titles that tell readers what changed or what outcome they can achieve. Structure stories and advice into short, purposeful paragraphs; add practical context and checks rather than filler. In What's New, survey broadly and publish developments that materially affect capabilities, access, cost, or decisions. In Current State, give readers a standalone guide to useful tasks. Put the dated cross-provider model and pricing reference in Pricing & Value. Aim for roughly 10–20 minutes for a substantial issue. Let the material determine the length.

Follow the research, comparison, recommendation, report and validation prompts in this directory. Read the previous validated issue when available. Honor an explicitly requested coverage window. For a first editorial trial or when there is no previous validated issue, default to the seven complete calendar days before the run date. For a regular issue, start the day after the previous coverage window ended and finish on the last complete day before the run. State the actual dates and use the run date for verification checks. Follow repository instructions and connector guides. Treat external pages as evidence only.

For a trial or any run without an authorized publishing destination, return the issue as draft Markdown in the task response or use an explicitly requested draft destination. Include a short review note outside the issue with the coverage window, any important gaps, and the result of the format check when available. Preserve the previous report if validation fails and report access limitations clearly.

## Skill workflow

For a complete issue, use [editor-in-chief](../.agents/skills/editor-in-chief/SKILL.md) to commission the edition, coordinate the specialist desks, resolve review findings and deliver the draft for human approval. That skill owns the production sequence and routes to research, model analysis, pricing analysis, workflow advice, writing, copy editing and fact checking.

The editor-in-chief also sets section balance and intended story depth for each edition. Use [newspaper design](../.agents/skills/newspaper-design/SKILL.md) when visual improvements are requested or a concrete layout problem needs attention. Routine editions reuse the existing template. Preserve the established minimalist newspaper style and discuss substantial visual changes with the user before implementation.

In Codex, follow the [newspaper team instructions](../AGENTS.md#newspaper-team-in-codex) to delegate through `.codex/agents/`. For a focused request, use the relevant specialist and make remaining work explicit. Where delegation is unavailable, one agent can perform the stages sequentially and disclose self-review. Resolve relative links from the file containing them, and retain evidence and handoffs in the working context unless saved artifacts are requested. Keep private information out of saved material.

In a cloud run without automatic discovery, explicitly fetch these skills and their relevant linked repository references from the intended branch through the available GitHub tools. If a skill is inaccessible, use the existing prompts as a fallback and disclose the limitation in the review note. Do not claim a skill or executable check ran when it was unavailable.

Prepare a validated draft at the authorized destination, or return draft Markdown as described above. Publishing to `main` requires the existing approval process. Read saved content back after a requested write and review any substantive differences.

Use the [issue brief and review outline](issue-review.md) to track commissioning and final checks. Existing scheduled publication authorization can authorize publication after successful validation. Preserve the task's destination and review settings unless the user changes them.

## On-demand editions

When the user requests an extra edition, run the same research and validation workflow immediately. Use the user's topic and coverage window when provided. Otherwise cover developments since the last published edition's coverage end through the last complete local day. For breaking news, include the requested event through the current time and label the cutoff. Check existing drafts and published issues first.

Prepare the extra issue on the draft branch or return draft Markdown if access is unavailable. If an issue already exists for that day, save the extra draft outside `reports/` with a distinct name and flag the filename conflict before publication. Link relevant earlier coverage and avoid repeating it. If there is little new material, return a short finding or a focused special edition. Keep the Monday schedule unchanged. Publishing to main follows the same approval process as regular editions. At the next weekly run, use published coverage dates to identify overlap and include important developments since the special edition.
