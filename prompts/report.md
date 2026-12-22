# Report format

Write in clear English. Use technical terms where useful and explain unfamiliar concepts briefly.

Save each issue as `reports/YYYY-MM-DD.md` using its publication date. Begin with one H1 title, followed by a paragraph giving the coverage period. Give a 5–10 minute overview that leads with what to use, what to try and what changed. Include major news when it affects those decisions. State that the first issue establishes the baseline when no previous issue exists.

Use these exact H2 headings: `Overview`, `Model recommendations`, `Pricing`, `News`, and `Tools & workflows`. An optional `Sources` section can collect references. Include HTTPS source links close to claims.

- Under `Model recommendations`, use one Markdown table with these columns in order: `Task`, `Recommended model`, `Effort`, `Cost level`, `Why this choice`, `Alternative and when to switch`, `Confidence`. The first four columns appear on the Overview, so keep them brief and name the specific model. Give distinct rows for meaningful choices such as a small edit and hard debugging. Use Low, Medium or High for relative cost only when there is a stated comparison basis. Otherwise use Unrated. Explain the cost basis and supporting evidence after the table.
- Under `Pricing`, use one Markdown table with these columns in order: `Provider`, `Model`, `Input / output`, `Where to check access`. Give units, verification dates and plan caveats in adjacent paragraphs.
- Under `Tools & workflows`, put each entry on one line as `- **Workflow name** Prompt text`.
- Use blank lines between paragraphs, bullet lists, and optional H3 subheadings. Escape literal pipes in table cells with a backslash. Use plain text, bold, inline code and standard Markdown links.

For each important recommendation, give the reason, alternative, reasoning effort where applicable, confidence and evidence. Explain unknowns. Keep technical detail available in the deeper sections.

Summarize meaningful changes in the overview and keep benchmark details, API prices, and longer examples in the relevant sections. Include a practical check the reader can use to judge a suggested switch.
