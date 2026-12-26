# Contributing to Hyperledger Iroha Documentation

Thank you for improving the official Hyperledger Iroha 3 documentation
published at [docs.iroha.tech](https://docs.iroha.tech/).

Verify behavior against the current
[`hyperledger-iroha/iroha`](https://github.com/hyperledger-iroha/iroha)
implementation, its defaults, schemas, and tests. This is a first-release
documentation set: replace incorrect material directly instead of adding
historical comparisons, migration pages, or legacy redirects.

## Development Environment

Use Node.js 24 and pnpm 9:

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Installation is deterministic and does not download Iroha source or regenerate
checked-in references.

## Writing and Translation

- Put public and in-depth documentation in the relevant `src/` section.
- Add pages to VitePress navigation when readers need them there.
- Prefer relative links for documentation routes and reproducible command
  examples.
- Keep examples, identifiers, URLs, configuration names, ABI details, and wire
  formats exact.
- Update all maintained locale routes with the English source. Translation
  frontmatter must satisfy the contract documented in [README.md](README.md).
- Do not use an English page as a locale fallback.

For a release-wide regeneration, prepare the recommended local NLLB-200
provider once:

```bash
python3.9 -m venv .venv-translate
.venv-translate/bin/pip install -r etc/requirements-translate.txt
.venv-translate/bin/hf download \
  osa911/nllb-200-distilled-600M-ct2-int8 \
  --revision 46858753dbaf8eb5e21bb6f0037c3b90851e090a \
  --local-dir .cache/nllb-200-distilled-600M-ct2
```

Regenerate and validate all maintained locale trees with:

```bash
pnpm translate --provider=nllb \
  --python=.venv-translate/bin/python \
  --model=.cache/nllb-200-distilled-600M-ct2
pnpm validate:i18n
```

Use `--locale=<codes>` only for focused iteration. Google remains available as
the default provider or explicitly through `--provider=google`, but local NLLB
is the recommended all-locale path. More detail is in
[`etc/TRANSLATION.md`](etc/TRANSLATION.md).

The local model is Meta's
[`facebook/nllb-200-distilled-600M`](https://huggingface.co/facebook/nllb-200-distilled-600M),
licensed separately under
[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). That license
does not permit commercial use. The setup downloads the
[`osa911` int8 CTranslate2 conversion](https://huggingface.co/osa911/nllb-200-distilled-600M-ct2-int8);
neither model is redistributed here. Review both model cards and the license
before use.

## Graphics

Use an animated graphic when order or movement is the point, and Mermaid for a
static structure. Put the explanation in an ordered list inside the component.
The list is normal page text, so search, translation, and readers without
JavaScript still get it:

```md
<FlowScene name="trigger">

1. A transaction changes the ledger, and the change produces an event.
2. Iroha compares the event with the filter of each trigger.
3. The matching trigger starts its action under its own authority.
4. The action changes the world state as part of the same block.

</FlowScene>
```

| Component | Shows | Defined in |
| --- | --- | --- |
| `FlowScene` | Messages that move between parts of a system | `graphics/scenes.ts` |
| `ByteLayout` | The fields of a binary header | `graphics/byte-layouts.ts` |
| `CommitteeBloom` | A validator committee that you can take offline | `graphics/committee.ts` |
| `ShardRecovery` | Erasure-coded rows that you can lose and rebuild | `graphics/ShardRecovery.vue` |
| `EpochTimeline` | The handover between two validator committees | `graphics/EpochTimeline.vue` |

The files are in `.vitepress/theme/`. The list must have one item for each step of
the scene, and unit tests check the scene data. Add every new word inside a
graphic to `graphics/labels.ts` and to all locales in
`graphics/label-translations.ts`. Animations stop when a reader asks the system
for reduced motion.

## Generated References

Only maintainers should refresh generated material. Use a clean Iroha checkout
at the exact commit recorded in `provenance/iroha.json`:

```bash
pnpm refresh:iroha --source /path/to/iroha
pnpm validate:provenance
```

The command writes checked-in snippets and public OpenAPI data, then updates
their SHA-256 provenance. It never selects or fetches a branch. Do not mark
artifacts current until a compliant signed commit representing the final source
truth is publicly available and the references have been refreshed from it.
The currently pinned candidate is public and its copy-artifact hashes match,
but it is unsigned, so the manifest uses the explicit
`awaiting-signed-source-commit` state.

## Quality Checks

Run the checks relevant to the change:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm validate
pnpm build
pnpm cli validate-links .vitepress/dist
```

For pull requests, explain what changed and why, link related issues, and list
the commands run. Use DCO sign-off for commits. Maintainers are listed in
[MAINTAINERS.md](MAINTAINERS.md), and ownership is configured in
[.github/CODEOWNERS](.github/CODEOWNERS).

Contributions are provided under the repository license. Documentation content
uses CC-BY-4.0; see [LICENSE](LICENSE).
