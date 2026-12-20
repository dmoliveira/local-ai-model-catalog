#!/usr/bin/env python3
"""Validate catalog structure and the static pages deployment inputs."""

import json
import re
import sys
import xml.etree.ElementTree as ET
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
    "macSizeGb",
    "macSizeNote",
    "sourceRepo",
    "macRepo",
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

    hardware = catalog.get("hardware", {})
    presets = hardware.get("presets", {})
    if hardware.get("defaultRamGb") not in presets.get(hardware.get("defaultChip"), []):
        fail("the reference chip must support the default RAM preset")
    for chip, sizes in presets.items():
        if (not sizes or not all(type(size) is int and size > 0 for size in sizes)
                or sizes != sorted(set(sizes))):
            fail(f"{chip}: RAM presets must be positive, unique and ascending")

    models = catalog.get("models")
    if not isinstance(models, list) or not models:
        fail("models must be a non-empty array")

    seen_ids: set[str] = set()
    icons = {icon.get("id") for icon in ET.parse(ROOT / "docs/assets/icons.svg").getroot()}
    html = (ROOT / "docs/index.html").read_text(encoding="utf-8")
    status_select = html.partition('id="status-filter"')[2].partition("</select>")[0]
    statuses = set(re.findall(r'<option value="([\w-]+)">', status_select))
    for index, model in enumerate(models):
        location = f"models[{index}]"
        if not isinstance(model, dict):
            fail(f"{location} must be an object")
        missing = REQUIRED_FIELDS - model.keys()
        if missing:
            fail(f"{location} is missing: {', '.join(sorted(missing))}")
        model_id = model["id"]
        if not isinstance(model_id, str) or not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", model_id):
            fail(f"{location}.id must be a lowercase URL slug")
        if model_id in seen_ids:
            fail(f"duplicate model id: {model_id}")
        seen_ids.add(model_id)
        category = model["category"].lower().replace(" ", "-")
        if category not in icons or not (ROOT / "docs/assets" / f"{category}.png").is_file():
            fail(f"{location}: missing category icon or illustration for {category}")
        if model["status"] not in statuses:
            fail(f"{location}: unknown status {model['status']}")
        size = model["macSizeGb"]
        if size is not None and (type(size) not in (float, int) or size <= 0):
            fail(f"{location}.macSizeGb must be positive or null")

        for field in ("sourceRepo", "macRepo"):
            repo = model.get(field)
            if repo is not None and (
                not isinstance(repo, str)
                or not re.fullmatch(r"[\w-]+/[\w-][\w.-]*", repo)
            ):
                fail(f"{location}.{field} must be null or an owner/repository pair")

    featured = catalog.get("featured", [])
    if len(set(featured)) != len(featured) or set(featured) - seen_ids:
        fail("featured must contain unique model IDs found in the catalog")
    for relative in (
        "docs/index.html",
        "docs/site.css",
        "docs/site.js",
        "docs/assets/atlas-sunset.webp",
        "docs/assets/atlas-mobile.webp",
        "docs/assets/mac.png",
        "docs/assets/map.png",
        "docs/assets/banner.jpg",
        "docs/assets/social.jpg",
        "docs/assets/catalog-light.png",
        "docs/assets/catalog-dark.png",
        "docs/assets/dm-sans-latin.woff2",
        "docs/assets/OFL.txt",
        "docs/robots.txt",
        "docs/sitemap.xml",
        f"releases/v{catalog['catalogVersion']}.md",
    ):
        if not (ROOT / relative).is_file():
            fail(f"missing Pages input: {relative}")

    print(
        f"Catalog v{catalog['catalogVersion']}: "
        f"{len(models)} models, {len({model['category'] for model in models})} categories; "
        f"{len(presets)} chip profiles; structure and Pages inputs are valid."
    )


if __name__ == "__main__":
    main()
