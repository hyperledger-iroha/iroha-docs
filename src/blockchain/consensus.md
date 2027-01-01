# Consensus

Transactions enter a queue before Sumeragi proposes them in a block. Validators independently validate and execute the proposal, then sign only the state transition they can reproduce. A block commits after the required validator quorum agrees on that result and the matching payload is available.

All Iroha 3 networks use signed RS16 data-availability manifests and chunks, plus certified-body recovery. Data availability is a consensus requirement, not an optional deployment feature.

This page explains how validators agree on a block, what they do when a leader or a payload is missing, and how to watch it happen on a running network.

## Sumeragi

Sumeragi is Iroha's Byzantine-fault-tolerant consensus engine. It takes transactions from the queue, has validator peers agree on the same ordered block, and finalizes that block only after enough validators have reproduced the same result and signed the commit certificate.

### Proposal and commit path

Sumeragi runs the ledger forward one block height at a time. At each height, one validator acts as proposer for the current view. The proposer drains eligible transactions from the queue, builds a candidate block, and announces the proposal to the active validator set.

Proposals follow work. A leader never proposes an empty block, so an idle network stays at the same height until there is a transaction to include.

Every round, which is one view of one height, puts the committee in an order that all validators compute for themselves:

| Role       | Who                                            | Job                                                     |
| ---------- | ---------------------------------------------- | ------------------------------------------------------- |
| Leader     | The first validator in the order               | Builds the block and sends it to every other member     |
| Set A      | The first `2f + 1` validators, leader included | Votes in the normal case                                |
| Proxy tail | The last validator of set A                    | Collects the votes and broadcasts each certificate      |
| Set B      | The remaining `f` validators                   | Checks and stores the block, and votes if set A is slow |

The leader position moves to the next validator at each height, and again after each failed view. A validator whose turns were skipped in recent committed blocks is placed behind the others for a while, 128 blocks by default.

<CommitteeBloom controls />

Take a validator offline to see how the others react. The committee keeps working while at least `2f + 1` validators are online.

The same Sumeragi pipeline is used in both permissioned and Nominated Proof-of-Stake (NPoS) deployments:

1. The leader signs a proposal and sends it to every other member, together with the signed payload chunks.
2. Each member rebuilds the payload, checks it, stores it durably, and executes the transactions against the same world state.
3. Set A members send a Prepare vote to the proxy tail. The vote names the block hash and the execution result.
4. The proxy tail combines `2f + 1` matching votes into a Prepare certificate and broadcasts it.
5. Set A members that hold the Prepare certificate send a Commit vote to the proxy tail.
6. The proxy tail combines `2f + 1` matching votes into a Commit certificate and broadcasts it. The block is final.
7. Every member writes the block to its block store, updates its world state, and starts the next height.

If the certificates do not arrive in time, more validators step in before the view is abandoned. First, set B also votes to the proxy tail. If that is not enough, every member broadcasts its votes to the whole committee, and any member can build the certificate.

Validators sign only data they can reproduce locally. Before voting, a validator checks that the proposal belongs to the expected chain, height, and view; that it comes from the leader of that view; that the payload matches its signed manifest; and that transaction signatures and limits are valid. The proposal does not state the expected result. Each validator computes the result and puts it in its own vote. Votes for different results never add up to one certificate, so a validator that computes something else cannot change the outcome.

Votes are small signed consensus messages. They refer to the network instance, the epoch, the height, the view, the block hash, the execution result, and the validator. Verified signatures form prepare and commit quorum certificates. A commit certificate is the durable proof that enough validators observed the same result for the same block.

All members of a committee sign with the same algorithm. Iroha supports two for consensus keys, and genesis sets the choice:

| Algorithm              | `kagami` name | Certificate                                                    |
| ---------------------- | ------------- | -------------------------------------------------------------- |
| BLS-normal (BLS12-381) | `bls_normal`  | Signatures are combined into one 96-byte value                 |
| ML-DSA-65              | `ml-dsa`      | Post-quantum; carries one 3,309-byte signature for each signer |

Both need a proof of possession, a signature that proves the operator holds the private key. A committee that mixes the two algorithms is rejected. An NPoS network that started with BLS-normal can move to ML-DSA-65 at an epoch boundary through the governed parameter `validator_voting_upgrade_v1`. The move is one-way.

### Quorum and observers

The first-release protocol admits only an exact `3f + 1` voting committee, from 4 through 31 validators. Valid sizes are therefore 4, 7, 10, and so on, up to 31. For `n = 3f + 1`, the Byzantine fault budget is `f` and the commit quorum is `2f + 1`. Every validator has one equal vote, whatever its stake. Genesis generation and startup validation reject any other committee geometry.

Observer peers can synchronize committed blocks, but they do not propose, vote, or count toward the commit quorum. Use observers when a deployment needs local query capacity, indexing, monitoring, or regional block replication without increasing the number of voting validators. Set `sumeragi.role = "observer"` in the node configuration. A validator keeps connections to at most 64 observers by default; change `sumeragi.max_observers` to raise the limit.

Add an observer with its own key and storage, the original signed genesis and trusted network peers. In a `permissioned` network, the validators must also list the observer in `trusted_peers`; see [Let the Validators Accept It](/guide/configure/peer-management.md#let-the-validators-accept-it). Choose one launch method. Four validators still require three votes. Check the applied height and block hash against a validator before serving reads.

```toml
[sumeragi]
role = "observer"
```

```bash
iroha3d --config "$OBSERVER_CONFIG" --check-config
iroha3d --config "$OBSERVER_CONFIG"
```

```bash
docker run -d --name iroha-observer --network "$PEER_NETWORK" \
  -v "$OBSERVER_CONFIG_DIR:/config:ro" -v "$OBSERVER_DATA_DIR:/node" \
  --entrypoint iroha3d "$IROHA_IMAGE" --config /config/observer.toml
docker logs --tail 50 iroha-observer
```

```bash
# Optional: an observer runs without registration. Register the key only if the
# peer should be able to become a validator candidate on an NPoS network.
iroha --config "$ADMIN_CONFIG" --fee-payer authority ledger peer register \
  --key "$PEER_KEY" --pop "$PEER_POP"
iroha --config "$ADMIN_CONFIG" ledger peer list all
```

Registration requires permission and does not confer a vote. Before removal, drain reads, check both current and pending committees, then stop the observer. Keep its storage for recovery. An active validator needs an authorized committee transition first.

```bash
# Only if you registered the key.
iroha --config "$ADMIN_CONFIG" --fee-payer authority ledger peer unregister --key "$PEER_KEY"
iroha --config "$ADMIN_CONFIG" ledger peer list all
```

### View changes and recovery

A view is Sumeragi's attempt to finalize one height with a particular proposer and timing plan. If proposal, payload, vote, or commit progress stalls, the pacemaker can move the height to a later view. A view change does not rewrite a committed block. It changes how validators try to finish the uncommitted height, carrying forward the highest known quorum or commit evidence so peers do not finalize conflicting blocks.

Validators drive the change with signed Timeout votes. Each one carries the highest Prepare certificate that the validator has seen. `2f + 1` of them form a Timeout certificate, which starts the next view with the next leader. If the Timeout certificate contains a Prepare certificate, the new leader must propose that same block again. Otherwise it can propose a new one.

The first view timeout is 2 seconds for four validators and 3 seconds for larger committees. It grows by half with each failed view, up to 30 seconds. Set `sumeragi.view_timeout_base_ms` and `sumeragi.view_timeout_max_ms` to change these values.

Payload recovery is separate from the finality decision. A peer might receive a quorum or commit certificate before it has the full block payload. In that case, the peer requests signed RS16 payload chunks or a certified body, verifies the recovered bytes against the advertised hashes, and only then applies the block to the world state and Kura.

Each validator also keeps a small safety record of what it has signed, so that a restart can never make it sign two conflicting votes. The record is stored next to the block store, in `<store directory>-sumeragi-records`.

::: warning Never restore safety records from a backup

Exclude the safety records from backups, and never copy them to another host. If you restore a disk image that contains them, start the node once with `iroha3d --sumeragi-storage-restored`.

:::

### Consensus modes

The selected mode controls how the validator set is formed and operated. It is declared in signed genesis through [`consensus_mode`](/reference/genesis.md) and frozen into each height context. Local `[sumeragi]` configuration selects the node role, signing custody, safety-record paths, and documented timeout and synchronization overrides. Block and transaction limits, consensus mode, and cadence come from signed genesis and committed state. Validators need the same signed genesis, topology, trusted peer data, and effective Sumeragi parameters.

| Mode         | Best fit                                                                               | Validator set                                                                                                | Operational focus                                                                                                              |
| ------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Permissioned | Private, consortium, and operator-managed networks                                     | The validators listed in signed genesis. They do not change                                                  | Keep all validators on the same signed genesis, trusted peers, peer keys, and Sumeragi parameters                              |
| NPoS         | Public or SORA Nexus-oriented networks where validation follows nomination and stake policy | Genesis lists the first validators. Later epochs elect them from registered candidates with enough self-bond | Keep stake snapshots, signed epoch and election inputs, validator PoPs, and immutable block cadence aligned across the network |

::: tip Permissioned mode

Use permissioned mode when the validator roster is an explicit operational choice. This is the usual starting point for self-hosted Iroha networks. The validators are part of signed genesis, so using other validators means creating a new network. Registering another peer never gives it a vote. Every validator must run with the same signed genesis and Sumeragi parameters. A validator with a different genesis is on a different network and its votes do not count.

:::

::: tip NPoS mode

Use NPoS mode when the deployment profile expects validator participation to be driven by nomination and stake state. Public SORA Nexus deployments use NPoS, and their generated profiles include the validator identities, Proofs-of-Possession, epoch settings, and Sumeragi NPoS parameters needed at startup. Epoch changes can replace the active validator set at defined heights, so operators need to monitor both consensus health and the stake or nomination state that feeds the next roster.

:::

### Epochs and elections

An epoch is a fixed number of blocks, 3,600 by default, during which the NPoS committee stays the same. At the last block of epoch `E`, the network elects the committee for epoch `E + 2`, which leaves one whole epoch for the elected validators to prepare. Stake decides who can be elected. It does not give a validator more votes.

The current validators certify every change of committee. If the elected validators are not all ready at the boundary, the change is cancelled and the current committee continues. The network does not stop.

A validator that signs two conflicting messages creates evidence against itself. Leaders include such evidence in blocks, up to eight reports in each, and `iroha ops sumeragi evidence list` shows them. In NPoS mode the ledger applies a stake penalty after a delay.

[Validators and Staking](/blockchain/staking.md) explains elections, rewards, penalties, and the on-chain settings. Rotating validators between epochs is not yet qualified for production networks.

## Multilane consensus

Data spaces define environments for data, authority, policy, and applications. Their lanes add dissemination and certification capacity. The catalogs are separate: `nexus.dataspace_catalog` defines data spaces, and `nexus.lane_catalog` defines lanes that each reference one data space. Several lanes may share the same data space.

Every network has lane `0`, which the global chain sequences itself. A chain can also run extra lanes when the governed on-chain parameter `sumeragi_lane_policy` defines them. Each extra lane is a separate Sumeragi instance with its own committee, heights, and certificates.

A lane certifies batches of transactions. It never changes the world state. The global chain names the next certified lane blocks in its own block, and every global validator then executes their transactions one after another in the same order. The global commit certificate is what makes a lane transaction final.

Lanes therefore add capacity to accept, spread, and certify transactions. They do not add execution capacity: the global chain still executes everything.

A data space with local finality has its own signed root: a separate execution boundary with its own State. The root is still attached to SORA Nexus, because its genesis names the global chain as its parent. Registering a data space catalog entry does not create that root. Cross-root atomicity uses the separate AMX protocol. Monetary and whole-network qualification for that path remains open in the pinned candidate.

[Lanes and Data Spaces](/blockchain/lanes-and-dataspaces.md) explains how transactions reach a lane, how the global chain merges lane blocks, when lanes open and close, and how data spaces with local finality scale execution.

See the pinned [lane implementation](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs), [lane contract](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi_lanes.md), [independent data space contract](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md), and [qualification status](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi_goals.md).

## Data availability and payload recovery

Before a validator votes, it must hold the block's payload. The leader splits the payload into rows and adds parity rows with RS16, a Reed-Solomon erasure code: any sufficiently large subset of the rows is enough to rebuild the payload.

The recommended layout uses 256 KiB rows in stripes of four data rows and two parity rows. Any four rows of a stripe rebuild it, so losing two costs nothing. A payload can be up to 16 MiB.

<ShardRecovery />

The leader signs the `PayloadManifest` and every `PayloadChunk`, and sends them to every other member: data rows first, then parity rows. A validator can Prepare-vote only after reconstructing the canonical body, validating the manifest and chunk hashes, storing the body durably, and completing deterministic validation. A member that still lacks rows asks other members for them.

A certificate proves that a quorum agreed. It does not carry the payload. A peer that learns finality before receiving the body, such as a peer that was offline, fetches the certificates and signed rows, checks them, and applies the blocks in height order.

## Monitor consensus

Ask one peer for its view of consensus. These commands read operator routes, so they need an operator key that the node accepts:

| Command                            | Shows                                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `iroha ops sumeragi status`        | Height, view, stage, leader, proxy tail, committed and applied heights, and why the node is not signing |
| `iroha ops sumeragi lanes`         | The on-chain record of each extra lane and the state of the lane's own instance                         |
| `iroha ops sumeragi diagnostics`   | Queue, pipeline, and NPoS details for troubleshooting; these values are not proof of finality           |
| `iroha ops sumeragi params`        | The on-chain Sumeragi parameters; the node must use the `developer` or `full` telemetry profile         |
| `iroha ops sumeragi evidence list` | Recorded reports of conflicting signatures                                                              |

```bash
iroha --config ./client.toml \
  --operator-private-key-file /absolute/path/operator.key \
  --output-format text ops sumeragi status
```

`halted` in the status means that the node stopped to protect safety, for example because its safety record is damaged or because it computed a result that differs from the certified one. A halted node needs an operator.

Prometheus reports the same state over time. Except for the queue, each series has a `lane` label: `global` for the global chain, or the lane number.

| Metric                                                    | Use it to see                                                         |
| --------------------------------------------------------- | --------------------------------------------------------------------- |
| `sumeragi_committed_height`, `sumeragi_applied_height`    | Progress, and how far applying lags behind finality                   |
| `sumeragi_round_view`, `sumeragi_view_changes_total`      | Leaders or links that are failing                                     |
| `sumeragi_round_stage`                                    | Rounds where set B or the whole committee had to help                 |
| `sumeragi_commit_latency_ms`, `sumeragi_apply_latency_ms` | Time to finality, and time to update the state                        |
| `sumeragi_fetch_requests_total`                           | Requests for missing blocks (`kind="sync"`) or bodies (`kind="body"`) |
| `sumeragi_tx_queue_depth`, `sumeragi_tx_queue_saturated`  | A queue that fills faster than blocks drain it                        |
| `sumeragi_halted`                                         | A node that stopped, with the `reason`                                |

See [Performance and metrics](/guide/advanced/metrics.md) for how to collect and read metrics.
