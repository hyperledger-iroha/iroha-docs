# Genesis Reference

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

In the current Iroha 3 workflow, a `genesis.json` manifest describes the first transactions and parameters that will be applied when the network starts.

The signed artifact distributed to peers is a Norito-encoded `.nrt` file produced by `kagami genesis sign`.

This page lists the manifest fields and shows how to generate, sign, and distribute a genesis block by hand. For a development network, `kagami localnet up` does all of this for you. For validators on separate machines, use `kagami node init` and `kagami network create`, as the [genesis guide](/guide/configure/genesis.md) describes.

## Main Fields

A genesis manifest can define:

- `chain` for the chain identifier
- `chain_discriminant` for the [I105 network prefix](/reference/i105.md) of the account IDs in the manifest
- `executor` for an optional executor upgrade bytecode path
- `ivm_dir` for IVM libraries used by triggers and upgrades
- `consensus_mode` for the consensus mode that the network uses, `Permissioned` or `Npos`
- `wire_protocol_version` for the consensus protocol version, which is `1`
- `consensus_fingerprint` for an optional fingerprint of the consensus parameters
- `sumeragi_context` for the consensus settings that every node must share, such as the data-availability layout and policy hashes
- `transactions` for ordered parameter updates, instructions, triggers, and topology
- `crypto_admission_policy` for the signing algorithms that accounts may use; this field is required

Within `transactions`, topology entries pair peer ids and PoPs together:

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

A PoP, or proof of possession, shows that the peer holds the private key of its validator identity. It can be missing while you edit the manifest, but it must be present before you sign. The topology must contain exactly `3f + 1` validators, from 4 to 31.

## Generate a Manifest

Use Kagami to generate a template:

```bash
# List the --allowed-signing values in this order:
# ed25519, secp256k1, bls_normal, bls_small, ml-dsa
kagami genesis generate \
  --chain-id <CHAIN_ID> \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

Repeat `--allowed-signing` for every algorithm in the policy. Kagami adds nothing that you leave out. Use `--profile` with `iroha3-dev`, `iroha3-taira`, or `iroha3-nexus` to select the chain ID, block timing, and consensus mode of a known network.

For the public SORA Nexus data space, `npos` is the expected consensus mode. Other Iroha 3 deployments may use permissioned or NPoS depending on the target profile.

## Sign the Manifest

After editing and validating the JSON, sign it into a deployable `.nrt` block:

```bash
kagami genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` derives the genesis key pair from the private key in an owner-held, single-link regular file to produce the deployable signed block. Pass `--expected-public-key` to require that it matches the published genesis public key. The file must contain one canonical private-key multihash followed by a newline; Kagami rejects symbolic links and modes other than `0600`. Raw private keys are not accepted on the command line. The result is the file that peers should reference from their config.

`genesis.expected_hash` contains the network ID: the checked hash of the signed genesis block. Send it to node operators and client users through a channel they trust. It lets each of them confirm that a genesis block belongs to the intended network.

## Configure `iroha3d`

Point the daemon at the signed genesis block:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

The expected hash is required, even when the node has the signed file. Set either `expected_hash_file` or `expected_hash`. Clients use the same file as their `network_id_file`.

## Related Tools

| Command                            | Purpose                                                                     |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate`          | Check a manifest and report invalid identifiers                             |
| `kagami genesis validate-prepared` | Check that a manifest, signed block, signer, and network ID belong together |
| `kagami genesis normalize`         | Expand a manifest and show the final ordered transactions                   |
| `kagami genesis embed-pop`         | Add proofs of possession to a manifest                                      |
| `kagami genesis materialize`       | Complete a source template with the asset that NPoS validators stake        |
| `kagami verify`                    | Check a manifest against a named profile                                    |
| `kagami localnet generate`         | Generate a complete local bundle with a signed genesis                      |
| `cargo xtask kagami-profiles`      | Generate the bundles of the named profiles                                  |

For the generator implementation and command details, see the [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md).
