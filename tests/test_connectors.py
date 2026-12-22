import base64
import io
import json
import os
import tempfile
import unittest
from email.message import Message
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError

from connectors import http
from connectors.config import load_config
from connectors.errors import ConnectorError
from connectors.github.client import GitHubClient
from connectors.research.client import read_source


class ConnectorsTest(unittest.TestCase):
    def test_project_config_loads_from_another_directory(self):
        original_directory = Path.cwd()
        with tempfile.TemporaryDirectory() as folder:
            try:
                os.chdir(folder)
                self.assertEqual(load_config()["github"]["repository"], "1312Bravo/ai-briefing")
            finally:
                os.chdir(original_directory)

    def test_config_cannot_read_outside_connector_directory(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "registry.json").write_text(json.dumps({"schema_version": 1, "connectors": [
                {"id": "github", "enabled": True, "definition": "../other.json"}
            ]}), encoding="utf-8")
            with self.assertRaises(ConnectorError):
                load_config(root)

    @patch("connectors.github.client.http.get")
    def test_github_reads_unicode_file_and_encodes_branch(self, get):
        payload = {"type": "file", "encoding": "base64", "content": base64.b64encode("Hello č".encode()).decode(),
                   "sha": "file-sha", "html_url": "https://github.com/example/repo/blob/test/README.md"}
        get.return_value = http.Response("https://api.github.com/", json.dumps(payload).encode(), "application/json", "utf-8")
        file = GitHubClient("example/repo").read_file("docs/my file.md", ref="feature/report")
        self.assertEqual(file.content, "Hello č")
        self.assertIn("docs/my%20file.md?ref=feature%2Freport", get.call_args.args[0])

    @patch("connectors.github.client.http.get")
    def test_github_rejects_directory_response(self, get):
        get.return_value = http.Response("https://api.github.com/", b"[]", "application/json", "utf-8")
        with self.assertRaises(ConnectorError):
            GitHubClient("example/repo").read_file("docs")

    @patch("connectors.research.client.http.get")
    def test_source_excludes_scripts_and_keeps_dates_unknown(self, get):
        body = b"<title>A &amp; B</title><p>Real source</p><script>fake claim</script><style>css</style>"
        get.return_value = http.Response("https://example.com/final", body, "text/html", "utf-8")
        source = read_source("https://example.com/start")
        self.assertEqual(source.title, "A & B")
        self.assertEqual(source.text, "Real source")
        self.assertIsNone(source.published_at)
        self.assertEqual(source.url, "https://example.com/final")

    @patch("connectors.http.urlopen")
    def test_denied_and_rate_limited_requests_are_distinct(self, open_url):
        for code, status, retryable in [(403, "permission_denied", False), (429, "temporary_failure", True)]:
            open_url.side_effect = HTTPError("https://example.com", code, "error", Message(), io.BytesIO())
            with self.assertRaises(ConnectorError) as caught:
                http.get("https://example.com")
            self.assertEqual(caught.exception.status, status)
            self.assertEqual(caught.exception.retryable, retryable)

    @patch("connectors.http.urlopen")
    def test_oversized_response_is_rejected(self, open_url):
        response = open_url.return_value.__enter__.return_value
        response.url = "https://example.com"
        response.read.return_value = b"12345"
        with self.assertRaises(ConnectorError):
            http.get("https://example.com", max_bytes=4)


if __name__ == "__main__":
    unittest.main()
