# Anonymous Transactions

Iroha can keep payment details off the public ledger with private pools. A
pool holds encrypted notes instead of account balances, and each transfer
carries a zero-knowledge proof that the hidden notes balance. Use this page
to see which pools exist, what each one hides, and what stays public.

::: warning Not qualified for production
A pool exists on a network only after its governance creates one. The
protocols below are implemented in the node, but availability in a build is
not a security audit or a statement that a deployment is ready. Do not use
them for real value on that basis.
:::

## Private pools

A wallet proves a transfer locally and submits it with
`SubmitPrivacyProofV1`. The node picks the compiled verifier for the named
protocol, applies any limits that governance has committed, checks the proof,
and then updates the pool: it records the nullifiers of the spent notes and
appends the new note commitments. A nullifier is a one-time tag that stops a
note from being spent twice without showing which note it was.

| Protocol identifier            | How value enters and leaves                                | Designed to hide                               |
| ------------------------------ | ---------------------------------------------------------- | ---------------------------------------------- |
| `orchard-halo2-actions-v1`     | Public deposit and withdrawal through the pool's reserve   | Amount, sender, and receiver inside the pool   |
| `iroha-ivm-private-note-stark-v1` | Public deposit and withdrawal through the pool's reserve | Amount, sender, and receiver inside the pool  |
| `monero-fcmp-plus-plus-v1`     | None. Governance sets the notes at creation                | Sender                                         |
| `pq-masp-stark-v1`             | None. Governance sets the notes at creation                | Amount, sender, and receiver                   |
| `anonymous-pgc-k-out-of-n-v1`  | None. Governance sets encrypted accounts at creation       | Sender and receiver within a published account set |

`ironwood-halo2-actions-v1` is a further pool of the Orchard kind. It uses
its own instruction, `SubmitPrivacyIronwoodProofV1`, and is inactive until a
governed runtime upgrade that every validator supports turns it on.

A pool with a reserve moves value in three ways:

1. **Deposit**: the submitting account pays an amount of a normal asset into
   the reserve and receives private notes. The amount is public.
2. **Private transfer**: notes are spent and created inside the pool. No
   amount is published.
3. **Withdrawal**: notes are spent and the reserve pays the submitting
   account. The amount is public.

The reserve starts empty, so a pool can never pay out more than was
deposited.

Creating a pool needs the `CanEnactGovernance` permission. The instructions
are `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyIronwoodPoolV1`,
`BootstrapPrivacyPgcAccountsV1`, and, for the other three protocols,
`BootstrapPrivacyProofManagedPoolV1`.

`SubmitPrivacyProofV1` also carries proofs that change no balance: range
proofs, polynomial commitments, and anonymous credential presentations.

### What stays public

These facts are on the ledger for every private-pool transaction:

- the account that signs and submits the transaction, and its network fee
- the protocol, the pool, and the asset definition
- the time of the transaction and the pool root it was proved against
- the number of inputs and outputs, and, where the protocol uses them, the
  nullifiers, the new note commitments, and the encrypted notes
- the amount and direction of a deposit or withdrawal, and the reserve
  balance

Some protocols publish more:

- The private-note, FCMP++, and PQ-MASP pools publish a recipient key with
  each encrypted note. A receiver who reuses a key links those payments.
- PQ-MASP publishes a digest of the authorization key. Reusing that key
  links the spends made with it.
- PGC publishes the whole set of candidate accounts and the number of
  recipients. The sender and receivers are hidden only among those accounts.

Everyone who can read the ledger sees these facts, including validators and
auditors. Submitting several transactions from one account links them, and
so do matching deposit and withdrawal amounts. The protocols do not hide
network traffic: a node that accepts a request can still observe where it
came from.

### Check what a node supports

`GET /v1/privacy/capabilities` returns the exact protocols in the running
build and marks each one available or unavailable, with a reason. The request
must be signed by an account. `Available` describes the compiled verifier. It
does not show that a pool exists or that the protocol has been audited.

SDK methods:

| SDK        | Method                                    |
| ---------- | ----------------------------------------- |
| Rust       | `get_privacy_capabilities`                |
| Python     | `ToriiClient.privacy_capabilities_v1`     |
| JavaScript | `getPrivacyExact12CapabilityManifestV1`   |
| Swift      | `getPrivacyExact12CapabilityManifestV1`   |
| Kotlin     | `HttpClientTransport.getPrivacyCapabilities` |

For private settlement between dataspaces, see
[atomic private settlement](/get-started/atomic-private-settlement).

## Wallet Proofs

The SDKs also contain a separate local prover for confidential notes. The
data model has no `Shield`, `ZkTransfer` or `Unshield` instruction, so these
proofs do not authorize ledger changes. Asset definitions can carry a
confidential policy mode (`TransparentOnly`, `Convertible`, or
`ShieldedOnly`), but no instruction creates or spends notes under it.

Create `iroha_core_zk::confidential::ConfidentialProver` with a typed `NetworkId`, an `AssetDefinitionId` and an owned `Zeroizing<[u8; 32]>` spend key. Move one or two real note openings into `prove_transfer` or `prove_unshield`.

Use `ConfidentialTree::Paths` with an authenticated root and exactly one membership path per actual input. No dummy note or path is needed. The path directions must match the input leaf index.

For `prove_unshield`, `None` selects full redemption; `Some(change)` supplies the exact private remainder. The prover selects canonical circuits and keys and verifies the proof locally. The spend key and owned openings are cleared on drop. Handle failures through `ConfidentialProverError`.

For JavaScript, see the [SDK wallet example](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/README.md#native-privacy-bridge) using `ConfidentialProver`, `proveTransfer()` and `proveRedemption()` to create local proofs.

For Python, see the [wallet example](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/python/iroha_python/examples/confidential_redemption.py): `ConfidentialProver` provides `prove_transfer` and `prove_unshield` for local proofs without submitting a transaction.

Securely save the private change opening before proving. After authenticating its new leaf index, reconstruct the saved opening and use one of these helpers: `ConfidentialUnshieldOutputV3::into_input` (Rust), `ConfidentialChange.to_input` (Python), `ConfidentialChange.asInput` (Swift), `ConfidentialChangeNote.toInput` (Kotlin), `ConfidentialChangeNote.ToInput` ([C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md#local-confidential-wallet-proofs)), `confidentialChangeToInput` (JavaScript). They use the wallet's default diversifier, which can differ from the consumed input's diversifier.

## Local Example

Run the example from the implementation repository. It uses operating-system randomness and creates a local proof without submitting a transaction:

```bash
cargo run -p iroha_core_zk --example confidential_redemption
```

## Privacy Limits

This section applies to the local wallet proofs. Input commitments are public and link a spend to its consumed notes. Proofs hide note amounts, nonces, spend keys and Merkle paths; public redemption amounts remain visible. They do not provide transaction unlinkability, account anonymity or network anonymity.

An application must use an implemented protocol-owned ledger operation with its own authorization and state checks. A locally verified proof alone does not approve a spend or create a ledger entry.
