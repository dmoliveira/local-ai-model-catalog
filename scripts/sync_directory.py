#!/usr/bin/env python3
"""Refresh the README links and the no-JavaScript Pages directory from catalog.json."""

import json
import re
import sys
from html import escape
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://dmoliveira.github.io/local-ai-model-catalog/"
START = "<!-- directory:start -->"
END = "<!-- directory:end -->"


def directories(models):
    groups = {}
    for model in models:
        groups.setdefault(model["category"], []).append(model)

    readme = ["| Category | Models |", "| :---: | :--- |"]
    page = []
    for category, entries in groups.items():
        art = category.lower().replace(" ", "-")
        links, sources = [], []
        for m in entries:
            name = escape(m["name"])
            links.append(f'[{name}]({SITE}#{m["id"]})')
            repo = m["macRepo"] or m["sourceRepo"]
            if repo:
                sources.append(f'<a href="https://huggingface.co/{escape(repo)}">{name}</a>')
            else:
                sources.append(f"{name} (needs source)")
        readme.append(
            f'| <a href="{SITE}?category={quote(category)}#catalog">'
            f'<img alt="" src="docs/assets/{art}.png" width="34"><br>{escape(category)}</a> '
            f'| {" · ".join(links)} |'
        )
        page.append(f'          <p><strong>{escape(category)}</strong>{" · ".join(sources)}</p>')
    return "\n".join(readme), "\n".join(page), len(groups)


def main():
    models = json.loads((ROOT / "docs/catalog.json").read_text(encoding="utf-8"))["models"]
    table, index, count = directories(models)
    stale = []
    for filename, rows in [("README.md", table), ("docs/index.html", index)]:
        path = ROOT / filename
        original = path.read_text(encoding="utf-8")
        before, tail = original.split(START)
        _, after = tail.split(END)
        if filename == "docs/index.html":
            before = re.sub(r'(<b id="model-count">)\d+', rf'\g<1>{len(models)}', before)
            before = re.sub(r'(<b id="category-count">)\d+', rf'\g<1>{count}', before)
            rows += "\n          "
        else:
            rows += "\n"
        updated = f"{before}{START}\n{rows}{END}{after}"
        if original != updated:
            if "--check" in sys.argv:
                stale.append(filename)
            else:
                path.write_text(updated, encoding="utf-8")
    if stale:
        sys.exit(f"Stale {', '.join(stale)}. Run python3 scripts/sync_directory.py")


if __name__ == "__main__":
    main()
