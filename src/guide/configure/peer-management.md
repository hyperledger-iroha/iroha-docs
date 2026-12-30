# Peer Management

A peer is a running `iroha3d` node, identified by its public key. Some peers are
validators: they propose blocks and vote. The others are observers: they follow
the chain and serve queries. This page explains how to choose the validators of
a new network, add observers, and register or remove peers.

## Who Can Vote

| Consensus mode | First validators          | How the validators change                                                          |
| -------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| `permissioned` | Listed in signed genesis  | They do not change. To use other validators, create a new network                  |
| `npos`         | Listed in signed genesis  | An election at the end of each epoch chooses from the registered, staked candidates |

In both modes the validator group has exactly `3f + 1` members, from 4 to 31, and
stays available while at most `f` of them are faulty. Every validator has one
vote.

Registering a peer on-chain never gives it a vote by itself.

## Create the First Validators

Each operator creates keys on their own machine. Private keys never leave it.

<FlowScene name="networkCreation">

1. Each validator host creates its own keys.
2. The hosts send only public values to the network creator.
3. The creator checks every proof of possession and signs genesis.
4. The same signed files go to every host.
5. Each host checks its configuration and starts. The validators connect and
   commit blocks.

</FlowScene>

1. On each validator host, create the node directory. Use the address that the
   other validators can reach:

   ```bash
   kagami node init --dir ./node --public-address 203.0.113.7:1337
   ```

2. Each operator sends the printed `validator:` line to the person who creates
   the network. The line holds only public values: the public key, the address,
   and a proof of possession, which proves that the operator holds the private
   key.

3. The network creator runs one command with every line:

   ```bash
   kagami network create --out-dir ./network \
     --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
     --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
   ```

   Kagami verifies each proof, checks the size of the group, and signs genesis
   with a new key.

4. Copy `network.toml`, `genesis.signed.nrt`, `genesis.expected_hash`, and
   `nexus-amx-context.v1.bin` from `./network` into every node directory. Keep
   `./network/secrets/` private.

5. On each host, check the configuration and start the node:

   ```bash
   iroha3d --config node/config.toml --check-config
   iroha3d --config node/config.toml --sumeragi-assert-fresh-key
   ```

::: warning

Use `--sumeragi-assert-fresh-key` only for the first start of a new network. It
states that the validator key has never signed anything. Never use it after a
validator loses its data: the validator could sign two conflicting votes.

:::

For validators that use post-quantum ML-DSA-65 keys, pass
`--validator-algorithm ml-dsa` to `kagami node init` on every host. All
validators must use the same algorithm.

## Add an Observer

An observer needs no registration and no vote:

1. Run `kagami node init` on the new host.
2. Copy the same four network files into its node directory.
3. Set the role in its `config.toml`:

   ```toml
   [sumeragi]
   role = "observer"
   ```

4. Start it with `iroha3d --config node/config.toml`.

Do not add the observer's proof of possession to `trusted_peers_pop`. That list
names validators only. A trusted peer without a proof is treated as an observer.

To limit which peers can connect to a node, set `network.allowlist_only = true`
and list their public keys in `network.allow_keys`. `network.deny_keys` blocks
individual peers.

## Registering peers

An NPoS network accepts new validator candidates. The candidate's key must first
be registered on-chain, and its operator must then register and stake as a
validator. The next election can select it.

### 1. Grant the user permissions

The account that registers the peer must have the appropriate `Permission`.

::: info

The default executor uses the `CanManagePeers` permission token for
registering and unregistering peers. It accepts grants of this permission only
in genesis, so decide which account manages peers before you create the network.

:::

We discuss permissions and roles with more detail in a
[separate chapter](/blockchain/permissions.md).

### 2. Set up a peer

Prepare the new node as described in [Add an Observer](#add-an-observer), but
leave `role` at its default, `validator`. The node follows the chain without
voting until an election selects it.

### 3. Submit the instruction

Register the public key together with its proof of possession:

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer register --key "$PEER_PUBLIC_KEY" --pop "$PEER_POP_HEX"
```

`kagami node init` prints both values as `public_key` and `pop_hex`. The key must
use BLS-normal or ML-DSA-65.

::: tip

Submitting a peer registration instruction **does not** (and cannot)
instantiate a _new peer process_.

:::

List the registered peers with:

```bash
iroha --config client.toml ledger peer list all
```

## Unregistering peers

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_PUBLIC_KEY"
```

The network rejects this instruction while the peer is a current validator, or
while it is bound to a staked validator account. An NPoS validator must exit
first and wait for its deactivation height.

Unregistering a peer disables its consensus key. It does not stop the process.
To cut the connection as well, add the key to `network.deny_keys` on the other
nodes and restart them.

If a validator misbehaves in a permissioned network, you cannot vote it out. The
network keeps working while at most `f` validators are faulty. Create a new
network without that validator if you need to replace it.
