# Changelog

Notable changes to the catalog and site are recorded here. Individual model licenses and revisions remain controlled by their upstream authors.

## [0.7.0](releases/v0.7.0.md) - 2026-12-23

- Added Qwen3-ASR for broad language and Chinese dialect coverage, plus Voxtral Realtime for low-latency streaming transcription.
- Kept runtime notes explicit for audio streaming and live-input support.

## [0.6.0](releases/v0.6.0.md) - 2026-12-23

- Added Whisper large-v3-turbo and NVIDIA Parakeet TDT v3 as complementary multilingual speech-recognition baselines.
- Recorded model-specific Apple runtime and license details.

## [0.5.0](releases/v0.5.0.md) - 2026-12-23

- Added dedicated document parsing, speech recognition and diarization, music understanding, and retrieval reranking models.
- Marked specialist MLX runtimes and community ports for compatibility checks.

## [0.4.0](releases/v0.4.0.md) - 2026-12-23

- Added Apple Silicon language variants from OpenAI, Google, DeepSeek, Microsoft, NVIDIA, ByteDance, Cohere, IBM, Z.ai, Moonshot, AllenAI, and Tencent, with runtime caveats for custom architectures.
- Added recent vision and image-generation choices from OpenBMB, Tencent, and OpenMOSS, including a compact multimodal model with retrieval and decision tasks.
- Updated Muse Glimmer 1.5 to Meta's official GGUF repository and clarified that it needs a llama.cpp runtime rather than oMLX.
- Kept download estimates separate from peak unified-memory needs and marked runtime-specific caveats.

## [0.3.0](releases/v0.3.0.md) - 2026-12-20

- Replaced the vintage computer with a silver Mac mini in the landscape, logo, README and social preview.
- Added 20 M-series chip profiles, selectable unified memory, and download-size filters relative to RAM. M5 Pro with 64 GB remains the reference.
- Selected a GGUF build for Muse Glimmer and corrected the download estimates for Maya, IDOL and Mistral 5 Nano using current file sizes.
- Added a linked **by DMZ** credit to the catalog and README.

## [0.2.0](releases/v0.2.0.md) - 2026-12-20

- Added an illustrated mountain panorama, a pixel Mac logo, ten category icons, and light and dark previews for GitHub.
- Added a compact list, download-size sorting, browser bookmarks, dark mode, and shareable model details and filters.
- Linked each model from the README and added a static source directory for browsers without JavaScript.
- Added a sync check for the two directories and validation for artwork, featured models, and versioned release notes.

## [0.1.0] - 2026-12-20

### Added

- Initial public catalog covering 27 unique entries across language, decision, vision, image, video, speech, music, embedding, 3D, and time-series workloads.
- Apple Silicon-oriented variants and 64 GB unified-memory guidance where a source could be verified.
- Searchable, category-filterable GitHub Pages site backed by `docs/catalog.json`.
- Custom project banner, release notes, and documented update guidance.

### Notes

- Catalog recommendations are research candidates, not locally benchmarked results.
- Some screenshot repository links could not be verified or did not have a confirmed Apple-native runtime; those limitations are marked in the catalog.
- No model weights are included or hosted by this repository.
