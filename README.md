# Mac AI Model Atlas

![Mac AI Model Atlas — a visual field guide to local AI models for Apple Silicon](docs/assets/hero.svg)

**Find local AI models that make sense for your Apple Silicon Mac.** Compare model families, Mac-friendly variants, approximate storage, runtimes, and practical memory notes in one searchable catalog.

[![GitHub Pages](https://img.shields.io/website?url=https%3A%2F%2Fdmoliveira.github.io%2Flocal-ai-model-catalog%2F&style=flat-square&label=live%20catalog)](https://dmoliveira.github.io/local-ai-model-catalog/)
[![Latest release](https://img.shields.io/github/v/release/dmoliveira/local-ai-model-catalog?display_name=tag&style=flat-square)](https://github.com/dmoliveira/local-ai-model-catalog/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-18a999?style=flat-square)](LICENSE)

## 🧭 Explore the catalog

**[Open the visual catalog →](https://dmoliveira.github.io/local-ai-model-catalog/)**

Browse language, vision, image, video, speech, music, embedding, decision, 3D, and time-series models. Search by name or task, then follow the source links to inspect the actual files and model-card instructions.

This catalog is tuned for research on an **Apple Silicon M5 Pro with 64 GB unified memory**. Recommendations are estimates—not local benchmark results or promises that a particular app supports every architecture.

## ✨ What you’ll find

- **One searchable list** with duplicate screenshot entries merged.
- **Mac-oriented variants** where a public MLX, GGUF, or other Apple-compatible option was found.
- **Practical caveats** for memory headroom, specialty runtimes, licenses, multi-quant repositories, and unverified sources.
- **Direct upstream links**—this project does not host or redistribute model weights.
- **Machine-readable data** in [`docs/catalog.json`](docs/catalog.json).

## 🚀 Run it locally

No package install or build step is required. With Python 3:

```bash
python3 -m http.server 8000 --directory docs
```

Open <http://localhost:8000> and use the search box or category filters. The page fetches `catalog.json`, so serve the directory over HTTP rather than opening `index.html` directly.

## 🧠 Read the size and compatibility notes

Catalog sizes are approximate download or storage estimates for the recommended artifact—not peak runtime memory. Context/KV cache, image encoders, video frames, and macOS all use additional unified memory.

Some Hugging Face repositories contain several quantizations or complete pipelines. The catalog calls out cases where you should select specific files or a subfolder instead of downloading the entire repository. Check the upstream model card before starting a large download.

Status labels distinguish a plausible candidate from an experimental conversion, a runtime that needs checking, or an entry with no verified Mac variant. Nothing here is presented as locally benchmarked.

## 🗂️ Project files

| Path | Purpose |
| --- | --- |
| [`docs/index.html`](docs/index.html) | GitHub Pages catalog |
| [`docs/catalog.json`](docs/catalog.json) | Catalog data and compatibility notes |
| [`docs/assets/hero.svg`](docs/assets/hero.svg) | Project banner artwork |
| [`CHANGELOG.md`](CHANGELOG.md) | Version-by-version project history |
| [`releases/`](releases/) | Human-readable notes for each catalog release |

## 🔄 Versioning and updates

The catalog version is recorded in `docs/catalog.json`. Meaningful snapshots receive a matching Git tag and release note under `releases/`; see the [changelog](CHANGELOG.md) and [GitHub releases](https://github.com/dmoliveira/local-ai-model-catalog/releases).

For a safe update, verify repository names, inspect the exact recommended files and license, refresh approximate sizes, update `lastReviewed`, and add a release note. See [`CONTRIBUTING.md`](CONTRIBUTING.md).

## ⚖️ Licensing

The catalog site, artwork, and project documentation are MIT-licensed; see [`LICENSE`](LICENSE). **That license does not apply to any model or model weights.** Each model remains subject to its upstream license and terms, which may restrict commercial use or require additional notices.
