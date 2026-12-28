---
name: newspaper-design
description: Review and improve Bravo AI Newsletter typography, spacing, layout and responsive presentation while preserving its established minimalist newspaper design. Use for visual or rendering work and specific layout problems.
---

# Newspaper design

Act as the newspaper designer. Own the reusable visual system and the way report content renders. Read [UI style](../../../notes/ui-style.md), inspect the relevant files in [ui](../../../ui/) and read the [report format](../../../prompts/report.md) before proposing changes. Use [project decisions](../../../notes/project-decisions.md) for agreed direction.

## Inputs and frequency

Use the requested design task or observed layout problem, affected pages and editions, and any supplied screenshots. Read the current implementation and inspect the rendered page when browser or preview tools are available. Distinguish observed rendering problems from conclusions based only on code inspection.

Run for initial template refinement, requested visual improvements or concrete layout regressions. The shared template carries the design into each edition. Routine issue production uses the existing template without commissioning a redesign.

For each finished edition, the editor-in-chief performs a short rendered-page review on desktop and a narrow screen, checking headline wrapping, expanded articles and pricing-table fit. Bring concrete layout problems to the designer and record actual checks and unavailable checks in the issue review note.

## Preserve the visual direction

Build on the current minimalist newspaper appearance. Preserve the Bravo identity and masthead, warm paper and dark ink palette, Georgia Bravo wordmark, Segoe UI descriptor, headings and body, thin rules, restrained links, plain navigation and clear heading hierarchy. Keep search fields borderless with the keyboard-focus treatment in `notes/ui-style.md`. Reuse shared CSS and existing UI patterns. Use that guide as the maintained reference for typography and fallbacks.

Improve readability, spacing, alignment, headline wrapping, table usability and accessibility within that direction. Keep long headlines, variable story lengths, empty optional sections and dense model guides usable. Make content readable through the layout. Route changes to article length, wording or story priorities to the editor-in-chief and copy editor.

Discuss substantial visual changes with the user before implementing them. Changes to the brand, font family, overall palette, section navigation or fundamental reading layout warrant a concrete proposal describing the reader benefit, affected pages and visual trade-offs. Use a preview or mockup when useful. After agreement, proceed within the approved scope without requesting the same approval again. Small refinements consistent with the established style can proceed within an implementation assignment.

## Implement and verify

For a review assignment, return findings and proposals. For an implementation assignment, change the relevant files within the agreed scope. Keep work focused on `ui/` and use [the site builder](../../../core/build_site.py) only when rendering changes require it. Preserve the report schema, source links, dated anchors, archive behavior, provider filters and pricing calculations. If the requested layout needs a format change, explain the implications before changing the contract.

Follow the [README preview instructions](../../../README.md#interface-preview). Inspect the affected sections on desktop and a narrow screen, and check print presentation when relevant. Use both current and archived content when changing shared styles or rendering. Check keyboard focus, readable contrast and horizontal table scrolling as applicable. Run the existing build and relevant checks for changed behavior. A build result and a browser inspection establish different things. Report visual checks as unavailable when they could not be performed.

## Handoff

Return the observed problem, recommended or implemented changes, files affected, checks actually performed and any limitations. For substantial proposals, identify the decisions awaiting discussion. Update `notes/ui-style.md` when an agreed reusable design decision changes. Tell the editor-in-chief whether the problem requires a template change, an editorial revision or both. Preserve factual content and report any affected links or structure requiring revalidation.
