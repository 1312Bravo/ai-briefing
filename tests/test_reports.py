"""Report contracts independent of the currently published editions."""

import tempfile
import unittest
from pathlib import Path

from core.report_parser import (
    GUIDE_COLUMNS,
    example_bill,
    inline,
    parse_pricing,
    parse_report,
    table,
)


FIXTURES = Path(__file__).parent / "fixtures" / "reports"


class ReportsTest(unittest.TestCase):
    def parse_changed_issue(self, original, replacement, *, filename="2026-01-05.md"):
        text = (FIXTURES / "2026-01-05.md").read_text(encoding="utf-8")
        self.assertIn(original, text)
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / filename
            path.write_text(text.replace(original, replacement), encoding="utf-8")
            return parse_report(path)

    def test_current_issue_links_prompts_and_prices(self):
        report = parse_report(FIXTURES / "2026-01-05.md")
        self.assertEqual(report["date"], "2026-01-05")
        self.assertEqual([item["target"] for item in report["headlines"]], ["story-1-1", "task-1-1"])
        task = report["areas"][0]["tasks"][0]
        self.assertEqual(task["model"], "Example model at standard effort")
        self.assertEqual(report["workflows"][task["workflow"]]["prompt"], "Draft a note using only the supplied facts.")
        self.assertEqual([row["model"] for row in report["prices"]], ["Another model", "Example model"])
        self.assertEqual([row["cells"][-1] for row in report["prices"]], ["CNY 3.00", "$1.50"])
        self.assertEqual(report["readingGroups"][0]["items"][0]["credit"], "Example author")

    def test_legacy_issue_keeps_recommendations_and_workflows(self):
        report = parse_report(FIXTURES / "pilot-2026-01-01.md")
        self.assertEqual(report["date"], "2026-01-01")
        self.assertEqual(report["tasks"][0][:2], ["Drafting", "Example model"])
        self.assertEqual(report["workflows"], [{"title": "Draft a note", "prompt": "Use only the supplied facts."}])
        self.assertFalse(report["priceGuide"])
        self.assertNotIn("areas", report)

    def test_example_bill_uses_first_tier_and_rounds_half_up(self):
        self.assertEqual(example_bill("$1.00 / $2.00 long context", "$0.02 per 1M"), "$1.01")
        self.assertEqual(example_bill("CNY 2", "CNY 4"), "CNY 3.00")

    def test_unknown_or_mixed_currency_bill_stays_unavailable(self):
        for incoming, outgoing in [("—", "—"), ("$1", "—"), ("—", "CNY 1"), ("$1", "CNY 1")]:
            with self.subTest(incoming=incoming, outgoing=outgoing):
                self.assertEqual(example_bill(incoming, outgoing), "—")

    def test_malformed_rates_are_validation_errors(self):
        for rate in ("$1..2", "$.", "$1.2.3", "$-1", "$NaN", "$1e3", "$1,000", "$999999999999999999999999999999"):
            with self.subTest(rate=rate):
                with self.assertRaises(ValueError):
                    self.parse_changed_issue("$1.00", rate)

    def test_unknown_pricing_task_and_invalid_order_are_rejected(self):
        for original, replacement in [("Writing,Everyday use", "Unknown"), ("| 2 |", "| first |")]:
            with self.subTest(replacement=replacement):
                with self.assertRaises(ValueError):
                    self.parse_changed_issue(original, replacement)

    def test_broken_headline_target_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "existing story or task"):
            self.parse_changed_issue("#story-1-1", "#story-9-9")

    def test_duplicate_headings_are_rejected_case_insensitively(self):
        with self.assertRaisesRegex(ValueError, "duplicate heading"):
            self.parse_changed_issue("## Sources", "## overview")

    def test_duplicate_prompt_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "one non-empty prompt"):
            self.parse_changed_issue("> Draft a note", "> Another prompt.\n\n> Draft a note")

    def test_missing_task_content_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "missing content"):
            self.parse_changed_issue("Draft a short note and check its facts.", "")

    def test_invalid_calendar_date_is_rejected(self):
        with self.assertRaises(ValueError):
            self.parse_changed_issue("A short overview.", "Overview.", filename="2026-02-30.md")

    def test_inline_escapes_html_and_rejects_non_https_links(self):
        self.assertEqual(inline('<script> & **bold**'), '&lt;script&gt; &amp; <strong>bold</strong>')
        with self.assertRaisesRegex(ValueError, "HTTPS"):
            inline("[Unsafe](javascript:alert)")

    def test_table_keeps_escaped_pipes_and_rejects_wrong_width(self):
        header = "| " + " | ".join(GUIDE_COLUMNS) + " |"
        separator = "| " + " | ".join("---" for _ in GUIDE_COLUMNS) + " |"
        row = r"| Provider | Model | Drafting \| planning | Default | $1 | $2 | Writing | 1 | Notes |"
        self.assertEqual(parse_pricing([header, separator, row])["prices"][0]["cells"][2], "Drafting | planning")
        with self.assertRaises(ValueError):
            table([header, separator, "| Only | two |"], GUIDE_COLUMNS)


if __name__ == "__main__":
    unittest.main()
