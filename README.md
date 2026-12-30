# Hyperledger Iroha Documentation

This is the canonical repository for the public, in-depth documentation for
Hyperledger Iroha 3. The production site is
[docs.iroha.tech](https://docs.iroha.tech/).

The [`hyperledger-iroha/iroha`](https://github.com/hyperledger-iroha/iroha)
repository is the implementation source of truth. Generated references in this
repository are checked in and tied to an exact source commit in
[`provenance/iroha.json`](provenance/iroha.json). Normal installs and builds do
not fetch an Iroha branch or require a sibling checkout.

## Development

Use Node.js 24 and pnpm 9:

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Build and preview the production site:

```bash
pnpm build
pnpm serve
```

The build caps Node's old-space heap at 6 GiB. Static syntax-highlighted code
is compiled as one HTML literal per fence, and the plugins in
`etc/build-memory.ts` release what the build no longer needs, so the
multilingual site can keep its full local search index within that budget. Do
not raise the cap: the Vercel build machine has too little memory for it.

Vercel publishes `main` at the domain root for `docs.iroha.tech`. The GitHub
Actions workflow also builds with `/iroha-docs/` as its public path and deploys
the backup through GitHub's official Pages actions. The repository Pages source
must therefore be set to **GitHub Actions**; this workflow does not publish a
`gh-pages` branch. Domain ownership and routing are managed in the hosting and
DNS control planes, so do not add a checked-in `CNAME` file. The checked-in
GitHub workflows run the complete validation suite and verify that the
canonical Vercel site serves the exact `main` revision, renders the language
selector, and exposes a translated locale before reporting success. Vercel's
project settings own its build and output configuration.

## Validation

The four-validator example is maintained in `examples/iroha-trade-poc/`. After
editing its source, run `python3 etc/package-four-validator-kit.py` to rebuild the
public ZIP. Update the printed SHA-256 in the launch page and its translations.
`pnpm validate:kit` checks the archive against the example files and the English
guide without starting a network.

Run the same focused checks used by CI:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm validate
pnpm build
pnpm cli validate-links .vitepress/dist
pnpm cli validate-locales .vitepress/dist
```

`pnpm validate:i18n` requires every English route in all 20 maintained
translations. Each translated page records its source route, source SHA-256,
locale, and honest `machine-validated` status in frontmatter.

For a release-wide regeneration, use the corpus-tested provider split, then
handle Dzongkha with Google or reviewed manual translation:

```bash
pnpm translate --provider=bing --locale=es,pt,fr,ru,ar,ur,ja,he,az,kk,ba,am,uz,mn,zh-hant,zh-hans
pnpm translate --provider=nllb --python=.venv-translate/bin/python --model=.cache/nllb-200-distilled-600M-ct2 --locale=my,ka,hy
pnpm translate --provider=google --locale=dz --concurrency=1
```

Provider output is not publication-ready by itself. Compare every changed page
with English, correct terminology and idiom, and run the complete locale audit:

```bash
pnpm validate:i18n
pnpm validate:i18n-audit
pnpm exec tsx etc/audit-i18n-scripts.ts --english-leakage
pnpm exec tsx etc/audit-i18n-scripts.ts --ratios
pnpm exec tsx etc/audit-i18n-scripts.ts --high-ratios
```

Use `--locale=fr,ja` for a selected comma-separated set and
`--concurrency=4` to tune bounded translation requests. Omitting `--locale`
with Bing selects only the 16 corpus-approved targets; the CLI rejects Bing for
`my`, `ka`, and `hy` because full-corpus probes introduced unrelated scripts.
Google remains the default provider and can be selected explicitly with
`--provider=google` for a focused update. The pinned local NLLB-200 environment
handles those three locales and remains available as an offline fallback, but
its output requires particularly close review. See
[`etc/TRANSLATION.md`](etc/TRANSLATION.md) for implementation details.

The separately downloaded
[`facebook/nllb-200-distilled-600M`](https://huggingface.co/facebook/nllb-200-distilled-600M)
checkpoint is published by Meta under
[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), which does not
permit commercial use. The local setup uses the
[`osa911` int8 CTranslate2 conversion](https://huggingface.co/osa911/nllb-200-distilled-600M-ct2-int8)
of that checkpoint. Neither model is redistributed by this repository; review
their model cards and license before downloading or using them.

## Refresh Generated Iroha References

[`provenance/iroha.json`](provenance/iroha.json) pins the exact Iroha commit
that every generated reference comes from. GitHub must verify the commit's
signature, and the commit must be reachable from the tracked branch or a
tracked release tag recorded under `source.track`.

The [refresh workflow](.github/workflows/refresh-iroha.yaml) runs daily and on
demand. It selects the newest verified commit on the tracked branch, or a newer
verified release tag, regenerates every reference from that exact commit, and
opens or updates a pull request from `automation/refresh-iroha`. Once reviewers
push commits to it, later runs leave it in place and comment instead. The
repository setting **Allow GitHub Actions to create and approve pull requests**
must be enabled for the workflow to open that pull request.

To refresh locally, select the pin, check it out in a clean Iroha checkout, and
regenerate:

```bash
pnpm select:iroha
pnpm refresh:iroha --source /path/to/iroha --pin <commit> --ref <ref>
pnpm validate:provenance
```

Without `--pin` and `--ref`, `pnpm refresh:iroha --source /path/to/iroha`
regenerates the references at the current pin. Both commands check signatures
and reachability through the GitHub API; set `GITHUB_TOKEN` to raise its rate
limit. Review the regenerated diffs like source changes.

Source citations in the pages move separately, once the cookbook and the other
citing pages have been checked against the new pin:
`pnpm move:iroha-citations --source /path/to/iroha`.

## Optional Site Configuration

- `VITE_FEEDBACK_URL` enables the feedback form submission target.
- `VITE_COMPAT_MATRIX_URL` overrides the checked-in SDK capability snapshot.

## License

Documentation is available under the Creative Commons Attribution 4.0
International License (CC-BY-4.0). See [LICENSE](LICENSE).

## Reader checks

Use these goals for a first-time reader walkthrough. Start timing after the
listed prerequisites are in place. Record the language, device type, elapsed
time and first step that needed help. Keep account details and transaction
hashes out of the notes.

| Task | Prerequisite | Finish when | Target |
| --- | --- | --- | --- |
| Explore Taira | Browser | The reader can explain one block and its receipts | 1 minute |
| Receive test XOR | Wallet with Taira faucet support | Test XOR appears in the new account | 5 minutes |
| Build with an SDK | Installed SDK and running localnet | A new recipient has exactly 1 XOR | 15 minutes |
| Run a network | Installed node and CLI tools | The four-validator network applies a test transaction | 10 minutes |

Record an unavailable testnet separately. Use the offline example to check
whether readers can identify the rejected transaction while Taira is down.

The SDK guide links to a reproducible ZIP of the source projects in
`examples/first-transfer/`. Use Python 3.11 or later to update and check it.

```bash
python3 etc/package-first-transfer.py
python3 etc/package-first-transfer.py --check
python3 -B etc/test-first-transfer.py
```

The **Verify a first transfer on a disposable localnet** workflow runs
the CLI, Rust, Python, JavaScript, Kotlin and C# independently by default.
Launch it manually to select one client or the full set. Pushing changes to
the examples, archive, verification scripts, workflow or pin on a
`verify-sdk/**` branch also runs the full set. The jobs share one build of
the pinned tools. Each job starts its own network and measures the time
from running the example to verifying the recipient balance. The summary shows passes, attempts and
missing reports. Swift requires a local Apple toolchain. Keep normal builds
and tests independent of that checkout. Vitest also executes the six offline
application examples and compares their output to the guide.

After building, check the ranking of common troubleshooting queries and all
search anchors in each language. The browser suite uses local fixtures for
Taira and exercises mobile, desktop and all three right-to-left languages.
It checks the troubleshooting choices and their links in all 21 languages.

```bash
pnpm check:search
pnpm exec playwright-core install --only-shell chromium
pnpm check:readers
```

Use `pnpm check:search --public-path /iroha-docs/` for the backup build.
Add representative searches to `etc/search-index-quality.ts` as problems are
reported. These checks use a fixed query set. The site does not collect
readers’ search strings or transaction hashes for analytics.

When `VITE_FEEDBACK_URL` is set, the page footer sends a rating only on a
reader's click. Ratings use the existing feedback endpoint with `kind` set
to `other`, `feedback` set to `rating:helpful` or `rating:unhelpful`, the
page pathname in `location.pathname` and the page language in `language`.
Without a configured endpoint, readers can still open a documentation issue.

To prioritize recurring issues, provide an export with one feedback JSON
object per line on standard input. The local report shows counts per page
and language, ordered by bugs and negative ratings. It omits free text,
contacts and URL parameters. Keep the input file outside the repository.

```bash
pnpm --silent report:feedback < /path/to/feedback.ndjson
```
