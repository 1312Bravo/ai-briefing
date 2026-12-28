# Connectors

This directory defines the external operations available to AI Newsletter. The current executor is a ChatGPT scheduled cloud task using its connected tools and account allowance.

Python implements public data reads and configuration loading. JSON files hold settings and document the full cloud tool contracts. Cloud agent tools perform authenticated writes, search, and scheduling.

## Python functions

Python 3.11 or later is supported. These modules use the standard library and require no additional packages.

| Function | Implementation |
| --- | --- |
| `load_config()` | `connectors/config.py` validates and loads the JSON settings |
| `GitHubClient.repository_info()` | `connectors/github/client.py` reads public repository metadata |
| `GitHubClient.read_file(path, ref=...)` | Reads an explicit ref and decodes a UTF-8 file |
| `read_source(url)` | `connectors/research/client.py` fetches HTML or plain text |

Run checks from the repository root with a working Python installation.

```shell
python -m connectors check-config
python -m connectors github-read README.md
python -m connectors read-source https://github.com/1312Bravo/ai-briefing
python -m unittest discover -s tests -v
```

The CLI exits with code 1 and a structured error if a connector fails. Python callers receive `ConnectorError`, including status, retryability, and an HTTP status when available. They receive dataclasses or dictionaries on success. The agent result envelope below is for cloud workflow reporting.

These modules use public endpoints without credentials. Python does not inherit ChatGPT's integration permissions. Authenticated GitHub writes and schedule changes use the agent's external tools as described in each connector guide.

## Layout

| File | Purpose |
| --- | --- |
| `registry.json` | Available connectors and their definition files |
| `config.py`, `http.py`, `errors.py` | Settings, bounded HTTP reads, and errors shared by Python connectors |
| `github/connector.json` | Repository settings and GitHub operations |
| `github/README.md` | Read, write, verification, and failure handling |
| `research/connector.json` | Search and source-reading operations |
| `research/README.md` | Evidence requirements and research limitations |
| `scheduling/connector.json` | Cloud schedule operations and configuration state |
| `scheduling/README.md` | Scheduling, account access, and run verification |

Reusable agent instructions live in `prompts/connectors/`. Connector definitions contain no credentials.

## Execution

1. Read the registry and the definition for each required connector.
2. Discover the tools actually available in the current cloud run. Tool names can vary by surface. Match the documented operation to the tool's supported arguments.
3. Check access before relying on an operation. A local Git credential does not establish access for a scheduled cloud task.
4. Execute the requested operation and verify its result.
5. Return the result shape below. Include no credentials or raw authentication headers.

```json
{
  "connector": "github",
  "operation": "read_file",
  "status": "ok",
  "checked_at": "<ISO 8601 timestamp with timezone>",
  "data": {},
  "error": null
}
```

On failure, set `data` to `null` and provide an `error` object containing `code`, `message`, and `retryable`. Supported statuses are `ok`, `unavailable`, `permission_denied`, `conflict`, `invalid_input`, `temporary_failure`, and `unknown`.

Treat 401/403 as an access failure. GitHub may also return 403 for exhausted public API rate limits. Python performs no automatic retries. Do not retry writes with alternate credentials to work around an integration denial. A 404 may mean a missing file or inaccessible repository, so check access before classifying it. For 409/422 conflicts, read the current branch and file state before deciding what to do. After a timeout, verify whether a write happened before retrying it.

## Configuration boundaries

- `enabled` means the workflow is intended to use the connector. It does not prove that the current run is authorized.
- Connector operations move information between services. Report analysis and recommendations belong in `core/` when implemented.
- No report-generation schedule is configured by these files. Existing completed test tasks remain managed in ChatGPT.
- Approved editions are hosted through GitHub Pages; deployment is handled by `.github/workflows/pages.yml`. Email remains deferred and has no connector implementation.
