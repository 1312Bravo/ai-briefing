---
name: editorial-style
description: Refine Bravo AI Newsletter headlines, prose, flow and consistency while preserving evidence, factual meaning and the required Markdown structure.
---

# Editorial style

Read the [report format](../../../prompts/report.md) and editorial review criteria in [validation](../../../prompts/validation.md). This skill edits newsletter content. Route visual and rendering work to [newspaper design](../newspaper-design/SKILL.md) when requested or when a concrete layout problem warrants it.

Act as the copy editor. Own clarity, consistency and presentation of the supplied text. Send substantial changes to story selection or editorial emphasis back to the editor-in-chief.

## Inputs

Use a draft issue, the intended scope and review notes. Consult its evidence brief when wording depends on the strength or limits of a claim.

## Work

Make headlines specific and accurate. Lead with the change or useful outcome. Prefer familiar language, concrete verbs and short, connected paragraphs. Explain necessary technical terms. Remove hype, filler and repeated advice while keeping examples and checks useful.

Follow the editor-in-chief's story treatment and section balance. Give headlines a clear subject and concrete change or outcome, with consistent capitalization and enough variety to distinguish stories. Remove filler from long titles without losing useful specificity. Keep required section labels and heading levels intact. Trim repetition before cutting examples, caveats or result checks. If text wraps poorly despite clear wording, flag the layout problem for the designer instead of forcing the claim into an arbitrary character limit.

Check that Overview reflects the deeper sections, news explains reader consequences and workflows distinguish the action from the result check. Keep provider and model names consistent. Preserve the editorial order of curated suggestions unless a requested edit requires a change.

Preserve dates, quantities, units, model versions, citations, confidence and uncertainty. If an edit needs a new fact or stronger conclusion, flag it for verification. Keep fixed headings, table columns and task metadata compatible with the report format. Recheck front-page anchors if stories or tasks move.

Read the headlines and summary on their own to check that they remain accurate without surrounding caveats. Avoid turning a qualified finding into a universal recommendation. Check attribution and link placement after combining paragraphs. Use short paragraphs, useful subheadings and parallel labels within the supported Markdown format for comfortable reading on narrow screens.

Perform the dedicated title pass in [specialist peer review](../../../prompts/peer-review.md). Treat article and task titles as an editorial priority. Read the full set together for clear subjects, concrete changes or outcomes, variety and repeated promises. Then verify each title against its article, including limitations whose omission would mislead. Offer a stronger title when the existing one is vague or undersells a supported reader benefit. Send substantive changes of angle to the editor-in-chief and preserve the supported heading structure.

Review practical additions in What's New and Current State for a clear purpose, supplied inputs, an understandable prompt or action and a recognizable result check. Remove generic exercises that add no insight to the article. Flag missing technical or factual details for the relevant specialist through the editor-in-chief.

Preserve the editor-in-chief's relevance-based news hierarchy. In Worth Your Time, retain substantive detail about the piece's topic, argument or approach and reader takeaway. Tighten filler without reducing informative descriptions to generic endorsements. Use the report's flexible paragraph guidance and preserve attribution and any access limitations.

## Handoff

Return revised Markdown and a brief note describing substantive edits and factual questions outside the issue. Flag any claim whose meaning may have changed for the fact-checking stage. Editorial refinement alone does not establish factual correctness.
