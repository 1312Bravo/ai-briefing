"""Report contracts independent of the currently published editions."""

import tempfile
import unittest
from pathlib import Path

from core.report_parser import (
    GUIDE_COLUMNS,
    RANKED_GUIDE_COLUMNS,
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

    def test_existing_articles_have_no_detail_key(self):
        report = parse_report(FIXTURES / "2026-01-05.md")
        self.assertNotIn("detail", report["newsGroups"][0]["stories"][0])
        self.assertNotIn("detail", report["areas"][0]["tasks"][0])

    def test_news_expansion_preserves_visible_content_and_stops_at_next_story(self):
        body = "Read the [announcement](https://example.com/release)."
        report = self.parse_changed_issue(
            body,
            body + "\n\n##### Read more\n\nExtra **context**.\n\n- One point\n- Another point"
            "\n\n#### Another release\n\nAnother visible story.",
        )
        stories = report["newsGroups"][0]["stories"]
        original = parse_report(FIXTURES / "2026-01-05.md")["newsGroups"][0]["stories"][0]
        self.assertEqual(stories[0], {
            **original,
            "detail": "<p>Extra <strong>context</strong>.</p><ul><li>One point</li><li>Another point</li></ul>",
        })
        self.assertEqual(stories[1], {"title": "Another release", "content": "<p>Another visible story.</p>"})

    def test_task_expansion_preserves_metadata_and_prompt_linkage(self):
        prompt = "> Draft a note using only the supplied facts."
        report = self.parse_changed_issue(
            prompt,
            prompt + "\n\n##### Worked example\n\nAn example result."
            "\n\n#### Check the note\n\nCheck each claim.\n\n> Review the supplied note.",
        )
        tasks = report["areas"][0]["tasks"]
        original = parse_report(FIXTURES / "2026-01-05.md")["areas"][0]["tasks"][0]
        self.assertEqual(tasks[0], {**original, "detail": "<p>An example result.</p>"})
        self.assertEqual(tasks[0]["confidence"], "Moderate")
        self.assertEqual(report["workflows"][tasks[0]["workflow"]]["prompt"], prompt[2:])
        self.assertEqual(report["workflows"][tasks[1]["workflow"]]["prompt"], "Review the supplied note.")
        self.assertNotIn("detail", tasks[1])

    def test_expansions_escape_html_and_validate_source_links(self):
        cases = [
            ("Read the [announcement](https://example.com/release).", "##### Read more", "newsGroups", "stories"),
            ("> Draft a note using only the supplied facts.", "##### Worked example", "areas", "tasks"),
        ]
        for original, marker, group, articles in cases:
            with self.subTest(marker=marker):
                report = self.parse_changed_issue(
                    original,
                    original + "\n\n" + marker + '\n\n<script> & **bold** `a < b` [Source](https://example.com/?a=1&b=2)',
                )
                detail = report[group][0][articles][0]["detail"]
                self.assertIn("&lt;script&gt; &amp; <strong>bold</strong> <code>a &lt; b</code>", detail)
                self.assertIn('href="https://example.com/?a=1&amp;b=2"', detail)
                for url in ("http://example.com/source", "javascript:alert"):
                    with self.subTest(url=url), self.assertRaisesRegex(ValueError, "HTTPS"):
                        self.parse_changed_issue(original, original + "\n\n" + marker + f"\n\n[Unsafe]({url})")

    def test_duplicate_or_empty_expansions_are_rejected(self):
        cases = [
            ("Read the [announcement](https://example.com/release).", "##### Read more"),
            ("> Draft a note using only the supplied facts.", "##### Worked example"),
        ]
        for original, marker in cases:
            for expansion, error in [("", "missing content"), ("First detail.\n\n" + marker + "\n\nSecond detail.", "use one")]:
                with self.subTest(marker=marker, expansion=expansion), self.assertRaisesRegex(ValueError, error):
                    self.parse_changed_issue(original, original + "\n\n" + marker + "\n\n" + expansion)

    def test_expansions_require_visible_article_body(self):
        for body, marker in [
            ("Read the [announcement](https://example.com/release).", "##### Read more"),
            ("Draft a short note and check its facts.", "##### Worked example"),
        ]:
            with self.subTest(marker=marker), self.assertRaisesRegex(ValueError, "missing content"):
                self.parse_changed_issue(body, marker + "\n\nDetail without visible prose.")

    def test_task_metadata_and_prompt_cannot_move_into_expansion(self):
        prompt = "> Draft a note using only the supplied facts."
        for line in ("**Model** Another model", "**Confidence** High", "> Another prompt."):
            with self.subTest(line=line), self.assertRaisesRegex(ValueError, "above Worked example"):
                self.parse_changed_issue(prompt, prompt + "\n\n##### Worked example\n\nExample text.\n\n" + line)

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

    def test_optional_task_strength_ranks(self):
        header = "| " + " | ".join(RANKED_GUIDE_COLUMNS) + " |"
        separator = "| " + " | ".join("---" for _ in RANKED_GUIDE_COLUMNS) + " |"
        row = "| Example | Model | Drafting | Default | $1 | $2 | Writing,Coding | 3 | Coding=1; Writing=2 | Evidence |"
        price = parse_pricing([header, separator, row])["prices"][0]
        self.assertEqual(price["model"], "Model")
        self.assertEqual(price["taskOrders"], {"Coding": 1, "Writing": 2})
        for invalid in ("Data=1", "Coding=0", "Coding=1; Coding=2"):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                parse_pricing([header, separator, row.replace("Coding=1; Writing=2", invalid)])


if __name__ == "__main__":
    unittest.main()
