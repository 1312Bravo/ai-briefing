"""Read-only connection checks. Run with python -m connectors."""

import argparse
import json
from dataclasses import asdict

from connectors.config import load_config
from connectors.errors import ConnectorError
from connectors.github.client import GitHubClient
from connectors.research.client import read_source


def main() -> int:
    parser = argparse.ArgumentParser(description="AI Newsletter public connector checks")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("check-config", help="Validate and print connector settings")
    github = commands.add_parser("github-read", help="Read a public repository file")
    github.add_argument("path")
    github.add_argument("--ref", help="Defaults to the ref in GitHub settings")
    source = commands.add_parser("read-source", help="Fetch static HTML or plain text")
    source.add_argument("url")
    args = parser.parse_args()
    try:
        config = load_config()
        if args.command == "check-config":
            result = config
        elif args.command == "github-read":
            if not config["github"]["enabled"]:
                raise ConnectorError("GitHub connector is disabled.", status="unavailable")
            client = GitHubClient(config["github"]["repository"])
            result = asdict(client.read_file(args.path, ref=args.ref or config["github"]["default_read_ref"]))
        else:
            if not config["research"]["enabled"]:
                raise ConnectorError("Research connector is disabled.", status="unavailable")
            result = asdict(read_source(args.url))
        print(json.dumps(result, ensure_ascii=True, indent=2))
        return 0
    except ConnectorError as error:
        print(json.dumps({"status": error.status, "message": str(error), "retryable": error.retryable}))
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
