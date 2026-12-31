# Agent Handbook

## Repository Purpose

- This repository is the canonical home for public, in-depth Hyperledger Iroha
  3 documentation and publishes to <https://docs.iroha.tech/>.
- The implementation repository may keep concise contributor notes,
  code-coupled specifications, Rustdoc, and generated test material. Do not
  duplicate public guides there.
- Treat the current Iroha implementation, configuration defaults, schemas, and
  tests as behavioral truth. Replace stale claims instead of preserving release
  history or migration guidance.

## Site and Tooling

- Preserve the VitePress architecture and keep the production base path at `/`.
- Use Node.js 24 and pnpm 9. Install with `pnpm install --frozen-lockfile`.
- Normal install, test, and build commands must not fetch Iroha source or
  require `../iroha`.
- Never source generated material from a mutable branch. Generate references
  only from the exact commit pinned in `provenance/iroha.json`, which must have
  a GitHub-verified signature and be reachable from `source.track`. Refresh with
  the scheduled workflow, or with `pnpm select:iroha` followed by
  `pnpm refresh:iroha --source /path/to/iroha --pin <commit> --ref <ref>`.
- Keep generated snippets, OpenAPI, schemas, CLI output, and provenance hashes
  checked in. Review their diffs like source code.
- Pages cite Iroha source at the pinned commit. After the pin moves, correct the
  cookbook and the other citing pages against it in English and every
  translation, then run `pnpm move:iroha-citations --source /path/to/iroha`.

## Content Policy

- Document the first Iroha 3 release only. Do not add historical comparisons,
  retired runtime targets, compatibility archives, or redirects for unpublished
  routes.
- Prefer concise local contributor instructions in the implementation
  repository and put tutorials, architecture, operations, SDK, and API guidance
  here.
- When implementation behavior changes, update the English source and all
  affected translations in the same change.
- Keep code, identifiers, commands, URLs, and wire-format details unchanged in
  translations.

## SORA Nexus Terminology and Article Framing

- Use **data space** and **data spaces** in English prose, headings, and captions.
  Do not write "dataspace" as an English word. Preserve exact code identifiers,
  configuration keys, commands, file paths, and URLs.
- Always write **SORA Nexus** for the platform or protocol. Reserve unqualified
  **Nexus** for the BIS Nexus project; preserve literal API and file names.
- Lead articles, diagrams, and institutional examples with **data spaces**:
  environments for an institution's or application's state, authority,
  governance, privacy/access policy, and applications. Call a bank's or national
  system's environment a data space, never a lane.
- A **lane** is a routing, dissemination, and certification mechanism associated
  with a data space. `LaneId` and `DataSpaceId` identify different things;
  `LaneConfig.dataspace_id` records their binding. Multiple lanes may share one
  data space. Creating or scaling a lane does not create a data space.
- Data spaces belong in the **data space catalog** (`[[nexus.dataspace_catalog]]`);
  lanes belong in the **lane catalog** (`[[nexus.lane_catalog]]`). A lane entry
  references its data space; it does not define or replace the data space entry.
- Explain lanes when transaction processing or capacity is relevant, after the
  data space model. The global chain sequences lane `0` directly; other active
  public lanes certify ordered batches that the global chain merges and executes
  against shared state. Lane certification is not separate state finality.
- Every data space is attached to SORA Nexus, even when its finality is local.
  Never write or imply that a data space can exist without SORA Nexus, and do not
  call one an "independent chain" or say that it runs "its own chain". Prefer
  "data space with local finality", and say in the same passage that it is
  attached to SORA Nexus. A separate Iroha network is not a data space.
- An independently executing data space root has its own signed genesis, State,
  consensus instance, and local finality. Its genesis names the global chain as
  its parent (`SumeragiRootScope::Dataspace`). Do not infer an independent root
  from a data space catalog entry or a lane. Do not describe every data space as
  having a separate root.
- Before drafting SORA Nexus material, read the [data space and lane glossary](src/reference/glossary.md#data-space)
  and confirm any execution/finality claims against the implementation. Use
  "Bank A's data space uses a lane to route transactions," never "Bank A is a lane."

## Internationalization

- English pages live at the root of `src/`.
- Maintained locale trees are `es`, `pt`, `fr`, `ru`, `ar`, `ur`, `ja`, `he`,
  `my`, `ka`, `hy`, `az`, `kk`, `ba`, `am`, `dz`, `uz`, `mn`, `zh-hant`, and
  `zh-hans`.
- Every locale must have exact page-for-page route parity with English.
- Translated frontmatter must include `translation_locale`,
  `translation_source`, `translation_source_hash`, and
  `translation_status: machine-validated`.
- Arabic, Hebrew, and Urdu are right-to-left locales. Preserve their direction
  metadata and verify layout behavior.

## Commands

- `pnpm dev` — start the local site.
- `pnpm build` — build the production site.
- `pnpm format:check` / `pnpm format:fix` — check or apply formatting.
- `pnpm lint` — lint TypeScript and Vue sources.
- `pnpm typecheck` — run TypeScript validation.
- `pnpm test` — run Vitest once.
- `pnpm translate` — regenerate all maintained translations.
- `pnpm validate` — enforce content, locale parity, and provenance policies.
- `pnpm cli validate-links .vitepress/dist` — validate built links.

Keep changes focused, add tests for tooling behavior, and report the checks run
in pull requests.
