# Bravo AI Newsletter

An AI report covering model releases, pricing, and recommendations for coding and everyday work.

## Project status

The ChatGPT scheduled cloud workflow has researched and written a test report to GitHub. Each newspaper-style issue leads with What's New by provider and follows with a Current State guide organized by area of work. Weekly drafts are prepared on `draft` for review. Approved editions on `main` are published through GitHub Pages.

## Public website

[Open Bravo AI Newsletter](https://1312bravo.github.io/ai-briefing/). The [Pages workflow](.github/workflows/pages.yml) validates and deploys editions from `main` when reports or site files change. Drafts on `draft` remain outside the website until approved and copied to `main`.

## Interface preview

From the repository root, run these commands, then open [the local preview](http://127.0.0.1:8765). Run the build again after adding or editing a report.

```powershell
py -3 -m core.build_site
py -3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

If the Python launcher cannot find an installation, run the commands with the full path to your Python executable in place of `py -3`.

Keep dated editions in `reports/` using the [report format](prompts/report.md). The site opens the newest structurally valid issue and lists all valid issues in Archive. Each major section has its own page, and section links preserve the date when reading an archived issue. The build skips invalid issues and reports the validation errors. Editorial verification of sources remains part of [report validation](prompts/validation.md).

Edit `ui/styles.css` for appearance and `ui/app.js` for reading interactions. The static build uses the Python standard library. The current content is the December 22 pilot.

## Project map

- [Connectors](connectors/README.md) defines GitHub, research, and scheduling operations for the cloud agent.
- [Connector prompts](prompts/connectors/) contains reusable connection checks and write-test instructions.
- [Project decisions](notes/project-decisions.md) records agreed direction and open architecture choices.
- [Working plan](PLAN.md) tracks the next steps.

Backend logic uses Python, with JSON for settings. Python connectors support public GitHub reads and source fetching. The scheduled cloud agent handles search, GitHub writes, and scheduling through its connected tools. Weekly draft generation is scheduled for Mondays at 05:30 Europe/Ljubljana.
