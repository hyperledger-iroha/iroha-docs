# Compatibility Matrix

This page shows what each Iroha SDK contains and which cross-SDK scenarios have
recorded test results. Use it to choose an SDK for your application.

## What Each SDK Contains

This table describes the public APIs in the SDK sources at the pinned
[`hyperledger-iroha/iroha`](https://github.com/hyperledger-iroha/iroha) revision.
It is not a test result.

| Feature                                                 | Rust | Python | JavaScript / TypeScript | Kotlin and Java | Swift   | C# / .NET |
| ------------------------------------------------------- | ---- | ------ | ----------------------- | --------------- | ------- | --------- |
| I105 account addresses                                  | Yes  | Yes    | Yes                     | Yes             | Yes     | Yes       |
| Signed account requests to Torii                        | Yes  | Yes    | Yes                     | Yes             | Yes     | Yes       |
| Build, sign and submit transactions, then follow status | Yes  | Yes    | Yes                     | Yes             | Yes     | Yes       |
| Filtered lists of accounts, assets and other records    | Yes  | Yes    | Yes                     | Yes             | Yes     | Yes       |
| Signed queries through `POST /v1/query`                 | Yes  | Yes    | No                      | Limited         | Limited | Yes       |
| Live events                                             | Yes  | Yes    | Yes                     | Yes             | Yes     | Yes       |
| IrohaConnect wallet sessions                            | Yes  | Yes    | Yes                     | Yes             | Yes     | No        |
| Kaigi calls                                             | Yes  | Yes    | Yes                     | Yes             | Yes     | Yes       |
| Petal Stream optical transfer                           | Yes  | Yes    | Yes                     | Yes             | Yes     | Yes       |
| Kagemusha offline wallet                                | No   | No     | Read only               | Yes             | Yes     | No        |

Some cells need more detail:

- **Limited** means that the SDK uses `POST /v1/query` for one purpose: to check
  that a transaction is in a committed block. Use the filtered lists for other
  reads.
- **Read only** means that the SDK can fetch wallet evidence from Torii. It
  cannot hold a wallet or make a payment.
- Java applications use the Kotlin libraries `core-jvm` and `client-android`.
- Petal Stream is a separate package for Rust (`iroha_petal`) and Python
  (`iroha-petal`).

To install an SDK and send a first transaction, see
[SDK tutorials](/guide/tutorials/index.md).

## Recorded Scenario Results

The table below loads the bundled snapshot for the pinned revision. It
consists of:

- **Stories** in the first column
- **SDKs** across the remaining columns
- **Status symbols** for covered, failed, and missing data

Only results verified by the refresh workflow are reported as covered or
failed. Scenarios without evidence for the pinned revision are shown as
missing data rather than inheriting results from another source revision.
Missing data does not mean that the SDK lacks the feature.

<CompatibilityMatrixTable />

::: info
Set `VITE_COMPAT_MATRIX_URL` only to override the bundled snapshot with a
compatible live backend. Without that variable, the page loads
`src/public/compat-matrix.json`.
:::
