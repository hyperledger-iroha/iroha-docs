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

You can add an observer to a running network at any time. It needs no on-chain
registration. The four files that it needs contain only public values.

In a `permissioned` network, the validators must also trust the observer: add it to their
`trusted_peers` list, and restart one validator. An `npos` network accepts every observer.

In these examples, `./network` is the output directory of `kagami network create`, and
`203.0.113.9` is the address of the new host. Record the state of the network first, so
that you can compare it afterwards:

```bash
curl -fsS -H 'Accept: application/json' http://203.0.113.7:8080/status |
  jq '{blocks, peers}'
```

`peers` counts the nodes that are connected to this validator, without the validator
itself. In a network of four validators, it is `3`.

### On Bare Metal

1. Create the node directory on the new host, and copy the network files into it:

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337
   cp ./network/network.toml ./network/genesis.signed.nrt \
     ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
     ./observer/
   ```

2. Set the role:

   ```bash
   printf '\n[sumeragi]\nrole = "observer"\n' >> ./observer/config.toml
   ```

3. In a `permissioned` network, [let the validators accept it](#let-the-validators-accept-it).

4. Check the configuration, and start the node:

   ```bash
   iroha3d --config ./observer/config.toml --check-config
   iroha3d --config ./observer/config.toml
   ```

### With a Docker Image

1. Create the directory as in the steps above, but let Torii listen on all interfaces of
   the container:

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337 \
     --api-address 0.0.0.0:8080
   ```

   Then copy the network files, set the role, and let the validators accept the observer in
   the same way.

2. Start one container. The image must have the same Iroha version as the network:

   ```bash
   export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

   docker run --detach --name iroha-observer \
     --restart unless-stopped \
     --user "$(id -u):$(id -g)" \
     --volume "$PWD/observer:/var/lib/iroha/node" \
     --publish 1337:1337 --publish 127.0.0.1:8080:8080 \
     --entrypoint iroha3d \
     "$IMAGE" --config /var/lib/iroha/node/config.toml
   ```

   `--user` runs the node as the owner of the directory. `iroha3d` refuses private keys
   that belong to another user. The observer keeps its chain in the mounted directory,
   so you can replace the container without losing it.

3. Read the log:

   ```bash
   docker logs --follow iroha-observer
   ```

### Let the Validators Accept It

You need this step only in a `permissioned` network. `kagami node init` printed a
`validator:` line for the observer. The part before `=` is its public key and its address.
Add this part to the list in `network.toml` on every validator:

```toml
trusted_peers = [
  # Keep the lines of the validators, and add the observer:
  "ea0130…@203.0.113.9:1337",
]
```

Then restart one validator, and wait until it has the same height as the others. It passes
its trust in the observer on to the other validators, so they accept the observer without a
restart. They keep this only in memory, so change the file on all of them. They read it at
their next restart.

Do not add the observer's proof of possession to `trusted_peers_pop`. That list
names validators only. A trusted peer without a proof is treated as an observer.

If the validators do not trust the observer, their logs show
`Dropping untrusted observer in permissioned network`, and `/readyz` of the observer answers
`503`.

### Check That It Has Caught Up

The observer downloads and executes the chain from genesis. Compare its height with a
validator:

```bash
curl -fsS http://203.0.113.7:8080/status/blocks; echo
curl -fsS http://127.0.0.1:8080/status/blocks; echo
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

It has caught up when both heights are equal and `/readyz` answers `Ready`. Do not send
application traffic to it before that. On an idle network, submit one transaction and
check that both heights rise.

Then compare the network with the state before:

| | Before | With the observer | After you remove it |
| --- | --- | --- | --- |
| Validators | 4 | 4 | 4 |
| Observers | 0 | 1 | 0 |
| `peers` on a validator | 3 | 4 | 3 |
| Votes needed for a block | 3 | 3 | 3 |

An observer does not make the network more or less fault tolerant. In its own `/status`, an
observer that is not registered on-chain always shows `0` for `peers`.

To limit which peers can connect to a node, set `network.allowlist_only = true`
and list their public keys in `network.allow_keys`. `network.deny_keys` blocks
individual peers.

### Remove the Observer

Stop sending traffic to it, and then stop the process or the container:

```bash
docker stop iroha-observer
docker rm iroha-observer
```

Nothing changes on-chain, because the observer was never registered. Keep its directory
if you want to start it again later. Otherwise, delete the directory, because it contains
private keys. Also remove the observer's line from `trusted_peers` on the validators.

## How Many Nodes You Can Add or Remove

| Nodes | Add | Remove or stop |
| --- | --- | --- |
| Observers | Any number. Each one downloads the whole chain, so add them one after another | Any number, at any time |
| Validators in a `permissioned` network | None. Genesis fixes the group | Stop at most `f` at the same time. If more are down, the network stops until they return |
| Candidates in an `npos` network | Any number. Only an election gives them a vote | Not while the candidate is a validator. It must [exit](/blockchain/staking.md) first |

With `n = 3f + 1` validators, a block needs `2f + 1` votes:

| Validators | Can be down (`f`) | Votes needed |
| --- | --- | --- |
| 4 | 1 | 3 |
| 7 | 2 | 5 |
| 10 | 3 | 7 |
| 31 | 10 | 21 |

For maintenance, restart one validator at a time. Wait until its height matches the others
before you stop the next one.

## What Deployment Tools Can and Cannot Do

Kagami, Docker Compose, and Kubernetes create files and start processes. They do not
decide who votes:

| Task | Deployment tool | On-chain |
| --- | --- | --- |
| Create keys, configuration and genesis for a new network | Yes | — |
| Start, stop or move a node | Yes | — |
| Add an observer | Yes | — |
| Register a candidate | — | `ledger peer register` |
| Give a candidate a vote | — | An `npos` election |
| Replace a validator in a `permissioned` network | Create a new network | — |

If you run a generator again with a larger number of peers, you get another network with
another genesis. It does not extend the running one.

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
voting until an election selects it. Wait until it
[has caught up](#check-that-it-has-caught-up) before you register it.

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
