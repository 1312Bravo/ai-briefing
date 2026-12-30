# UI style

- Improve the established minimalist newspaper design through the newspaper-design skill and newspaper_designer agent when needed. Reuse the shared template across editions. The editor-in-chief owns section balance and article depth, and the copy editor owns headline wording. Discuss substantial changes to the visual identity, typography, palette, navigation or reading layout with the user before implementing them.

- Brand the publication as Bravo AI Newsletter. Center the regular-weight serif Bravo wordmark with a smaller uppercase sans-serif AI Newsletter descriptor. Keep the existing newspaper rules. Use an outlined serif B SVG as the browser icon only.

- Give each major section its own newspaper-style page with a shared masthead, issue date, and section navigation.
- Use Georgia for the Bravo wordmark, with Times New Roman and serif fallbacks. Use Segoe UI for the AI Newsletter descriptor, headings and article text, with Arial as a fallback.
- Use semibold issue titles and section headings, with progressively smaller article headings.
- Style workflow task headings as subtitles with smaller, lighter text than the area heading.
- Set model, effort and confidence details in small, regular-weight text under each task.
- Use warm paper tones, dark ink, thin rules and neutral gray links.
- Set headlines and issue titles in black. Show editorial references as plain text with a small gray `[link]` action. Give each action a descriptive accessible name.
- Keep Latest and Archive navigation simple. Older issues use the same reading layout.
- Put the coverage and verification dates near the beginning of Overview, before the headlines.
- Use an underline for selected tabs and keep tab backgrounds transparent.
- Keep recommendations, pricing, news and workflows in the issue, with links to sources near claims. Give Pricing & Value its own page, with a short comparison and plan-access notes above the visible, filterable provider table.
- Present the model guide with Provider, Model, Best for, Thinking / effort, API rates, and Example bill. Put sources and caveats in expandable details for each row. Offer task filters and label the editorial ordering. Keep example costs tied to the same disclosed workload and original currency.
- Reuse the same collapsible multi-select provider filter in What's New and Pricing & Value, with single-click selection and removal. Keep pricing searches above the table, below the provider selector. Synchronize exact provider names in search with the selected providers in the list. Clicking a selected provider removes it from the search. Keep Provider search visible and separate alternatives with |.
- Present provider choices as one alphabetical, wrapping index of plain names under a single disclosure, with All providers inline as the reset. Keep search fields borderless, without focus boxes, shadows or filled backgrounds. Indicate keyboard focus with a subtle underline on the field label. Use one shared hint for matching alternatives.
- Style search clear buttons and suggestions with the paper, ink and muted colors. Show matching names for the active pipe-separated term, with keyboard selection and a visible selected state. Emphasize model names as the row headers in the model guide.
- Use ink underlines for keyboard focus on text controls, links and disclosures. Highlight the active search suggestion with semibold text and an underline, without a grey fill. Keep a visible focus treatment for scrollable tables and use system outlines in forced-colors mode.
- Show the pricing scroll hint only when the table overflows. Keep the entry count below the search fields, link archive titles directly, and include model source notes in print. Wrap long headings and model names on narrow screens.
- Keep What's New focused on the issue's stories and provider selector. Omit explanatory copy directing readers from the selector to pricing coverage.
- Label the issue contents and the workflow index. Group task headings, model details, and advice together, then set the example prompt apart with a small label and a thin rule.
- Keep task-specific prompts visible below the advice in Current State, labeled “Prompt for this task”. General prompting tips belong in the small Prompt note at the end of the issue. Keep Worth Your Time recommendations together, separated by thin rules.
- Present the Overview's summary and takeaways first, in normal article typography and ink color, then show linked headlines under Explore this issue.
- Give Worth Your Time titles slightly more emphasis than their descriptions. Keep the closing Prompt note heading smaller and quieter than the reading titles.
- Use plain inline disclosures for optional news background and worked examples. Label them Read more and See a worked example, with article-specific accessible names. Keep the main article useful when collapsed. Use restrained text links and spacing without cards or filled panels. Include supporting content in print and restore disclosure choices afterward.
- Use direct links from the front-page headlines to stories and tasks in the dated edition. Keep the provider filter layout responsive at all widths, and provide task jump links in longer workflow areas.
- Support narrow screens, keyboard navigation and print layouts. On touch screens, horizontal swipes over article content navigate adjacent issue sections; preserve horizontal table scrolling and interactive controls.
- Keep keyboard focus visible using the search-label treatment above and the existing focus indicator on disclosure controls. Fit the model guide within the desktop reading area while retaining horizontal table scrolling on narrow screens. Use tabular numerals for pricing values, and keep workflow subtitles lighter than their area headings.
- Show an estimated reading time for the current page. Around 10–20 minutes for a substantial complete edition is a guide, without a required length.
- Before publication, the editor-in-chief reviews the rendered edition on desktop and a narrow screen for headline wrapping, expanded articles and pricing-table fit. Record the pages and widths checked and any unavailable checks in the review note. Bring concrete layout problems to the newspaper designer. Shared-template changes also need current and archived issue checks, keyboard review and relevant print verification.
