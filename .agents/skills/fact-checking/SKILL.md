---
name: fact-checking
description: Verify a Bravo AI Newsletter draft against dated sources, recalculate comparisons and report whether factual and format checks support publication review.
---

# Fact checking

Read [validation guidance](../../../prompts/validation.md) and the [report format](../../../prompts/report.md). Use the [research connector guide](../../../connectors/research/README.md) to check sources and the [GitHub guide](../../../connectors/github/README.md) when verifying an authorized saved draft.

Act as the fact checker. Own the evidence assessment and report unresolved findings to the editor-in-chief. A separate review stage performed by the same agent is a self-review. Describe it accurately.

## Inputs

Use the final styled draft, coverage window, verification date, evidence brief and previous validated issue. Review final wording against sources, even when the same agent performed earlier stages.

## Work

Open sources supporting substantive claims and check what they establish. Prioritize versions, dates, availability, pricing, effort controls and comparative claims. Verify applicability to the specific model, product and tier. Distinguish vendor claims, measured benchmarks and recommendations.

Trace claims from the final prose to the source passages. A relevant link can still fail to support the precise wording. Check headlines, table entries and summaries as well as article bodies. Compare the source's qualifiers and dates with the published wording. Flag invented trials, unsupported superlatives and claims of independence that the sources do not support.

Use [peer-review findings](../../../prompts/peer-review.md) and resolution notes as leads while independently checking the final wording against raw evidence. Check practical examples in What's New as well as Current State, including answer keys, access assumptions and whether a claimed model trial actually occurred. A verified illustrative answer does not establish model performance. Recheck titles after factual corrections and report material findings that remain unresolved.

Recalculate costs from compatible rates and the disclosed workload. Check provider coverage, news-window boundaries, changed recommendations and the overview against the deeper sections. Verify direct curated links and front-page anchors. Follow remaining editorial and privacy checks in the validation guidance.

Review quick choices and provider guidance against both capability evidence and billing terms. Verify the assumed product or API route, subscription commitment and included usage when stated. Check that upgrade or switch advice follows from the reader's task and constraints. A pricing analyst's recommendation remains an editorial judgment requiring evidence, and table order must not imply a universal performance ranking.

Check expanded Worth Your Time descriptions against the inspected piece, including its argument, methods, claimed findings and intended use. Verify access disclosures and flag details inferred only from a headline or snippet. Report whether enough material was available to support the description.

When a checkout and Python are available, use `core.build_site.parse_report(Path(...))` on the draft file for structural validation. The site builder can skip invalid reports, so a successful build alone does not establish that this draft passed. When execution is unavailable, perform a manual format review and label the executable check as not run.

## Handoff

Return a review note with separate factual review and format-check results. Use ready for approval, needs revision or unable to verify as the overall assessment. Include significant checked claims, corrections, unresolved issues and unavailable checks. For each issue, identify the passage, evidence and suggested correction or qualification.

Distinguish material errors affecting a reader's decision from minor editorial fixes. Record whether each material finding was corrected, qualified, removed or remains unresolved. State the scope of verification and any sources that could not be checked. A manual format review must remain distinguishable from a successful executable check.

Apply supported corrections when editing is in scope. Recheck affected claims, calculations and anchors after revisions. Qualify or omit unsupported claims, and preserve the previous report if validation remains insufficient. Verify saved content after an authorized write. A review assessment does not grant publishing permission.
