"""Build the static site from the dated Markdown reports."""

import html
import json
import re
import shutil
import sys
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
SECTIONS = ("Overview", "Model recommendations", "Pricing", "News", "Tools & workflows")
TASK_COLUMNS = ("Task", "Recommended model", "Effort", "Cost level", "Why this choice", "Alternative and when to switch", "Confidence")
PRICE_COLUMNS = ("Provider", "Model", "Input / output", "Where to check access")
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
            parts.append(f'<a href="{html.escape(url, quote=True)}">{html.escape(label)}</a>')
        elif bold:
            parts.append(f"<strong>{html.escape(bold)}</strong>")
        else:
            parts.append(f"<code>{html.escape(code)}</code>")
        end = token.end()
    parts.append(html.escape(text[end:]))
    return "".join(parts)


def table(lines, columns):
    start = next((i for i, line in enumerate(lines) if line.startswith("|")), None)
    if start is None:
        raise ValueError(f"missing table with columns {', '.join(columns)}")
    end = start
    rows = []
    while end < len(lines) and lines[end].startswith("|"):
        cells = tuple(cell.strip() for cell in re.split(r"(?<!\\)\|", lines[end][1:-1]))
        if not lines[end].endswith("|") or len(cells) != len(columns) or not all(cells):
            raise ValueError("table row does not match the required columns")
        rows.append(tuple(cell.replace(r"\|", "|") for cell in cells))
        end += 1
    if len(rows) < 3 or rows[0] != columns or not all(
        re.fullmatch(r":?-{3,}:?", cell) for cell in rows[1]
    ):
        raise ValueError(f"expected a header, separator and rows for {', '.join(columns)}")
    return rows[2:], lines[:start] + lines[end:]


def prose(lines):
    """Render paragraphs, level-three headings and simple bullet lists."""
    blocks = []
    for block in re.split(r"\n\s*\n", "\n".join(lines).strip()):
        if not block:
            continue
        if block.startswith("### ") and "\n" not in block:
            blocks.append(f"<h3>{inline(block[4:])}</h3>")
        elif all(line.startswith("- ") for line in block.splitlines()):
            items = "".join(f"<li>{inline(line[2:])}</li>" for line in block.splitlines())
            blocks.append(f"<ul>{items}</ul>")
        else:
            blocks.append(f"<p>{inline(' '.join(block.splitlines()))}</p>")
    return "".join(blocks)


def parse_report(path):
    published = date.fromisoformat(path.stem.removeprefix("pilot-"))
    if path.stem not in {published.isoformat(), f"pilot-{published.isoformat()}"}:
        raise ValueError("expected a YYYY-MM-DD filename")
    lines = path.read_text(encoding="utf-8-sig").splitlines()
    if not lines or not lines[0].startswith("# ") or not lines[0][2:].strip():
        raise ValueError("missing report title")

    intro = []
    sections = {}
    current = intro
    for line in lines[1:]:
        if line.startswith("## "):
            name = line[3:].strip()
            if name in sections:
                raise ValueError(f"duplicate section: {name}")
            current = sections[name] = []
        else:
            current.append(line)
    for name in SECTIONS:
        if not any(line.strip() for line in sections.get(name, [])):
            raise ValueError(f"missing or empty section: {name}")

    tasks, task_notes = table(sections["Model recommendations"], TASK_COLUMNS)
    prices, price_notes = table(sections["Pricing"], PRICE_COLUMNS)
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
        "date": published.isoformat(),
        "title": lines[0][2:].strip(),
        "intro": prose(intro),
        "overview": prose(sections["Overview"]),
        "tasks": [[row[0], *(inline(cell) for cell in row[1:])] for row in tasks],
        "taskNotes": prose(task_notes),
        "prices": [[inline(cell) for cell in row] for row in prices],
        "priceNotes": prose(price_notes),
        "news": prose(sections["News"]),
        "workflows": workflows,
        "sources": prose(sections.get("Sources", [])),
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
    for name in ("index.html", "styles.css", "app.js"):
        shutil.copyfile(ROOT / "ui" / name, output / name)
    editions = [reports[key] for key in sorted(reports, reverse=True)]
    data = output / "report-data.js"
    temporary = data.with_suffix(".tmp")
    temporary.write_text(f"const editions = {json.dumps(editions)};\n", encoding="utf-8")
    temporary.replace(data)
    print(f"Built {len(editions)} edition(s). Latest: {editions[0]['date']}.")


if __name__ == "__main__":
    build()
