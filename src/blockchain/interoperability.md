# Interoperability

Iroha can prove its blocks to other systems, and it can move value to and from
other blockchains. There are two layers:

- **Finality proofs** let any program check that an Iroha block is final,
  without trusting the node that served it. Use them for bridges, light
  clients, exchanges, and auditors.
- **SCCP**, the SORA Cross-Chain Protocol, uses that proof to move assets
  between the SORA Taira network and Ethereum, BNB Smart Chain, and TON. No
  bridge operator holds the money or signs transfers.

::: warning
SCCP is implemented but not qualified for production, and it carries no value
by default. A network starts with no routes. Parliament must register a route
before anyone can transfer, and this release does not contain the approved
ballot that Parliament needs for that. See
[What governance must activate](#what-governance-must-activate).
:::

## Verify Iroha finality

A block is final when more than two thirds of the validators sign it. Iroha
combines those signatures into one commit certificate. A light client is a
program that checks certificates instead of running a node.

### Get a proof

| Route                                                | Returns                                                      |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `GET /v1/bridge/finality/{height}`                   | The finality proof of one block                              |
| `GET /v1/bridge/finality/interval/{from}/{to}`       | The proofs of up to 64 consecutive blocks                    |
| `GET /v1/bridge/finality/bundle/{height}`            | A proof together with the network ID                         |
| `GET /v1/bridge/finality/attestation/{height}`       | A statement about the newest block, signed by this node      |
| `GET /v1/bridge/finality/attestation/latest`         | The same, for whichever block is the newest                  |

A `SumeragiFinalityProof` has three parts: the block header, the full signed
block with its commit certificate and results, and the validator committee for
that height with each validator's proof of key possession. Responses are Norito
by default, or JSON if you ask for it with the `Accept` header.

An attestation needs a fresh 32-byte challenge, as lowercase hexadecimal in
the `X-Iroha-Finality-Challenge` header. It tells you what one node sees. It
does not replace a finality proof.

::: warning
These proofs contain complete blocks. On a public network, anyone can read
them without an account, including entries that belong to restricted
dataspaces. Set `torii.require_api_token` on nodes where that is not
acceptable. An independent private root always requires its token.
:::

### Check the proof

A proof names its own committee, so a proof on its own is not enough. Start
from something you trust and walk forward:

1. Get the signed genesis block from a source that you trust, not from the
   node you are checking. Give it to `SumeragiFinalityVerifier::new` together
   with the chain ID and the genesis validators.
2. Verify the proof of block 1, then block 2, and so on. The verifier accepts
   only the next height. For each block it checks the link to the parent, the
   committee that the parent scheduled, and the combined signature.
3. Use `verify_committed_transaction` to confirm that a transaction and its
   successful result are inside a verified block.

The Rust client fetches and checks the next proof in one call. Here `client` is an
`iroha::blocking::Client`, and `verifier` is the `SumeragiFinalityVerifier` from
step 1:

```rust
let proof = client
    .client()
    .get_next_sumeragi_finality_proof(height, &mut verifier)?;
```

`get_sumeragi_finality_proof` only checks the proof's structure. It does not
authenticate the committee.

To avoid starting from genesis each time, save a checkpoint with
`export_checkpoint` and load it with `from_trusted_checkpoint`. A checkpoint
is a new starting point of trust. Load only one that you made or obtained
independently, never one from the node you are checking.

## Move assets with SCCP

SCCP connects Taira to these networks:

| Network name       | Chain                   | Asset | Token on that chain         |
| ------------------ | ----------------------- | ----- | --------------------------- |
| `ethereum-mainnet` | Ethereum, chain ID 1    | XOR   | ERC-20, bridge built in     |
| `bsc-mainnet`      | BNB Smart Chain, ID 56  | XOR   | BEP-20, bridge built in     |
| `ton-mainnet`      | TON                     | XOR   | Jetton, bridge built in     |
| `ton-testnet`      | TON testnet             | XOR   | Jetton, bridge built in     |
| `ton-testnet-kusd` | TON testnet             | KUSD  | Jetton, bridge built in     |

No other network or asset is supported.

SCCP locks and mints. The ledger locks the original asset in an escrow account
that only the protocol can debit, and the contract on the other chain mints the
same amount of a wrapped token. In the other direction, the contract burns the
token and the ledger releases the original. Each contract has a fixed supply
cap and no owner or admin key.

### Send from Taira to another chain

<FlowScene name="bridge">

1. The sender signs `RecordSccpMessage`, and the ledger locks the amount.
2. The block commits. Its certificate covers the root of all cross-chain
   messages.
3. Anyone can fetch the proof from Torii.
4. They submit the proof to the contract on the other chain. The contract checks
   the validators' signature, the message path, the nonce, and the deadline.
5. The contract mints the same amount to the recipient.

</FlowScene>

1. The sender signs `RecordSccpMessage` with the network, the route revision,
   the amount, and the recipient address. The ledger locks the amount and
   records a message with a unique nonce and a deadline.
2. The block commits. Its certificate covers a small header that includes the
   root of all cross-chain messages, so the proof exists at once.
3. Anyone reads the proof from
   `GET /v1/sccp/messages/{message_id}/proof` and submits it to the contract.
4. The contract verifies the validators' combined signature, the path from
   the message to the signed root, and that the nonce is unused. Then it mints
   to the recipient.

The recipient and amount are part of the signed message, so whoever submits
the proof cannot change them.

If nobody submits the proof before the deadline, 7 days by default, the
contract can no longer mint it. Anyone can then void the nonce on the other
chain and prove the void on Taira with `SubmitSccpOutboundVoidV1`. The ledger
refunds the sender.

A minted transfer cannot be undone. Check the recipient address carefully.

### Bring assets back to Taira

1. The holder calls `transferToTaira` on the Ethereum or BNB Smart Chain
   contract, or burns the Jetton on TON, and names the Taira recipient.
2. The other chain finalizes the burn.
3. Anyone collects the evidence and submits `SubmitSccpInboundMessageV1` on
   Taira.
4. Every Taira validator checks the evidence against a light client of the
   other chain that the ledger itself stores. If it is valid, the ledger
   releases the asset to the recipient.

If a route is paused, a proven claim waits as `Pending`. Anyone can retry it
later with `SettleSccpV1`, without a new proof. Submit burn evidence promptly:
each light client accepts evidence only for a limited time.

A recipient with no XOR for fees can claim alone. A valid self-claim pays no
transaction fee. The ledger deducts a small fee, 0.01 of the asset by default,
from the amount it releases.

### How Taira checks the other chains

The ledger stores one light client for each source chain:

| Chain           | What the light client checks                                                         |
| --------------- | ------------------------------------------------------------------------------------ |
| Ethereum        | Signatures of at least two thirds of the sync committee over a finalized block       |
| BNB Smart Chain | Fast-finality votes of at least two thirds of the validator set                      |
| TON             | Signatures of more than two thirds of the validator weight over a masterchain block  |

From the final block, a Merkle path leads to the burn event itself. Light
clients go stale if nobody updates them. Anyone can advance one with
`AdvanceSccpLightClientV1`, which carries its own proof.

### What relayers do

A relayer is anyone who carries a proof from one chain to the other: the
sender, the recipient, or a service. Relayers need no permission, no stake,
and no special key. They pay the fee on the chain where they submit. A relayer
can be slow or absent, but it cannot forge, redirect, or replay a transfer.

Validator nodes also run a keeper by default. It updates the light clients,
keeps idle networks producing the blocks that SCCP needs, and watches the
contracts for certificates that Taira never made. It uses public endpoints of
the other chains and a key that needs no funds. It does not deliver your
transfers. Configure it under `[sccp.keeper]` and
`[sccp.light_client_keeper]`.

### What you trust

- **From Taira:** the contract trusts Taira's validators. A departed validator
  still has its old key, so its stake stays locked and can be slashed while any
  contract might accept that key. Anyone can report a forged certificate with
  `SubmitSccpForgeryEvidenceV1`. Each contract trusts a committee for 14 days
  by default. If nobody brings it a newer committee in time, it stops minting,
  and waiting transfers can be voided and refunded.
- **To Taira:** the ledger trusts the finality of the source chain, Taira's
  own validators, and the starting point of the light client that Parliament
  approved.
- **Governance:** Parliament controls routes and light clients.

If a forged certificate is ever used on a contract, Parliament can quarantine
that route. Claims are then paid from what remains, which can be less than
their full value.

### What governance must activate

SCCP exists on a network only if its genesis contains `InitializeSccpV1`. That
sets the parameters and creates the escrow accounts, but no routes. The
[SORA Parliament](/blockchain/governance.md) then has to enact each of these
steps through an SCCP route proposal:

| Step                             | Action                       |
| -------------------------------- | ---------------------------- |
| Install the source chain's light client | `InitializeLightClient` |
| Register the deployed contract   | `RegisterRoute`              |
| Open the route for transfers     | `ActivateRevision`           |

A new route starts as `Staged` and cannot carry value until it is activated.
Parliament can also pause a route, replace it, stop new outbound transfers,
retire it, or freeze a light client. A smaller citizen panel can pause a
network quickly. It can do nothing else, and its pause ends by itself, after 10
days by default.

`RegisterRoute` has two more conditions: a qualified post-quantum ballot for
Parliament, and qualified accounting for quarantined routes. This release
contains no approval for either, so the ledger refuses to register a route on
a production network. The only exception is a test network whose genesis names
an operator in `sccp_test_network_operator`. That one account then takes the
place of Parliament, so such a network does not have the protection described
on this page. Activating a route there also needs the SCCP risk accounting to
be selected in genesis.

Check the state of a network before you build on it:

```bash
iroha --config client.toml sccp info
iroha --config client.toml sccp routes
iroha --config client.toml sccp governance readiness
iroha --config client.toml sccp light-client status
```

### Transfer with the CLI

`iroha sccp` covers the whole flow: `send`, `finalize`, `burn`, `claim`,
`void`, `refund`, and `status`. It checks the network against a signed genesis
and a certified copy of the ledger state that you supply, not against what a
node says. Save that copy with `iroha sccp export-cut`. Each transfer has a
flow ID. Reuse it after a crash to continue the same transfer.

The read routes are under `/v1/sccp/*` and need no account. See
[Torii endpoints](/reference/torii-endpoints.md#nexus-bridges-and-storage).

## Generic bridge instructions

The data model also defines `SubmitBridgeProof` and `RecordBridgeReceipt` for
other bridge designs. The ledger has no verifier for their proof formats and
rejects every submission. Do not build on them. To connect another chain, use
finality proofs for the Iroha side of your bridge.

## Related pages

- [Consensus](/blockchain/consensus.md)
- [Governance](/blockchain/governance.md)
- [Payments](/blockchain/payments.md)
- [Bridge finality specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/bridge_finality.md)
- [SCCP specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/sccp.md)
- [EVM contract](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/contracts/evm/sccp/SccpTairaXor.sol)
