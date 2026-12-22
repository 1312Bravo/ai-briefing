class ConnectorError(Exception):
    """An external request or its response could not be used."""

    def __init__(self, message, *, status="unknown", retryable=False, http_status=None):
        super().__init__(message)
        self.status = status
        self.retryable = retryable
        self.http_status = http_status
