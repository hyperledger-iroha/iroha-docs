# FASTPQ

FASTPQ produces a compact proof that asset balances changed exactly as a public
statement says. Someone who has the statement can check the proof without
executing the transactions again. The proof uses only hash functions and field
arithmetic, so it needs no trusted setup.

FASTPQ is an addition to consensus, not a replacement. Transactions execute through ISI or IVM and reach finality through Sumeragi. A locally verified artifact does not establish source authority, finality or permission to spend.

::: warning Not qualified for production

The prover and verifier are implemented, but they have not passed an independent
cryptographic review. Do not rely on a FASTPQ proof to protect real value.

:::

There are two kinds of artifact:

| Artifact | Proves                                                                           | Who produces it                                     |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------- |
| Ordinary | The transfers, mints, burns, and asset retirements of one ledger entry, in order | A node, in the background, after the block is final |
| AXT      | The transfers of one atomic cross-transaction (AXT), tied to its exact context   | An application                                      |

## Developer API

Use `fastpq_prover::offline_compact` for canonical ordinary or AXT quantity artifacts. The node's ordinary lane uses this same masked producer and bounded verifier. Callers choose the statement and resource limits; the implementation chooses the fixed circuit, transcript, masks and proof geometry.

This example proves and checks an AXT artifact:

```rust
use fastpq_prover::offline_compact::{
    ExpectedAxtContext, ExpectedStatement, ProvingLimits, VerificationLimits,
    prove_quantity_axt_artifact, verify_quantity_axt_artifact,
};
use iroha_allocation::{AllocationBudget, AllocationReservation};
use iroha_data_model::fastpq::FastpqPublicTransferStatementV1;

fn prove_and_check(
    authenticated_statement: &FastpqPublicTransferStatementV1,
    context: ExpectedAxtContext<'_>,
    budget: &AllocationBudget,
    reservation: &mut AllocationReservation,
) -> Result<Vec<u8>, Box<dyn std::error::Error>> {
    let expected = ExpectedStatement::from_statement(authenticated_statement)?;
    let limits = VerificationLimits::default();
    let bytes = prove_quantity_axt_artifact(
        authenticated_statement, expected, context,
        ProvingLimits::default(), limits, budget, reservation,
    )?;
    verify_quantity_axt_artifact(&bytes, expected, context, limits)?;
    Ok(bytes)
}
```

The producer self-verifies before returning. A separate verifier derives `ExpectedStatement::from_statement` from its own authenticated statement, never from the artifact being checked. The AXT context also comes from the caller's own authenticated data. `budget` and `reservation` limit the memory that the prover can use for the balance tree.

For an ordinary artifact, use `prove_quantity_ordinary_artifact` and `verify_quantity_ordinary_artifact`. They take `ExpectedExecutionEffects` instead of `ExpectedStatement`: the source record of the ledger entry, which the caller has authenticated through finality, and the expected digests of its effects.

## Statement and authority

Verification binds the complete ordered statement, public inputs and artifact identity. The statement includes the dataspace, slot, touched-balance roots, permission context, transaction commitment and ordering commitment. The roots cover the touched balance tree, not the complete world state.

Ordinary artifacts cover transfers, mints, burns and the retirement of an asset whose supply is zero. AXT artifacts cover transfers only. Neither proves permission changes or metadata updates. An opaque metadata carrier is not a transfer proof. AXT consistency alone does not authorize a remote spend; the surrounding application must enforce authenticated source finality, exact intent, replay protection and durable spend handling.

## Privacy and verification

The producer masks private trace columns, quotient chunks and composition using fresh cryptographic entropy. The verifier checks authenticated openings, the complete bound relation and FRI without reconstructing the private witness. This construction still needs independent soundness, hiding and quantum random-oracle review. Public statement values remain public.

Each fixed child uses Goldilocks arithmetic, quartic extension challenges, six-lane commitments, `65,536` trace rows, `8,388,608` evaluation rows and `77` distinct queries. The committed trace has `301` private columns; `41` public columns are reconstructed. Applications do not choose these parameters.

## Resources and hardware

Proving is expensive synchronous work. Run it on a worker and handle `ProvingError::Busy` with a bounded queue or retry policy. The implementation admits one producer per process and builds bundle segments sequentially.

Default limits include `524,288` bytes per child, `2 GiB` of charged working payload per segment and `2^42` structural work units. Complete artifacts, decoding and source preparation have additional bounds. Use `quantity_artifact_resources` for witness-free planning; the actual producer independently checks its exact plan. A payload charge is not a measurement of process memory.

`ProvingLimits.digest_execution` defaults to CPU. Explicit device selection checks availability before private work and fails without silently falling back. The Metal path accelerates bulk leaves and lower Merkle parents; it does not move the entire proof to the GPU. Device kernels must preserve the CPU result. Hardware availability alone is not qualification.

## Qualification

The source repository records a complete child proof that was reproduced byte for byte on the CPU and with Metal, and that passed a separate verifier. Maximum application shapes, multi-child resource behavior, final network integration and independent cryptographic review remain separate qualification work.

See the implementation's [API and protocol
specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_deep_protocol_contract.md)
and [source-bound validation
record](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_production_readiness.md).
Local passing tests do not establish release readiness.
