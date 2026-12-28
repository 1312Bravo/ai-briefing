"""Build behavior, validation failures and cache-versioned assets."""

import io
import json
import re
import shutil
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from hashlib import sha256
from pathlib import Path

from core.build_site import ASSETS, ROOT, build, load_reports


FIXTURES = Path(__file__).parent / "fixtures" / "reports"


class BuildSiteTest(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.root = Path(self.folder.name)
        shutil.copytree(FIXTURES, self.root / "reports")
        shutil.copytree(ROOT / "ui", self.root / "ui")

    def test_build_orders_editions_and_versions_every_asset(self):
        with redirect_stdout(io.StringIO()):
            build(self.root)
        output = self.root / "dist"
        data = (output / "report-data.js").read_text(encoding="utf-8")
        reports = json.loads(data.removeprefix("const editions = ").strip().removesuffix(";"))
        self.assertEqual([report["date"] for report in reports], ["2026-01-05", "2026-01-01"])
        index = (output / "index.html").read_text(encoding="utf-8")
        for name in (*ASSETS, "report-data.js"):
            version = sha256((output / name).read_bytes()).hexdigest()[:12]
            self.assertIn(f'"{name}?v={version}"', index)
        self.assertLess(index.index('"shared.js?'), index.index('"issue.js?'))
        self.assertLess(index.index('"issue.js?'), index.index('"app.js?'))
        self.assertFalse((output / "report-data.tmp").exists())

    def test_regular_issue_takes_precedence_over_same_day_pilot(self):
        pilot = self.root / "reports" / "pilot-2026-01-05.md"
        pilot.write_text((FIXTURES / "2026-01-05.md").read_text(encoding="utf-8").replace("Example current issue", "Pilot copy"), encoding="utf-8")
        editions = load_reports(self.root / "reports")
        self.assertEqual(len(editions), 2)
        self.assertEqual(editions[0]["title"], "Example current issue")

    def test_preview_skips_invalid_pricing_and_keeps_archive(self):
        path = self.root / "reports" / "2026-01-05.md"
        path.write_text(path.read_text(encoding="utf-8").replace("$1.00", "$1..2"), encoding="utf-8")
        errors = io.StringIO()
        with redirect_stderr(errors), redirect_stdout(io.StringIO()):
            build(self.root)
        self.assertIn("Skipping 2026-01-05.md", errors.getvalue())
        self.assertIn('"date": "2026-01-01"', (self.root / "dist" / "report-data.js").read_text())
        self.assertNotIn('"date": "2026-01-05"', (self.root / "dist" / "report-data.js").read_text())

    def test_failed_validation_preserves_existing_output(self):
        for strict in (False, True):
            with self.subTest(strict=strict):
                with redirect_stdout(io.StringIO()):
                    build(self.root)
                output = self.root / "dist"
                before = {path.name: path.read_bytes() for path in output.iterdir()}
                for path in (self.root / "reports").glob("*.md"):
                    path.write_text("Not a report", encoding="utf-8")
                with redirect_stderr(io.StringIO()), self.assertRaises(ValueError):
                    build(self.root, strict=strict)
                self.assertEqual(before, {path.name: path.read_bytes() for path in output.iterdir()})
                for path in FIXTURES.glob("*.md"):
                    shutil.copyfile(path, self.root / "reports" / path.name)

    def test_strict_build_rejects_one_invalid_issue_before_writing(self):
        (self.root / "reports" / "2026-01-06.md").write_text("Invalid", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "2026-01-06.md"):
            build(self.root, strict=True)
        self.assertFalse((self.root / "dist").exists())

    def test_non_issue_markdown_is_ignored(self):
        (self.root / "reports" / "README.md").write_text("Report instructions.", encoding="utf-8")
        self.assertEqual(len(load_reports(self.root / "reports", strict=True)), 2)

    def test_asset_change_gets_new_cache_version(self):
        with redirect_stdout(io.StringIO()):
            build(self.root)
            before = (self.root / "dist" / "index.html").read_text()
            with (self.root / "ui" / "shared.js").open("a", encoding="utf-8") as file:
                file.write("\n// Changed helper\n")
            build(self.root)
        after = (self.root / "dist" / "index.html").read_text()
        self.assertNotEqual(re.search(r'shared.js\?v=([a-f0-9]+)', before)[1], re.search(r'shared.js\?v=([a-f0-9]+)', after)[1])


if __name__ == "__main__":
    unittest.main()
