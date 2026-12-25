"""Shared, read-only HTTP requests using the Python standard library."""

import socket
from dataclasses import dataclass
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

from connectors.errors import ConnectorError


@dataclass(frozen=True)
class Response:
    url: str
    body: bytes
    content_type: str
    charset: str


# Fetch a bounded public response without using local credentials.
def get(url: str, *, accept="text/html, text/plain", timeout=20, max_bytes=2_000_000) -> Response:
    address = urlsplit(url)
    if address.scheme != "https" or not address.hostname or address.username or address.password:
        raise ConnectorError("Use an HTTPS URL without embedded credentials.", status="invalid_input")

    request = Request(url, headers={"User-Agent": "AI-Newsletter/0.1", "Accept": accept})
    try:
        with urlopen(request, timeout=timeout) as response:
            if urlsplit(response.url).scheme != "https":
                raise ConnectorError("The source redirected outside HTTPS.", status="invalid_input")
            body = response.read(max_bytes + 1)
            if len(body) > max_bytes:
                raise ConnectorError("Response exceeds the configured size limit.", status="invalid_input")
            return Response(
                url=response.url,
                body=body,
                content_type=response.headers.get_content_type(),
                charset=response.headers.get_content_charset() or "utf-8",
            )
    except HTTPError as error:
        status = "unknown"
        if error.code in (401, 403):
            status = "permission_denied"
        elif error.code == 404:
            status = "unavailable"
        elif error.code in (409, 422):
            status = "conflict"
        elif error.code == 429 or error.code >= 500:
            status = "temporary_failure"
        raise ConnectorError(
            f"Remote server returned HTTP {error.code}.",
            status=status,
            retryable=status == "temporary_failure",
            http_status=error.code,
        ) from None
    except (URLError, TimeoutError, socket.timeout, OSError):
        raise ConnectorError("The source could not be reached.", status="temporary_failure", retryable=True) from None


def decode_text(response: Response) -> str:
    try:
        return response.body.decode(response.charset)
    except (LookupError, UnicodeDecodeError):
        raise ConnectorError("The response text could not be decoded.", status="invalid_input") from None
