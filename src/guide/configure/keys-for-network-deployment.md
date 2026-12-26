# Keys for Network Deployment

Every network needs distinct key material for clients, validators, peer
connections, and genesis signing. This page lists the keys, where each one
lives, and how to create them.

## Where Keys Are Used

| Key                   | Algorithm                               | Private key location                                      | Public key location                                                       |
| --------------------- | --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Validator identity    | BLS-normal or ML-DSA-65                 | `<data_dir>/secrets/validator.key`                        | `public_key` in the node file, and `trusted_peers` in `network.toml`      |
| Transport identity    | Ed25519                                 | `<data_dir>/secrets/transport.key`                        | Derived from the private key                                              |
| Streaming identity    | Ed25519                                 | `<data_dir>/secrets/streaming.key`                        | Derived from the private key                                              |
| Genesis signing key   | ML-DSA-65 or Ed25519                    | `secrets/genesis.private_key` of the created network      | `[genesis].public_key` in `network.toml`                                  |
| Client account key    | Any algorithm the network allows        | `private_key_file` or `private_key` in `client.toml`      | `[account].public_key`, and the account registered on-chain               |

A node file contains no private keys. `iroha3d` accepts a key file only if it is
a regular file with one link, readable only by its owner. It creates a missing
transport or streaming key on first start. It never creates or replaces
`validator.key`.

Each validator also has a proof of possession in `trusted_peers_pop`. It proves
that the operator holds the validator's private key. Both consensus modes need
one for every validator:

```toml
trusted_peers = ["ea0130...@203.0.113.7:1337"]
trusted_peers_pop = [
  { public_key = "ea0130...", pop_hex = "..." },
]
```

A trusted peer without a proof is an observer. If the list is empty, there are
no validators.

## Local Networks

For local or test deployments, let Kagami generate all of these files together:

```bash
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
```

## Networks on Separate Machines

Create each validator's keys on the machine that will use them. On every host:

```bash
kagami node init --dir ./node --public-address 203.0.113.7:1337
```

This writes the three node keys to `./node/secrets/` and a starter
`./node/config.toml`. It refuses to replace existing keys. The last lines of the
output include a `validator:` line with only public values. Send that line to the
person who creates the network, who then runs:

```bash
kagami network create --out-dir ./network \
  --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
  --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
```

This command creates the genesis signing key and an operator account key in
`./network/secrets/`. Never distribute that directory. The files that every
node needs contain no private keys. See
[Peer Management](/guide/configure/peer-management.md#create-the-first-validators)
for the complete procedure, including the first start.

To prepare an observer for the existing Sora Nexus network, use the guided flow:

```bash
cargo run --bin kagami -- wizard
```

## Generate Individual Key Pairs

Use `kagami keys` for standalone key material:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --out-dir ./client-key
```

Without `--algorithm`, the command creates an ML-DSA-65 key.

For validator material, include a proof of possession. `--pop` works with
`bls_normal` and `ml-dsa`:

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

Use `--seed-hex` only with an exact 32-byte hexadecimal secret for reproducible
development fixtures. For production deployment, omit it so Kagami uses
operating-system randomness, then move the unencrypted private-key export into
the approved custody boundary. The command never prints private keys.

## Peer Consistency

All validators must agree on the same signed genesis, trusted peer public keys,
and validator proofs of possession. Giving every node the same `network.toml`
ensures this. A single missing or mismatched peer key can prevent the network
from starting or reaching consensus.

A network needs at least four validators, and the number must be `3f + 1`: 4, 7,
10, and so on up to 31. Each peer must have its own private key, but every peer
configuration needs the same trusted peer set.

## Client Accounts

The client account in `client.toml` must already exist on-chain. It can be
registered by the genesis manifest or by a later transaction. Avoid using the
genesis signing identity as a long-lived application account; genesis privileges
only apply during the genesis round, and production clients should use their own
accounts and roles.
