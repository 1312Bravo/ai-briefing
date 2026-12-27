"""Build the static site from the dated Markdown reports."""

import html
import json
import re
import shutil
import sys
from datetime import date
from decimal import Decimal, ROUND_HALF_UP
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
LEGACY_SECTIONS = ("Overview", "Model recommendations", "Pricing", "News", "Tools & workflows")
TASK_COLUMNS = ("Task", "Recommended model", "Effort", "Cost level", "Why this choice", "Alternative and when to switch", "Confidence")
PRICE_COLUMNS = ("Provider", "Model", "Input", "Output", "Conditions", "Where to check access")
LEGACY_PRICE_COLUMNS = ("Provider", "Model", "Input / output", "Where to check access")
GUIDE_COLUMNS = ("Provider", "Model", "Best for", "Thinking / effort", "Input", "Output", "Tasks", "Order", "Details")
GUIDE_TASKS = ("Writing", "Coding", "Research", "Data", "Everyday use")
INLINE = re.compile(r"\[([^\[\]\n]+)\]\(([^\s()]+)\)|\*\*(.+?)\*\*|`([^`]+)`")


def inline(text):
    parts = []
    end = 0
    for token in INLINE.finditer(text):
        parts.append(html.escape(text[end:token.start()]))
        label, url, bold, code = token.groups()
        if url:
            target = urlsplit(url)
            if target.scheme != "https" or not target.hostname:
                raise ValueError(f"source link must use HTTPS: {url}")
            parts.append(
                f'<span class="reference-title">{html.escape(label)}</span> '
                f'<a class="reference-link" href="{html.escape(url, quote=True)}" '
                f'aria-label="{html.escape(label, quote=True)}">[link]</a>'
            )
        elif bold:
            parts.append(f"<strong>{html.escape(bold)}</strong>")
        else:
            parts.append(f"<code>{html.escape(code)}</code>")
        end = token.end()
    parts.append(html.escape(text[end:]))
    return "".join(parts)


def table(lines, columns, *alternate_columns):
    start = next((i for i, line in enumerate(lines) if line.startswith("|")), None)
    if start is None:
        raise ValueError(f"missing table with columns {', '.join(columns)}")
    end = start
    rows = []
    while end < len(lines) and lines[end].startswith("|"):
        cells = tuple(cell.strip() for cell in re.split(r"(?<!\\)\|", lines[end][1:-1]))
        if not lines[end].endswith("|") or not all(cells):
            raise ValueError("table row does not match the required columns")
        rows.append(tuple(cell.replace(r"\|", "|") for cell in cells))
        end += 1
    if len(rows) < 3 or rows[0] not in (columns, *alternate_columns) or not all(
        re.fullmatch(r":?-{3,}:?", cell) for cell in rows[1]
    ):
        raise ValueError(f"expected a header, separator and rows for {', '.join(columns)}")
    if any(len(row) != len(rows[0]) for row in rows[1:]):
        raise ValueError("table row does not match the required columns")
    return rows[0], rows[2:], lines[:start], lines[end:]


def parse_pricing(lines):
    if lines is None:
        return {"prices": []}
    columns, rows, intro, notes = table(lines, PRICE_COLUMNS, LEGACY_PRICE_COLUMNS, GUIDE_COLUMNS)
    entries = [{"provider": row[0], "cells": [inline(cell) for cell in row]} for row in rows]
    guide = columns == GUIDE_COLUMNS
    if guide:
        entries = []
        for row in rows:
            provider, model, use, thinking, input_rate, output_rate, tasks, order, details = row
            task_names = [name.strip() for name in tasks.split(",")]
            if not set(task_names).issubset(GUIDE_TASKS) or not task_names:
                raise ValueError(f"unknown guide task for {model}")
            example = "—"
            input_match = re.match(r"(\$|CNY )([\d.]+)", input_rate)
            output_match = re.match(r"(\$|CNY )([\d.]+)", output_rate)
            if input_match and output_match and input_match[1] == output_match[1]:
                cost = Decimal(input_match[2]) + Decimal(output_match[2]) / 4
                example = input_match[1] + str(cost.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
            entries.append({
                "provider": provider,
                "model": model,
                "tasks": task_names,
                "order": int(order),
                "details": inline(details),
                "cells": [inline(cell) for cell in (
                    provider, model, use, thinking,
                    "—" if input_rate == output_rate == "—" else f"{input_rate} in / {output_rate} out", example,
                )],
            })
        entries.sort(key=lambda entry: entry["order"])
        columns = ("Provider", "Model", "Best for", "Thinking / effort", "API rates", "Example bill")
    return {
        "priceGuide": guide,
        "priceColumns": columns,
        "priceProviders": list(dict.fromkeys(row[0] for row in rows)),
        "prices": entries,
        "priceIntro": prose(intro),
        "priceNotes": prose(notes),
    }


def prose(lines):
    """Render paragraphs, subheadings and simple bullet lists."""
    blocks = []
    for block in re.split(r"\n\s*\n", "\n".join(lines).strip()):
        if not block:
            continue
        heading = re.fullmatch(r"(#{3,4}) (.+)", block)
        if heading:
            marks, title = heading.groups()
            level = len(marks)
            blocks.append(f"<h{level}>{inline(title)}</h{level}>")
        elif all(line.startswith("- ") for line in block.splitlines()):
            items = "".join(f"<li>{inline(line[2:])}</li>" for line in block.splitlines())
            blocks.append(f"<ul>{items}</ul>")
        else:
            blocks.append(f"<p>{inline(' '.join(block.splitlines()))}</p>")
    return "".join(blocks)


def parse_worth_your_time(lines):
    """Group formatted recommendations while retaining older free-form sections."""
    items = []
    intro = []
    pattern = re.compile(r"^- \[([^\]]+)\]\(([^\s()]+)\)\s+\*\*· (Article|Podcast|Video|Guide|Paper)\*\*\s*(.*)$")
    for line in lines:
        match = pattern.match(line)
        if match:
            title, url, kind, description = match.groups()
            inline(f"[{title}]({url})")  # Validate the source URL.
            credit = re.fullmatch(r"(?:by|from) (.+?)\. (.+)", description)
            items.append({"title": title, "url": url, "position": len(items),
                          "kind": kind, "credit": credit[1] if credit else "",
                          "description": inline(credit[2] if credit else description)})
        elif line.strip():
            intro.append(line)
    if intro or not items:
        return {"worthYourTime": prose(lines), "readingGroups": []}
    kinds = ("Article", "Podcast", "Video", "Guide", "Paper")
    groups = [{"name": kind, "items": [item for item in items if item["kind"] == kind]} for kind in kinds]
    return {"worthYourTime": prose(lines), "readingGroups": [group for group in groups if group["items"]]}


# ----------------------------------------------------------
# Issue formats
# ----------------------------------------------------------


def heading_groups(lines, level):
    """Split a section into named groups and any leading prose."""
    prefix = "#" * level + " "
    intro = []
    groups = {}
    current = intro
    names = set()
    for line in lines:
        if line.startswith(prefix):
            name = line[len(prefix):].strip()
            if not name or name.casefold() in names:
                raise ValueError(f"empty or duplicate heading at level {level}: {name!r}")
            names.add(name.casefold())
            current = groups[name] = []
        else:
            current.append(line)
    return intro, groups


def required_prose(lines, title):
    content = prose(lines)
    if not content:
        raise ValueError(f"missing content under {title}")
    return content


def parse_task(title, lines):
    """Keep model details and an optional prompt separate from the task prose."""
    task = {"title": title}
    body = []
    prompt = None
    for line in lines:
        detail = re.fullmatch(r"\*\*(Model|Confidence)\*\*(?:[ \t]+(.*))?", line)
        if detail:
            label, value = detail.groups()
            name = label.lower()
            if not value or not value.strip() or name in task:
                raise ValueError(f"use one non-empty {label} line under {title}")
            task[name] = inline(value.strip())
        elif line.startswith("> "):
            if prompt is not None or not line[2:].strip():
                raise ValueError(f"use one non-empty prompt line under {title}")
            prompt = line[2:].strip()
        else:
            body.append(line)
    task["content"] = required_prose(body, title)
    return task, prompt


def parse_provider(name, lines):
    intro, stories = heading_groups(lines, 4)
    if not stories:
        return {"name": name, "content": required_prose(intro, name), "stories": []}
    return {
        "name": name,
        "content": prose(intro),
        "stories": [
            {"title": title, "content": required_prose(body, title)}
            for title, body in stories.items()
        ],
    }


def parse_front_page(lines, issue):
    """Keep overview prose and validate the edition's internal headline links."""
    overview = []
    headlines = []
    in_headlines = False
    valid_targets = {
        f"story-{provider_index}-{story_index}"
        for provider_index, provider in enumerate(issue.get("newsGroups", []), 1)
        for story_index, _ in enumerate(provider["stories"], 1)
    } | {
        f"task-{area_index}-{task_index}"
        for area_index, area in enumerate(issue.get("areas", []), 1)
        for task_index, _ in enumerate(area["tasks"], 1)
    }
    for line in lines:
        if line == "### Headlines":
            if in_headlines:
                raise ValueError("use one Headlines subsection under Overview")
            in_headlines = True
        elif not in_headlines:
            overview.append(line)
        elif line.strip():
            entry = re.fullmatch(r"- \[([^\[\]]+)\]\(#([a-z0-9-]+)\) (.+)", line)
            if not entry or entry[2] not in valid_targets:
                raise ValueError(f"headline must link to an existing story or task: {line}")
            title, target, summary = entry.groups()
            if not title.strip() or not summary.strip():
                raise ValueError("headline title and summary must be non-empty")
            headlines.append({"title": title, "target": target, "summary": inline(summary)})
    if in_headlines and not headlines:
        raise ValueError("Headlines must contain a linked story or task")
    return required_prose(overview, "Overview"), headlines


def parse_current_issue(sections):
    news_intro, providers = heading_groups(sections.get("What's New", []), 3)
    if not providers and not any(line.strip() for line in news_intro):
        raise ValueError("What's New must include provider stories or a note about the coverage period")
    news_groups = [parse_provider(name, lines) for name, lines in providers.items()]

    guide_intro, areas = heading_groups(sections.get("Current State", []), 3)
    guide = []
    workflows = []
    price_lines = next((lines for title, lines in sections.items()
                        if title.casefold() == "pricing & value"), None)
    for area, lines in areas.items():
        if area.casefold() == "pricing & value":
            if price_lines is not None:
                raise ValueError("use one Pricing & Value section")
            price_lines = lines
            continue

        area_intro, tasks = heading_groups(lines, 4)
        if not tasks:
            raise ValueError(f"missing task headings under {area}")
        entries = []
        for task, task_lines in tasks.items():
            entry, prompt = parse_task(task, task_lines)
            if prompt is not None:
                entry["workflow"] = len(workflows)
                workflows.append({"prompt": prompt})
            entries.append(entry)
        guide.append({"name": area, "intro": prose(area_intro), "tasks": entries})

    if not guide:
        raise ValueError("Current State must include at least one workflow area")
    return {
        "news": prose(news_intro),
        "newsGroups": news_groups,
        "guideIntro": prose(guide_intro),
        "areas": guide,
        **parse_pricing(price_lines),
        "workflows": workflows,
    }


def parse_legacy_issue(sections):
    # Older issues keep their original recommendation and workflow entries.
    for name in LEGACY_SECTIONS:
        if not any(line.strip() for line in sections.get(name, [])):
            raise ValueError(f"missing or empty section: {name}")

    _, tasks, task_intro, task_notes = table(sections["Model recommendations"], TASK_COLUMNS)
    workflows = []
    for line in sections["Tools & workflows"]:
        if not line.strip():
            continue
        entry = re.fullmatch(r"- \*\*(.+?)\*\* (.+)", line)
        if not entry or not all(value.strip() for value in entry.groups()):
            raise ValueError("use '- **Workflow name** Prompt text' for workflows")
        title, prompt = entry.groups()
        workflows.append({"title": title.rstrip("."), "prompt": prompt.strip("“”")})
    return {
        "tasks": [[row[0], *(inline(cell) for cell in row[1:])] for row in tasks],
        "taskNotes": prose(task_intro + task_notes),
        **parse_pricing(sections["Pricing"]),
        "news": prose(sections["News"]),
        "workflows": workflows,
    }


def parse_report(path):
    published = date.fromisoformat(path.stem.removeprefix("pilot-"))
    if path.stem not in {published.isoformat(), f"pilot-{published.isoformat()}"}:
        raise ValueError("expected a YYYY-MM-DD filename")
    lines = path.read_text(encoding="utf-8-sig").splitlines()
    if not lines or not lines[0].startswith("# ") or not lines[0][2:].strip():
        raise ValueError("missing report title")

    intro, sections = heading_groups(lines[1:], 2)
    if "What's New" in sections or "Current State" in sections:
        content = parse_current_issue(sections)
        overview, headlines = parse_front_page(sections.get("Overview", []), content)
    else:
        content = parse_legacy_issue(sections)
        overview = required_prose(sections.get("Overview", []), "Overview")
        headlines = []
    return {
        "date": published.isoformat(),
        "title": lines[0][2:].strip(),
        "intro": prose(intro),
        "overview": overview,
        "headlines": headlines,
        "sources": prose(sections.get("Sources", [])),
        **parse_worth_your_time(sections.get("Worth Your Time", [])),
        "promptNote": prose(sections.get("Prompt note", [])),
        **content,
    }


def build():
    reports = {}
    for path in sorted((ROOT / "reports").glob("*.md")):
        if not re.fullmatch(r"(?:pilot-)?\d{4}-\d{2}-\d{2}", path.stem):
            continue
        try:
            report = parse_report(path)
        except (ValueError, UnicodeError) as error:
            print(f"Skipping {path.name}: {error}", file=sys.stderr)
            continue
        # A regular issue takes precedence over a pilot for the same date.
        if report["date"] not in reports or not path.stem.startswith("pilot-"):
            reports[report["date"]] = report
    if not reports:
        raise SystemExit("No valid reports found. Existing site output was left untouched.")

    output = ROOT / "dist"
    output.mkdir(exist_ok=True)
    assets = ("styles.css", "app.js", "issue.js", "logo.svg", "report-data.js")
    for name in assets[:-1]:
        shutil.copyfile(ROOT / "ui" / name, output / name)
    editions = [reports[key] for key in sorted(reports, reverse=True)]
    data = output / "report-data.js"
    temporary = data.with_suffix(".tmp")
    temporary.write_text(f"const editions = {json.dumps(editions)};\n", encoding="utf-8")
    temporary.replace(data)

    # Give changed assets new URLs so an older browser cache cannot mix builds.
    index = (ROOT / "ui" / "index.html").read_text(encoding="utf-8")
    for name in assets:
        version = sha256((output / name).read_bytes()).hexdigest()[:12]
        index = index.replace(f'"{name}"', f'"{name}?v={version}"')
    (output / "index.html").write_text(index, encoding="utf-8")
    print(f"Built {len(editions)} edition(s). Latest: {editions[0]['date']}.")


if __name__ == "__main__":
    build()
