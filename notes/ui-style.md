# UI style

- Improve the established minimalist newspaper design through the newspaper-design skill and newspaper_designer agent when needed. Reuse the shared template across editions. The editor-in-chief owns section balance and article depth, and the copy editor owns headline wording. Discuss substantial changes to the visual identity, typography, palette, navigation or reading layout with the user before implementing them.

- Brand the publication as Bravo AI Newsletter. Use a regular-weight wordmark with a matching B | AI logo and two thin rules beneath it, with the second rule shorter. Use the same SVG mark as the browser icon.

- Give each major section its own newspaper-style page with a shared masthead, issue date, and section navigation.
- Use Segoe UI for the masthead, headings and article text, with Arial as a fallback.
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
- Reuse the same collapsible multi-select provider filter in What's New and Pricing & Value, with single-click selection and removal. Keep pricing searches above the table, below the provider selector. Show Provider search when All providers is selected. Separate model search terms with | to match any term within a name.
- Label the issue contents and the workflow index. Group task headings, model details, and advice together, then set the example prompt apart with a small label and a thin rule.
- Keep task-specific prompts visible below the advice in Current State, labeled “Prompt for this task”. General prompting tips belong in the small Prompt note at the end of the issue. Keep Worth Your Time recommendations together, separated by thin rules.
- Present the Overview's summary and takeaways first, in normal article typography and ink color, then show linked headlines under Explore this issue.
- Use direct links from the front-page headlines to stories and tasks in the dated edition. Keep the provider filter layout responsive at all widths, and provide task jump links in longer workflow areas.
- Support narrow screens, keyboard navigation and print layouts. On touch screens, horizontal swipes over article content navigate adjacent issue sections; preserve horizontal table scrolling and interactive controls.
- Show an estimated reading time for the current page. Around 10–20 minutes for a substantial complete edition is a guide, without a required length.
