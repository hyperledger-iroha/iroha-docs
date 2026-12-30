# SDK Tutorials

These pages summarize the Iroha 3 client entry points shipped from the main
workspace, including canonical package names, installation paths, and minimal
starting points.

## Recommended Order

1. [Install Iroha 3](/get-started/install-iroha.md)
2. [Launch Iroha 3](/get-started/launch-iroha.md)
3. Pick an SDK:
   - [Rust](/guide/tutorials/rust.md)
   - [Python](/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/guide/tutorials/javascript.md)
   - [Kotlin, Android, and Java](/guide/tutorials/kotlin-java.md)
   - [Swift and iOS](/guide/tutorials/swift.md)
   - [C# and .NET](/guide/tutorials/csharp.md)
4. Review the [sample apps](/guide/tutorials/sample-apps.md) when you want a
   complete client application reference.
5. Use [Kaigi authorization](/guide/tutorials/kaigi.md) to integrate proof-bound
   meeting lifecycle actions with authenticated ledger state.
6. Start the [Kotodama language tour](/guide/tutorials/kotodama.md) to
   write contracts, then use [Musubi packages](/guide/tutorials/musubi.md)
   for reusable Kotodama source libraries with pinned on-chain registry
   dependencies.

## Choose an SDK

Build each SDK from the same source revision as the node you connect to.

| SDK | Package | Needs | Key algorithms for signing |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | all that the `iroha` build enables |
| Python | `iroha-python` | Python 3.10 or later | Ed25519 for quoted transactions; other algorithms through the crypto helpers |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | ML-DSA-65 by default, Ed25519, and others |
| Kotlin and Java | `core-jvm`, `client-android` | Java 8 API level, or Android API 24 | ML-DSA-65, Ed25519, and others |
| Swift | `IrohaSwift` | iOS 15 or macOS 12, Swift tools 5.9 | ML-DSA-65 by default, Ed25519, and others |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Ed25519 only |

Except for the Rust crate, every SDK uses a native library built from the Iroha
source for some or all of its account, encoding, and signing work. Each page
lists what needs it.

## The Shared Example

Every SDK page uses the same small program:

1. Connect to one Torii endpoint.
2. Read the node status and the balances of an account.
3. Transfer one unit of an asset.
4. Wait until the transaction is `Applied`.
5. Check that the new recipient has `1 XOR`.

A transaction names the network it is for, so a client needs three values
besides the endpoint: the network ID, a private key, and the account that the
key controls. The network ID is the hash of the network's genesis block. It is
not the `chain` UUID from the client config.

### Run the transfer

Build your SDK first. For JavaScript, use a clean checkout so the native build records the unmodified source. For the CLI, skip the SDK.

Start the [generated network](/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network). Save the archive in the Iroha repository root.

[Download the source projects](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Run one tab with Python 3.11 or later. Each run sends `1 XOR` to a new recipient.

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

Check the last two lines. To verify the balance independently, replace `<RECIPIENT>` with the printed address.

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### Prepare a Local Network

The following setup is only for running individual snippets.

[Generate and start a local network](/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network),
then create a recipient key and export the values that the examples read. The
generated client has an Ed25519 key and a funded XOR balance:

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

`802620` marks an Ed25519 private key in the config, and `ed0120` marks an
Ed25519 public key. The 64 hexadecimal digits after each prefix are the raw key
that the SDKs accept. The asset is XOR, which also pays
the network fee on this network. With the default account policy, the transfer
creates the recipient account.

::: warning
Use only disposable keys in environment variables. A production application
loads its key from a keystore or a secret manager.
:::

### What "Done" Means

An accepted HTTP request is not a finished transaction. All SDKs report success
only after the node's global state shows the transaction as `Applied` in a
block. `Rejected` and `Expired` are final failures.

If the connection drops after you submit, the outcome is unknown. Keep the
transaction hash and ask for its status. Do not build and send a second
transaction: both could be applied.

## Samples

The upstream workspace contains JavaScript recipes, Swift/iOS and Android sample
projects, and C# console samples.

- [Sample apps overview](/guide/tutorials/sample-apps.md)
- [Kaigi authorization in a JavaScript app](/guide/tutorials/kaigi.md)
- [Determinism and randomness in Kotodama](/guide/tutorials/randomness.md)

## Source of Truth

All SDK pages here are derived from the current upstream workspace:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (Java mirror of the Kotlin-first Android surface)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

When in doubt, prefer the README and package metadata in those directories;
they describe the source revision you are building.
