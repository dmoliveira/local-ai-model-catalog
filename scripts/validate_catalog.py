#!/usr/bin/env python3
"""Validate catalog structure and the static pages deployment inputs."""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG_PATH = ROOT / "docs" / "catalog.json"
REQUIRED_FIELDS = {
    "id",
    "name",
    "category",
    "task",
    "parameters",
    "macFormat",
    "runtime",
    "fit64gb",
    "license",
    "status",
    "notes",
}


def fail(message: str) -> None:
    print(f"catalog validation failed: {message}", file=sys.stderr)
    raise SystemExit(1)


def main() -> None:
    try:
        catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        fail(f"cannot read docs/catalog.json: {error}")

    if not isinstance(catalog, dict):
        fail("top-level JSON value must be an object")
    if not catalog.get("catalogVersion"):
        fail("catalogVersion is required")
    if not catalog.get("lastReviewed"):
        fail("lastReviewed is required")

    models = catalog.get("models")
    if not isinstance(models, list) or not models:
        fail("models must be a non-empty array")

    seen_ids: set[str] = set()
    for index, model in enumerate(models):
        location = f"models[{index}]"
        if not isinstance(model, dict):
            fail(f"{location} must be an object")
        missing = REQUIRED_FIELDS - model.keys()
        if missing:
            fail(f"{location} is missing: {', '.join(sorted(missing))}")
        model_id = model["id"]
        if not isinstance(model_id, str) or not model_id.strip():
            fail(f"{location}.id must be a non-empty string")
        if model_id in seen_ids:
            fail(f"duplicate model id: {model_id}")
        seen_ids.add(model_id)

        for field in ("sourceRepo", "macRepo"):
            repo = model.get(field)
            if repo is not None and (
                not isinstance(repo, str)
                or repo.count("/") != 1
                or any(part in ("", ".", "..") for part in repo.split("/"))
            ):
                fail(f"{location}.{field} must be null or an owner/repository pair")

    for relative in (
        "docs/index.html",
        "docs/site.css",
        "docs/site.js",
        "docs/assets/hero.svg",
        "docs/assets/logo.svg",
        "docs/robots.txt",
        "docs/sitemap.xml",
    ):
        if not (ROOT / relative).is_file():
            fail(f"missing Pages input: {relative}")

    print(
        f"Catalog v{catalog['catalogVersion']}: "
        f"{len(models)} models, {len({model['category'] for model in models})} categories; "
        "structure and Pages inputs are valid."
    )


if __name__ == "__main__":
    main()
