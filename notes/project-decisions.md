# Project decisions

- Keep dated Markdown reports in GitHub as the source for the site. The build uses the newest structurally valid report and keeps previous valid editions in Archive.
- Group the issue into an overview, What's New by provider, and Current State by area of work. Include practical tasks such as planning, programming, analysis, modeling and design when relevant.
- Use a standing cross-provider pricing reference with representative models, dated source links, and a short comparison when it helps readers choose.

- Use newspaper-style section pages with a shared issue date and masthead. Provide Latest and Archive navigation.

- Use plain text labels throughout the interface. Avoid pill and bubble styling for categories.

- Use a clean neutral interface with white, gray, charcoal and restrained blue accents. Omit generic taglines and explanations of the app’s purpose. Start with useful report content.

- Build collaboratively and discuss major architecture, storage, deployment, billing, and AI behavior choices before implementation.
- Use `ui/` for the interface, `core/` for shared logic, and `connectors/` for external integrations as needed.
- Use the tested ChatGPT scheduled cloud workflow with connected GitHub tools and account allowance. No separately billed AI API integration is planned.
- Keep agent prompts under `prompts/`, separate from connector definitions and future application code.
- Use Python for executable project logic and JSON for configuration. Initial connectors use Python 3.11+ and the standard library.
- Python handles public source fetching, public GitHub reads, and configuration loading. The cloud agent performs research search, GitHub writes, and scheduling through its connected tools.
- The publication is named Bravo AI Newsletter. The existing remote repository remains `1312Bravo/ai-briefing`.
- Store editions as Markdown in GitHub. Review drafts on `draft`, publish approved editions on `main`, and host the site with GitHub Pages. Schedule drafts Mondays at 05:30 Europe/Ljubljana. Subscriptions and notifications are deferred.
- Reports use English. A substantial complete issue may take roughly 10–20 minutes to read. Let the material determine the length.
- Prioritize accuracy and reliability, then usage and cost. Include reasoning effort, confidence, practical examples and meaningful changes from previous reports.
- Start the report generator with GPT-6.2 Sol at Medium reasoning and Standard speed where the scheduler offers those settings. Validate quality and allowance consumption before enabling recurring reports.
- Generate the weekly draft at 05:30 each Monday in Europe/Ljubljana, including local daylight saving changes. The news window ends on the previous complete local day.
- Use `main` for published issues and GitHub Pages for the public site. Prepare drafts on `draft` for review. Allow on-demand editions through the connected agent using the same validation process.
