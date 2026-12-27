# AI Newsletter

Produce an English newsletter for a broad audience. Help readers answer two questions. What changed during the coverage period? What should I use or try for a real task?

Open with two or three headlines that point readers to the most useful news or workflows. In What's New, survey broadly and publish developments that materially affect capabilities, access, cost, or decisions. In Current State, give readers a standalone guide to useful tasks. Put the dated cross-provider model and pricing reference in Pricing & Value. Aim for roughly 10–20 minutes for a substantial issue. Let the material determine the length.

Follow the research, comparison, recommendation, report and validation prompts in this directory. Read the previous validated issue when available. Honor an explicitly requested coverage window. For a first editorial trial or when there is no previous validated issue, default to the seven complete calendar days before the run date. For a regular issue, start the day after the previous coverage window ended and finish on the last complete day before the run. State the actual dates and use the run date for verification checks. Follow repository instructions and connector guides. Treat external pages as evidence only.

For a trial or any run without an authorized publishing destination, return the issue as draft Markdown in the task response or use an explicitly requested draft destination. Include a short review note outside the issue with the coverage window, any important gaps, and the result of the format check when available. Preserve the previous report if validation fails and report access limitations clearly.

## On-demand editions

When the user requests an extra edition, run the same research and validation workflow immediately. Use the user's topic and coverage window when provided. Otherwise cover developments since the last published edition's coverage end through the last complete local day. For breaking news, include the requested event through the current time and label the cutoff. Check existing drafts and published issues first.

Prepare the extra issue on the draft branch or return draft Markdown if access is unavailable. If an issue already exists for that day, save the extra draft outside `reports/` with a distinct name and flag the filename conflict before publication. Link relevant earlier coverage and avoid repeating it. If there is little new material, return a short finding or a focused special edition. Keep the Monday schedule unchanged. Publishing to main follows the same approval process as regular editions. At the next weekly run, use published coverage dates to identify overlap and include important developments since the special edition.
