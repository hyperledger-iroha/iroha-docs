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

A scheduled workflow opens a pull request whenever a newer verified Iroha
commit is available. Review those pull requests like source changes and update
any prose that the regenerated references contradict. Commits you push to that
pull request keep it in place; later refreshes comment instead of replacing it.

Pages also cite Iroha source at the pinned commit, and every cookbook recipe
must cite it. Once the cookbook and the other citing pages are correct at the
new pin, in English and every translation, move their citations:

```bash
pnpm move:iroha-citations --source /path/to/iroha
```

It refuses while any cited path is missing at the pin. A translation's source
hash follows its English page only if the translation was current before.

Maintainers can also refresh locally from a clean Iroha checkout of the
selected commit:

```bash
pnpm select:iroha
pnpm refresh:iroha --source /path/to/iroha --pin <commit> --ref <ref>
pnpm validate:provenance
```

The refresh writes checked-in snippets and public OpenAPI data, updates their
SHA-256 provenance, and records the pin. It refuses a commit whose signature
GitHub does not verify, or one that is not reachable from the tracked branch or
a tracked release tag. See [`provenance/README.md`](provenance/README.md).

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

For Kotodama documentation, also compile every `kotodama`, `ko`, and `koto`
fence and every static contract source embedded in JavaScript or TypeScript:

```bash
pnpm validate:kotodama --koto /absolute/path/to/koto
```

The same command checks the contract files in `src/public/examples/contracts` and
runs their tests from `etc/contracts`. Each contract file needs a test.

This optional qualification uses the explicitly supplied compiler and checks
formatting with the same executable. It does not fetch or build Iroha, and the
normal site checks remain independent of an Iroha checkout. A fence can declare
`zk` or `chain=369` when it needs that compilation context; otherwise it uses
the ordinary compiler surface and chain discriminant `753`. Identical programs
across translations are compiled once. Use complete compilable examples in
language fences and `text` for intentionally partial syntax explanations.

For examples spanning files, add `file=counter.ko` to the contract fence and
`file=counter.test.ko test` to its test fence. Named files on one page form an
isolated source directory; paths must be canonical relative `.ko` paths without
traversal or duplicate names. The checker runs `koto test --format json` for
`test` fences and checks formatting for every example. Translations share a
validation run only when the entire named-file context and compiler capabilities
match. Unnamed fences remain standalone examples.

For pull requests, explain what changed and why, link related issues, and list
the commands run. Use DCO sign-off for commits. Maintainers are listed in
[MAINTAINERS.md](MAINTAINERS.md), and ownership is configured in
[.github/CODEOWNERS](.github/CODEOWNERS).

Contributions are provided under the repository license. Documentation content
uses CC-BY-4.0; see [LICENSE](LICENSE).
