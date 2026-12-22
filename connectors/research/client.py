from dataclasses import dataclass
from datetime import datetime, timezone
from html.parser import HTMLParser

from connectors import http
from connectors.errors import ConnectorError


@dataclass(frozen=True)
class Source:
    requested_url: str
    url: str
    title: str | None
    text: str
    accessed_at: str
    published_at: str | None = None
    event_date: str | None = None


class _PageText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.hidden_depth = 0
        self.in_title = False
        self.title_parts = []
        self.text_parts = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript", "template"):
            self.hidden_depth += 1
        if tag == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript", "template"):
            self.hidden_depth = max(0, self.hidden_depth - 1)
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.hidden_depth:
            return
        if self.in_title:
            self.title_parts.append(data)
        else:
            self.text_parts.append(data)


# Fetch static HTML or plain text. Dates and factual verification are agent work.
def read_source(url: str) -> Source:
    response = http.get(url)
    raw_text = http.decode_text(response)
    title = None
    if response.content_type in ("text/html", "application/xhtml+xml"):
        parser = _PageText()
        parser.feed(raw_text)
        title = " ".join(" ".join(parser.title_parts).split()) or None
        text = " ".join(" ".join(parser.text_parts).split())
    elif response.content_type == "text/plain":
        text = raw_text.strip()
    else:
        raise ConnectorError("Source must be HTML or plain text.", status="invalid_input")
    if not text:
        raise ConnectorError("The source contained no readable text.", status="unavailable")
    return Source(
        requested_url=url,
        url=response.url,
        title=title,
        text=text,
        accessed_at=datetime.now(timezone.utc).isoformat(),
    )
