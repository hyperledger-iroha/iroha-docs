# Governance and Runtime Upgrades

Governance is how an Iroha network changes its own rules: its parameters, its
deployed contracts, its validators, and the runtime definitions that execute
transactions. Every change is an ordinary signed transaction that the ledger
checks and records. This page explains who can make each kind of change and
how to submit, follow, and prepare for one.

Iroha has two models. Which one applies depends on the consensus mode in the
signed genesis block:

| Network | Who decides | Main tool |
| --- | --- | --- |
| Nominated Proof-of-Stake (NPoS), such as SORA Nexus | SORA Parliament: randomly drawn groups of citizens | Typed proposals and Parliament attempts |
| Permissioned, such as a self-hosted network | The accounts that genesis trusts | Permission tokens, roles, and multisig accounts |

Parliament needs the random beacon that only NPoS consensus produces. A
permissioned network rejects a Parliament attempt when someone tries to create
it. If you run your own permissioned network, start with
[Governing a permissioned network](#governing-a-permissioned-network).

::: warning Release status

The Parliament process on this page is implemented and can be exercised on a
test network. Its private ballots are not qualified for binding decisions on a
production mainnet, and in this release no supported Parliament ballot can
approve a contract deployment.

:::

## SORA Parliament

SORA Parliament decides by sortition: instead of electing representatives, the
ledger draws small groups of citizens at random for each decision. Several
bodies review a proposal in a fixed order. A jury then votes in private. If it
approves, the ledger applies the exact change that was proposed. Nobody signs a
separate enactment transaction.

### Citizens

A citizen is an account that has bonded the governance asset. Only citizens
can be drawn into a Parliament body, and most proposals need a bonded citizen
as their author.

- `RegisterCitizen { owner, amount }` bonds the owner's funds. The owner must
  sign, and the amount must reach `gov.citizenship_bond_amount`. A later call
  can increase the bond but cannot decrease it.
- `UnregisterCitizen` returns the bond and ends citizenship. The ledger
  refuses while an active attempt or ballot still needs that citizen.

A larger bond does not improve the odds of being drawn and does not add voting
weight. The registry holds at most 65,536 citizens.

### Proposals

Each proposal has one of these types. The type decides which bodies must review
it.

| Proposal | What it changes | Who can submit it |
| --- | --- | --- |
| Contract deployment | Deploys an exact contract artifact | Holder of `CanProposeContractDeployment` for that contract address |
| Contract lifecycle | Activates, deactivates, or transfers a governed contract | The contract owner, or a bonded citizen when Parliament owns the contract or holds delegated control |
| Contract emergency hold | Stops a contract for 1 to 3,600 blocks | Bonded citizen |
| Runtime upgrade | Schedules or cancels a [runtime change set](#live-runtime-upgrades) | Holder of `CanProposeRuntimeChangeSet` |
| SCCP route | Changes a cross-chain route | Bonded citizen, or holder of `CanProposeSccpRouteGovernance` |
| Validation-fee policy | Sets the network's payment fee schedule | Bonded citizen |
| Validation-fee payout | Sets how collected fees become validator rewards | Bonded citizen |
| SoraFS provider | Changes storage provider authority | Bonded citizen |
| Global data trigger | Grants permission for a network-wide data trigger | Bonded citizen |

An emergency hold also requires a retrospective: a follow-up contract
lifecycle action that closes the hold.

The ledger also defines a proposal type for Musubi package registry changes.
No instruction submits one in this release.

### Bodies

The JSON label is the name that the CLI and Torii use.

| Body | JSON label | What it does | Default size |
| --- | --- | --- | --- |
| Rules Committee | `rules-committee` | Checks the proposal against the rulebook | 50 |
| Agenda Council | `agenda-council` | Schedules admitted proposals | 150 |
| Interest Panel | `interest-panel` | Reviews the subject matter | 12 |
| Review Panel | `review-panel` | Reviews effects across subjects | 150 |
| Coordination Council | `coordination-council` | Reconciles the review record | 150 |
| Monetary Policy Committee | `mpc-committee` | Reviews monetary effects | 50 |
| Financial Markets Authority | `fma-committee` | Reviews market and cross-chain effects | 50 |
| Oversight Committee | `oversight-committee` | Watches deadlines and escalates | 50 |
| Policy Jury | `policy-jury` | Votes on the proposal | 500 |
| Confirmation Jury | `confirmation-jury` | Votes again when the first result is narrow | 1,000 |

The sizes are targets, not minimums. When fewer citizens are eligible, the body
is smaller. A jury needs at least three eligible citizens so that a private
ballot can hide individual votes.

Not every proposal visits every body:

| Proposal type | Bodies, in order |
| --- | --- |
| Contract deployment, lifecycle, or emergency hold | Rules, Agenda, Interest, Review, Oversight, Policy Jury |
| Runtime upgrade, Musubi, SoraFS provider, or global data trigger | Rules, Agenda, Interest, Review, Coordination, Oversight, Policy Jury |
| SCCP route | Rules, Agenda, Interest, Review, Coordination, FMA, Oversight, Policy Jury |
| Validation-fee policy or payout | Rules, Agenda, Interest, Review, Coordination, MPC, FMA, Oversight, Policy Jury |

### How a proposal becomes law

<FlowScene name="governance">

1. The author submits a typed proposal.
2. A random beacon pulse draws the members of every body at once.
3. The reviewing bodies examine the proposal in a fixed order.
4. The Policy Jury votes in a private ballot.
5. The ledger certifies the result and applies the change after a fixed delay.

</FlowScene>

A governance attempt is one run of a proposal through its bodies. It moves
through these stages:

1. **Propose.** The author submits the typed proposal. The ledger derives its
   identifier from the content, so an identical proposal always has the same
   identifier.
2. **Create an attempt.** An account with `CanManageParliament` submits
   `CreateParliamentGovernanceAttemptV1`. The ledger derives the risk tier,
   the list of bodies, and the state that the proposal expects to change.
3. **Freeze the candidates.** The ledger records every eligible citizen and
   commits to one future random beacon pulse. The delay is at least
   `gov.parliament_sortition_pulse_delay_blocks` (4 by default), so nobody
   knows the draw when the list is frozen.
4. **Draw.** When that pulse is committed, one draw selects members and
   alternates for all required bodies at once.
5. **Invite.** Each drawn citizen accepts or declines within
   `gov.parliament_invitation_phase_blocks` (3,600 by default). Alternates fill
   empty seats. If no roster can be formed, a manager can request a new draw.
6. **Deliberate.** Each reviewing body moves through orientation, evidence,
   questions, responses, deliberation, and reflection. It approves when members
   holding two thirds of its original seats endorse the same result.
7. **Vote.** The Policy Jury votes in a [private ballot](#private-jury-ballots).
   A result that is too close goes to a Confirmation Jury drawn from different
   citizens.
8. **Certify.** The ledger builds a governance certificate from the recorded
   decisions.
9. **Enact.** At exactly `gov.min_enactment_delay` blocks after certification
   (20 by default), the ledger applies the change before it runs that block's
   transactions.

The final status is one of the following:

| Status | Meaning |
| --- | --- |
| `Enacted` | The change was applied |
| `Rejected` | A body or jury did not approve the proposal |
| `Superseded` | Another change replaced the state that the proposal expected |
| `ExecutionFailed` | The change could not be applied and left no partial effect |

A rejected attempt does not delete its proposal. A new attempt uses the next
attempt number, up to 16 retries.

### Decision rules

- **Reviewing bodies** need `ceil(2 × seats / 3)` matching endorsements.
  Absences do not lower that number.
- **Juries** need ballots from at least two thirds of the original seats.
  Abstentions count toward that quorum. The proposal passes when Aye votes
  outnumber Nay votes.
- **Narrow results** go to the Confirmation Jury. A result is narrow when the
  gap between Aye and Nay is less than 5% of the Aye and Nay votes combined.
- **Emergency proposals** need Aye votes from two thirds of all Policy Jury
  seats, not only a majority of the ballots.

For example, a Policy Jury of 9 seats needs 6 ballots. With 4 Aye, 2 Nay, and
1 Abstain, the proposal passes. With 3 Aye, 3 Nay, and 1 Abstain, it fails.

### Private jury ballots

Jurors vote with a timed anonymous voting protocol:

1. Seated jurors register ballot keys.
2. The ledger freezes the set of jurors who can still take part.
3. Each juror submits a masked vote with a proof that it encodes exactly one
   choice. The mask hides the choice.
4. At a frozen block height, the validators release a threshold signature. It
   opens only the totals for Aye, Nay, and Abstain.

The ballot hides how each juror voted. It does not hide who took part, and the
exact totals are public. It also cannot stop a juror from proving a vote to
someone else, so it does not protect against vote buying or coercion. If the
required beacon pulse does not arrive at the release height, or too few jurors
finish, the ballot ends with no result and can be retried.

### Follow and act on an attempt

Read an attempt or a proposal with the CLI:

```bash
iroha app gov parliament get-attempt --governance-attempt-id <attempt-id>
iroha app gov proposal get --id <proposal-id>
```

A drawn citizen responds from their own account:

```bash
# Accept or decline an invitation.
iroha app gov parliament respond-invitation \
  --governance-attempt-id <attempt-id> \
  --election-attempt-id <election-id> \
  --body policy-jury \
  --decision accept

# Endorse a reviewing body's result.
iroha app gov parliament endorse \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --result-root <result-root>

# Record that you cannot take part.
iroha app gov parliament record-absence \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --election-attempt-id <election-id>
```

An account with `CanManageParliament` uses `draft-attempt` and
`draft-transition` to build the management instructions. Many transitions, such
as sealing an accepted roster or reporting an expired deadline, need no
permission. Anyone can submit them, because the ledger derives the result
itself.

Torii serves the same data:

| Route | Use |
| --- | --- |
| `GET /v1/gov/capabilities` | Configured body sizes, supported proposal types, and ballot settings |
| `GET /v1/gov/proposals/{id}` | One proposal |
| `GET /v1/gov/parliament/attempts/{id}` | One attempt and its committed state |
| `POST /v1/gov/citizens/draft` | Unsigned citizenship instruction |
| `POST /v1/gov/parliament/attempts/draft` | Unsigned attempt-creation instruction |
| `POST /v1/gov/parliament/transitions/draft` | Unsigned transition instruction |

These routes require a signed account request. The draft routes return
instructions for you to sign. They do not submit anything.

Governance also emits [data events](/blockchain/events.md), including
`ProposalSubmitted`, `ParliamentAttemptCreated`,
`ParliamentLifecycleTransitionApplied`, `ProposalEnacted`,
`ProposalRejected`, `CitizenRegistered`, and `CitizenRevoked`.

### Protected namespaces

The custom parameter `gov_protected_namespaces` lists contract addresses that
only Parliament can deploy to. An entry is one of the following:

- `*`, which protects every address
- an exact contract address
- `dataspace:<id>`, with the data space's decimal identifier
- a data space alias, such as `universal`

```bash
iroha app gov protected get
iroha app gov protected set --namespaces <entry>
iroha app gov protected clear
```

::: danger Check deployed contracts first

Protecting an address also stops direct calls to a contract that is already
deployed there, unless an enacted proposal names its current code. No
supported ballot can approve a deployment in this release, so nobody can deploy
to a protected address until you change the list.

:::

### Governance settings

Parliament settings live in the `[gov]` section of the node configuration and
are part of the consensus configuration, so every validator must use the same
values. The defaults include:

| Setting | Default | Meaning |
| --- | --- | --- |
| `citizenship_bond_amount` | `150` | Minimum citizenship bond |
| `min_enactment_delay` | `20` | Blocks between certification and enactment |
| `parliament_alternate_size` | `21` | Alternates drawn for each body |
| `parliament_sortition_pulse_delay_blocks` | `4` | Minimum wait before the draw |
| `parliament_invitation_phase_blocks` | `3600` | Time to answer an invitation |
| `parliament_public_finding_phase_blocks` | `3600` | Time to endorse a reviewing body's result |

The Taira testnet overrides many of these. For example, it uses a citizenship
bond of 1,000,000, a Policy Jury of 9, and a Confirmation Jury of 7.

## Governed parameters

On-chain parameters control block limits, transaction limits, execution
limits, fees, staking, and Parliament itself. An account with `CanSetParameters`
changes one with the `SetParameter` instruction.

```bash
# Read every on-chain parameter.
iroha ledger parameter list all

# Set one parameter from JSON on standard input.
iroha ledger parameter set < parameter.json
```

Two rules protect the network:

- **Consensus parameters take effect later.** Most values submitted at height
  `h` apply from height `h + 2`, so validators agree on them before they use
  them. The block cadence and epoch length are fixed at genesis.
- **Some parameters are reserved.** Only an enacted Parliament proposal can
  change the validation-fee policy. `SetParameter` rejects it, even from an
  account with `CanSetParameters`.

See [Genesis reference](/reference/genesis.md) for the parameters that genesis
sets.

## Live runtime upgrades

The runtime is the set of definitions that execute transactions: instructions,
queries, permissions, contract system calls, and storage layouts. Genesis
commits the first selection of definitions. A live upgrade changes that
selection at an agreed block height, without stopping the chain or starting
a new one.

New definitions ship in a node release but stay dormant. A change set
activates them. This keeps two steps apart: operators install software when it
suits them, and the network decides when its behavior changes.

### Stages of a change set

<FlowScene name="runtimeUpgrade">

1. Parliament approves the change set, and the ledger schedules it for a height.
2. Operators install a node release that contains the new definitions. They stay
   dormant.
3. Every validator signs that its release supports the change.
4. The ledger activates the change at the start of a block. If any validator is
   missing when the support window ends, the change lapses.

</FlowScene>

1. **Draft.** A node drafts the change set from the additions in its own
   release and from the network's current selection.
2. **Propose.** An account with `CanProposeRuntimeChangeSet` submits it to
   Parliament.
3. **Schedule.** When Parliament enacts the proposal, the ledger records the
   change set as `Scheduled` for a future height. The network must have a
   committed `runtime_upgrade_policy_v1` parameter, which sets the notice
   period. The default notice is at least 3,600 blocks and 14 days, or 30 days
   for a change that disables something.
4. **Attest.** Every validator installs a release that supports the change and
   signs an attestation.
5. **Activate or lapse.** From the scheduled height, the ledger activates the
   change set at the start of a block as soon as every validator in the
   committee has attested. If that does not happen within the support window
   (10,800 blocks by default), the change set lapses and nothing changes.

A change set ends as `Activated`, `Lapsed`, or `Cancelled`. Parliament can
cancel one while it is still scheduled.

A node whose release does not support an activated definition stops instead of
executing blocks incorrectly. Install a supporting release and restart it to
continue.

### Operator commands

These commands read node state with an operator key. Put the key option before
`ops`:

```bash
# Show the current selection, the committee, and every change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade list

# Check whether this node's release supports the current and next selection.
iroha --operator-private-key-file <absolute-path> ops runtime release

# Sign this validator's support for a scheduled change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade attest \
  --id <change-set-id>
```

To prepare a proposal, draft the change set and then submit it:

```bash
iroha --operator-private-key-file <absolute-path> ops runtime upgrade draft \
  --addition <module> \
  --effective-height <height> \
  --qualification <evidence-digest-hex>

iroha ops runtime upgrade propose --file change-set.json
```

`iroha ops runtime upgrade cancel --id <change-set-id>` proposes to withdraw a
scheduled change set. If the network has a committed provenance policy, collect
signatures from the trusted release signers with
`iroha ops runtime upgrade endorse` and pass each one to `propose` with
`--endorsement`.

### Emergency containment

If a runtime definition is dangerous, an emergency panel can restrict it
without waiting for a full upgrade. The panel is a committed list of members
with a threshold of at least two thirds. Each member signs the same containment
request, and the ledger accepts the request when enough recent signatures are
present.

Containment has limits. It cannot target governance or parameter instructions,
and each restriction expires at the end of its lease unless a change set makes
it permanent. Use `iroha ops runtime contain list` to see recorded
containments.

## Governing a permissioned network

A permissioned network has no beacon, so it cannot run Parliament. It also
cannot schedule the Parliament-approved change sets described above. Instead,
genesis grants administrative permissions to the accounts you choose.

| Task | Permission | Instruction or command |
| --- | --- | --- |
| Change on-chain parameters | `CanSetParameters` | `SetParameter`, `iroha ledger parameter set` |
| Add or remove peers | `CanManagePeers` | `RegisterPeerWithPop`, `Unregister<Peer>`, `iroha ledger peer` |
| Manage validator keys | `CanManageConsensusKeys` | Consensus-key instructions |
| Manage roles | `CanManageRoles` | `Register<Role>`, `Grant`, `Revoke` |
| Replace the executor | `CanUpgradeExecutor` | `Upgrade`, `iroha ops executor upgrade` |

A good starting design has three parts:

1. **Create a governance account with several signers.** A
   [multisig account](/cookbook/multisig.md) needs a threshold of approvals
   before any change takes effect. No single person can then change the network
   alone.
2. **Grant the administrative permissions to that account in genesis.** Do not
   grant them to application or operator accounts.
3. **Agree on the off-chain process.** Decide who proposes, who reviews, and how
   long participants have to object. Record the decision reference in the
   transaction metadata.

For example, a consortium of five banks can create a multisig account with one
signer per bank and a threshold of four. To admit a sixth validator, one bank
proposes the peer registration and three others approve it.

To move to a new node release that executes the same runtime selection, replace
the binaries one validator at a time. Before you do, run
`iroha3d --check-replay` with the new release against a stopped copy of a
node's storage. It confirms that the release reproduces your existing chain.

The [executor](/blockchain/permissions.md) decides which instructions are
allowed. Replacing it with `Upgrade` changes authorization for the whole
network, so protect `CanUpgradeExecutor` as strictly as the genesis key.

## Standalone referenda

Torii and the CLI also support referenda outside Parliament, for example
`iroha app gov vote` and `iroha app gov referendum get`. Voters lock the
governance asset for a number of blocks, and a longer lock gives more weight. A
standalone referendum is advisory: its result cannot approve a typed proposal
or produce a governance certificate. The built-in executor does not allow an
instruction that opens one, so these commands are useful only on a network
whose own executor does.

## Related topics

- [Validators and Staking](/blockchain/staking.md)
- [Consensus](/blockchain/consensus.md)
- [Permissions](/blockchain/permissions.md)
- [Permission tokens](/reference/permissions.md)
- [Governance API specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/governance_api.md)
- [Runtime upgrade specification](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/runtime_upgrades.md)
