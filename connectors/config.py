import json
from pathlib import Path

from connectors.errors import ConnectorError


# Load definitions relative to this package, regardless of the caller's directory.
def load_config(directory: Path | None = None) -> dict:
    root = Path(directory) if directory is not None else Path(__file__).parent
    root = root.resolve()
    try:
        registry = json.loads((root / "registry.json").read_text(encoding="utf-8-sig"))
        if not isinstance(registry, dict) or not isinstance(registry.get("connectors"), list):
            raise ValueError("Registry must contain a connectors list.")
        if registry["schema_version"] != 1:
            raise ValueError("Unsupported connector configuration version.")
        definitions = {}
        for entry in registry["connectors"]:
            path = (root / entry["definition"]).resolve()
            if not path.is_relative_to(root):
                raise ValueError("Connector definition must remain inside the connector directory.")
            definition = json.loads(path.read_text(encoding="utf-8-sig"))
            if not isinstance(definition, dict):
                raise ValueError("Connector definition must be an object.")
            if definition["id"] != entry["id"] or entry["id"] in definitions:
                raise ValueError("Connector IDs must match and be unique.")
            if not isinstance(entry["enabled"], bool) or not isinstance(definition["operations"], dict):
                raise ValueError("Invalid connector settings.")
            definitions[entry["id"]] = {**definition, "enabled": entry["enabled"]}
        return definitions
    except (OSError, ValueError, KeyError, TypeError) as error:
        raise ConnectorError(f"Invalid connector configuration ({type(error).__name__}).", status="invalid_input") from None
