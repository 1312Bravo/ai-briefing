import base64
import binascii
import json
import re
from dataclasses import dataclass
from urllib.parse import quote, urlencode

from connectors import http
from connectors.errors import ConnectorError


@dataclass(frozen=True)
class RepositoryFile:
    path: str
    ref: str
    content: str
    sha: str
    url: str


class GitHubClient:
    """Read public repositories without a token or a separately billed service."""

    def __init__(self, repository: str):
        if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repository):
            raise ConnectorError("Repository must be owner/name.", status="invalid_input")
        self.repository = repository
        self.base_url = f"https://api.github.com/repos/{repository}"

    def _read_json(self, url: str):
        response = http.get(url, accept="application/vnd.github+json")
        try:
            return json.loads(http.decode_text(response))
        except ValueError:
            raise ConnectorError("GitHub returned invalid JSON.", status="invalid_input") from None

    # Metadata from a public endpoint establishes public readability only.
    def repository_info(self) -> dict:
        result = self._read_json(self.base_url)
        if not isinstance(result, dict) or result.get("full_name", "").lower() != self.repository.lower():
            raise ConnectorError("Unexpected GitHub repository response.", status="invalid_input")
        return result

    # Read a UTF-8 file from an explicit branch, tag, or commit.
    def read_file(self, path: str, *, ref: str = "main") -> RepositoryFile:
        if not path or path.startswith("/") or "\\" in path or any(part in ("", ".", "..") for part in path.split("/")):
            raise ConnectorError("Provide a file path relative to the repository.", status="invalid_input")
        if not ref:
            raise ConnectorError("A Git ref is required.", status="invalid_input")
        url = f"{self.base_url}/contents/{quote(path, safe='/')}?{urlencode({'ref': ref})}"
        result = self._read_json(url)
        try:
            if result["type"] != "file" or result["encoding"] != "base64":
                raise ValueError("Expected an inline text file.")
            encoded = "".join(result["content"].split())
            content = base64.b64decode(encoded, validate=True).decode("utf-8-sig")
            sha, link = result["sha"], result["html_url"]
            if not isinstance(sha, str) or not isinstance(link, str):
                raise ValueError("Missing file identity.")
        except (KeyError, TypeError, ValueError, AttributeError, binascii.Error):
            raise ConnectorError("GitHub did not return a supported UTF-8 file.", status="invalid_input") from None
        return RepositoryFile(path=path, ref=ref, content=content, sha=sha, url=link)
