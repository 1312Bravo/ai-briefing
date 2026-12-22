# Project decisions

- Keep dated Markdown reports in GitHub as the source for the site. The build uses the newest structurally valid report and keeps previous valid editions in Archive.
- Cover Python and Apache Flink in Java under Coding. Include Conversations for planning work, explanations and reasoning through trade-offs.

- Design the overview for a 5–10 minute morning read. Lead with the most useful findings and let readers open deeper analysis for topics that interest them. Refine the layout after reviewing real reports.

- Use plain text labels throughout the interface. Avoid pill and bubble styling for categories.

- Use a clean neutral interface with white, gray, charcoal and restrained blue accents. Omit generic taglines and explanations of the app’s purpose. Start with useful report content.

- Build collaboratively and discuss major architecture, storage, deployment, billing, and AI behavior choices before implementation.
- Use `ui/` for the interface, `core/` for shared logic, and `connectors/` for external integrations as needed.
- Use the tested ChatGPT scheduled cloud workflow with connected GitHub tools and account allowance. No separately billed AI API integration is planned.
- Keep agent prompts under `prompts/`, separate from connector definitions and future application code.
- Use Python for executable project logic and JSON for configuration. Initial connectors use Python 3.11+ and the standard library.
- Python handles public source fetching, public GitHub reads, and configuration loading. The cloud agent performs research search, GitHub writes, and scheduling through its connected tools.
- Keep the existing local folder name for now. The remote repository is `1312Bravo/ai-briefing`.
- Hosting, production publishing branch, notification channel, report cadence, and data storage design remain open decisions.
- Reports use English, with a 5–10 minute overview and optional deeper sections organized by task and provider.
- Prioritize accuracy and reliability, then usage and cost. Include reasoning effort, confidence, practical examples and meaningful changes from previous reports.
- Start the report generator with GPT-6.2 Sol at Medium reasoning and Standard speed where the scheduler offers those settings. Validate quality and allowance consumption before enabling recurring reports.
