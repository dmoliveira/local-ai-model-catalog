# Contributing

Catalog corrections and carefully sourced additions are welcome.

## Before proposing an entry

1. Confirm the exact upstream repository and model revision.
2. Link the recommended Mac-compatible conversion, if one exists. Do not label a CUDA-only or unsupported runtime as Apple Silicon-ready.
3. Check the model card and license, including any restrictions that apply to a conversion.
4. Estimate the size of the selected files—not just the whole repository—and note when a repository contains multiple quantizations.
5. Describe memory fit as a reasoned estimate, including runtime caveats. Do not imply local testing unless it was actually performed.
6. Keep model weights out of this repository.

## Validate changes

```bash
python3 -m json.tool docs/catalog.json > /dev/null
python3 scripts/validate_catalog.py
```

For a visual check, serve the `docs/` directory with the command in the README and check search, filters, source links, and a narrow mobile viewport.

## Release a catalog update

Update `catalogVersion` and `lastReviewed` in `docs/catalog.json`, add a matching section to `CHANGELOG.md`, and write `releases/vX.Y.Z.md`. Tag and publish the snapshot as `vX.Y.Z`.
