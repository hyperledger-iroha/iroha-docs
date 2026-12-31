# Generated Reference Provenance

`iroha.json` is the machine-readable source of truth for artifacts imported or
generated from the Iroha implementation repository. Normal documentation
installs and builds consume the checked-in outputs without fetching Iroha.

- `source.track` names what refreshes follow: the newest commit on `branch`
  whose signature GitHub verifies, or a newer release tag matching the
  `release_tags` glob.
- `source.ref` and `source.commit` record the public ref and the exact commit
  that every artifact was generated from. GitHub verifies the commit's
  signature (for a tag, the tag's signature also counts), and the commit is
  reachable from the ref, so a signed commit that exists only in a fork or an
  unmerged pull request is never pinned.
- Each artifact records its source path (`copy` keeps the file as it is;
  `render` converts it with the renderer registered for the artifact in
  `etc/generated-references.ts`) or its generator command (`command`), its
  checked-in target, and SHA-256 hashes. `pnpm validate:provenance` checks the
  manifest and the hashes offline.

`pnpm select:iroha` chooses the next pin. Then
`pnpm refresh:iroha --source /path/to/clean/iroha --pin <commit> --ref <ref>`
verifies it and regenerates every artifact from that commit. Generators run
only in a clean checkout of the pinned commit, and a failed generator leaves the
manifest and the artifacts unchanged. Do not hand-edit generated outputs.

Pages cite Iroha source at the pinned commit, and the cookbook validator
requires every recipe to cite it. A new pin therefore fails
`pnpm validate:cookbook` until the citing pages are checked against it and
`pnpm move:iroha-citations --source /path/to/iroha` moves their citations.

## Whitepaper

`src/public/downloads/sora-nexus-whitepaper.pdf` is built by hand from the LaTeX
source in `specs/whitepaper` of the Iroha repository. Its entry under
`publications` records its own commit, because the whitepaper changes
independently of the generated references. Refreshes keep the entry and the file.
The commit must meet the same rules as `source.commit`: GitHub verifies its
signature, and it is reachable from the tracked branch or a tracked release tag.
`pnpm validate:provenance` checks the entry and the PDF hash offline; check the
signature and the ref on GitHub when you update it.

To publish a newer version, check out the chosen commit in a clean Iroha clone
and build the PDF there. XeLaTeX needs the IEEEtran bibliography style, which
Debian and Ubuntu ship in `texlive-publishers`:

```bash
cd /path/to/iroha/specs/whitepaper
export SOURCE_DATE_EPOCH="$(git show -s --format=%ct HEAD)" FORCE_SOURCE_DATE=1
latexmk -xelatex -interaction=nonstopmode -halt-on-error \
  -outdir=../../output/pdf sora_nexus_whitepaper.tex
```

Copy `output/pdf/sora_nexus_whitepaper.pdf` over the published file, then update
`commit`, `ref` and `sha256` in the entry.
Builds of one commit in different directories differ only in the PDF file ID, so
compare their text rather than their hashes.
