# Contributing

Catalog corrections and carefully sourced additions are welcome.

## Before proposing an entry

1. Confirm the exact upstream repository and model revision.
2. Link the recommended Mac-compatible conversion, if one exists. Do not label a CUDA-only or unsupported runtime as Apple Silicon-ready.
3. Check the model card and license, including any restrictions that apply to a conversion.
4. Estimate the size of the selected files—not just the whole repository—and note when a repository contains multiple quantizations.
5. Describe memory fit as a reasoned estimate, including runtime caveats. Do not imply local testing unless it was actually performed.
6. Keep model weights out of this repository.

## Update the directory

Edit `docs/catalog.json`. Keep `id` stable: it is the public link to the model. `featured` sets the opening cards; the remaining entries follow catalog order. For a new category, add a transparent square PNG and a matching symbol in `docs/assets/icons.svg`. Both use the lowercase category name with spaces replaced by hyphens.

Refresh the generated links in the README and the static HTML directory, then validate them:

```bash
python3 scripts/sync_directory.py
python3 scripts/validate_catalog.py
node --check docs/site.js
```

Serve `docs/` with the command in the README. Check the model link, search, filters, and the narrow mobile layout. If the featured row or design changes, update the light and dark previews in `docs/assets/`.

## Release a catalog update

Update `catalogVersion` in `docs/catalog.json`, the version and release date in `CITATION.cff`, and the sitemap date. Change `lastReviewed` when you review the model sources. Add a matching section to `CHANGELOG.md` and write `releases/vX.Y.Z.md` before validation. After the Pages workflow succeeds, publish the release from that commit with the matching notes.
