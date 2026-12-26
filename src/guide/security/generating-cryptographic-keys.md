# Generating Cryptographic Keys

Use `kagami keys` to generate client, peer, and validator key material for
Iroha 3. To prepare a whole node, use `kagami node init` instead. It creates the
validator, transport, and streaming keys together with a starter configuration.
See [Keys for Network Deployment](/guide/configure/keys-for-network-deployment.md).

## Basic Usage

From the Iroha source checkout:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 --out-dir ./client-key
```

The parent directory must already exist, and the target directory must not. Kagami
creates it so that only you can open it. `kagami` writes `public.key` and
`private.key` with mode `0600` and does not print key material. With `--pop`, it
also writes `pop.hex`.

`--out-dir` fails closed on platforms where Kagami cannot enforce these
owner-only filesystem rules. The private-key file is an unencrypted export,
not a hardware or non-exportable production signer. Import it into the
approved custody boundary and remove the export according to the deployment's
procedure.

## Algorithms

Without `--algorithm`, Kagami creates an ML-DSA-65 key. The most common choices
are:

| `--algorithm` | Name       | Use it for                                                                                                       |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `ml-dsa`      | ML-DSA-65  | Accounts and validators that must resist attacks by quantum computers. Keys and signatures are much larger        |
| `ed25519`     | Ed25519    | Client accounts, and the transport and streaming identities of every node                                        |
| `secp256k1`   | secp256k1  | Client accounts that need this curve, for example to reuse existing wallets                                      |
| `bls_normal`  | BLS-normal | Validators. This is the default of `kagami node init`                                                            |

Kagami also offers `ml-dsa-87`, `aigis-sig2-sm3`, `bls_small`, and GOST R
34.10-2012 parameter sets. It does not generate SM2 keys.

A key works only on a network that allows its algorithm. The allowed list for
accounts is an on-chain parameter, `crypto_admission_policy_v1`, set in genesis.
Read it from any node. The response lists the algorithms in `allowed_signing`:

```bash
curl -fsS "$TORII/v1/accounts/capabilities"
```

Check the exact algorithms supported by your build with:

```bash
cargo run --bin kagami -- keys --help
```

## Deterministic Development Keys

For reproducible fixtures, pass a 32-byte seed encoded as 64 hexadecimal
characters. An optional `0x` prefix is accepted:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --seed-hex 1111111111111111111111111111111111111111111111111111111111111111 \
  --out-dir ./fixture-client-key
```

The seed is private-key material. Use deterministic seeds only for local
development and tests. Omit `--seed-hex` to generate a production key from
operating-system randomness.

## BLS Consensus Keys and Proofs-of-Possession

Validators use BLS-normal or ML-DSA-65 keys, and all validators of a network use
the same algorithm. A proof of possession (PoP) shows that the operator holds the
private key. Generate a BLS-normal key and its PoP with:

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--pop` is valid only with `bls_normal` and `ml-dsa`; it adds `pop.hex` to the
custody directory.
Signed genesis requires a matching PoP for every voting validator. In peer
configuration, `trusted_peers_pop` lists the validators and their PoPs. Trusted
peers that are not in that list are observers. An empty list defines no
validators, and a node rejects a PoP that is invalid, repeated, or for a peer that
is not trusted.

## Custody Output

`kagami keys` requires `--out-dir` and never writes private key material to
standard output. Read `public.key`, `private.key`, and optional `pop.hex` from
the generated directory. Each file contains one canonical value followed by a
newline, which makes explicit file-based automation straightforward:

```bash
PUBLIC_KEY=$(tr -d '\n' < ./client-key/public.key)
```

For the complete Kagami help as Markdown:

```bash
cargo run --bin kagami -- advanced markdown-help
```
