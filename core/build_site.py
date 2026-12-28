"""Load dated editions and build the static site using the standard library."""

import argparse
import json
import re
import shutil
import sys
from hashlib import sha256
from pathlib import Path

from core.report_parser import parse_report


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ("styles.css", "shared.js", "issue.js", "app.js", "logo.svg")
REPORT_FILENAME = re.compile(r"(?:pilot-)?\d{4}-\d{2}-\d{2}")


def load_reports(directory: Path, *, strict=False):
    """Load newest first; publishing rejects errors that previews can skip."""
    reports = {}
    errors = []
    for path in sorted(directory.glob("*.md")):
        if not REPORT_FILENAME.fullmatch(path.stem):
            continue
        try:
            report = parse_report(path)
        except (ValueError, UnicodeError) as error:
            message = f"{path.name}: {error}"
            errors.append(message)
            if not strict:
                print(f"Skipping {message}", file=sys.stderr)
            continue
        # A regular issue takes precedence over a pilot for the same date.
        if report["date"] not in reports or not path.stem.startswith("pilot-"):
            reports[report["date"]] = report
    if strict and errors:
        raise ValueError("Invalid reports:\n" + "\n".join(errors))
    if not reports:
        raise ValueError("No valid reports found. Existing site output was left untouched.")
    return [reports[key] for key in sorted(reports, reverse=True)]


def build(root: Path = ROOT, *, strict=False):
    editions = load_reports(root / "reports", strict=strict)
    output = root / "dist"
    output.mkdir(exist_ok=True)
    for name in ASSETS:
        shutil.copyfile(root / "ui" / name, output / name)
    data = output / "report-data.js"
    temporary = data.with_suffix(".tmp")
    temporary.write_text(f"const editions = {json.dumps(editions)};\n", encoding="utf-8")
    temporary.replace(data)

    # Give changed assets new URLs so an older browser cache cannot mix builds.
    index = (root / "ui" / "index.html").read_text(encoding="utf-8")
    for name in (*ASSETS, "report-data.js"):
        version = sha256((output / name).read_bytes()).hexdigest()[:12]
        index = index.replace(f'"{name}"', f'"{name}?v={version}"')
    (output / "index.html").write_text(index, encoding="utf-8")
    print(f"Built {len(editions)} edition(s). Latest: {editions[0]['date']}.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Reject any invalid dated report before writing output",
    )
    args = parser.parse_args()
    try:
        build(strict=args.strict)
    except ValueError as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()
