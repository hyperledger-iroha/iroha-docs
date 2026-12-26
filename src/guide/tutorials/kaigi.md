# Add Kaigi calls to an application

Kaigi records a call on Iroha: who hosts it, who is in it, how long service
lasted, and when it ended. Use it to control who may join a meeting, to prove
membership, and to report usage. The ledger never carries audio or video.

A call has one of two privacy modes. In a `Transparent` call, a signature is
enough for each action. The `ZkRosterV1` mode also requires a proof for each
lifecycle action and each usage record. A wallet signature authenticates the
transaction, and the proof shows that the signer knows the secret that belongs to
this member and this call.

Transaction signers, original participant accounts, roster commitments, action
timing, duration, and billed gas remain visible on the ledger. These proofs do
not make transaction submission anonymous, hide membership or billing amounts,
or attest that a particular audio or video stream occurred.

## How a Call Works

<FlowScene name="kaigiCall">

1. The host creates the call on the ledger.
2. The host invites a participant.
3. The participant joins.
4. The host reports how long the call has lasted.
5. The participant leaves.
6. The host ends the call.

</FlowScene>

| Step | Who signs | Instruction | Result |
| --- | --- | --- | --- |
| Create | Host | `CreateKaigi` | The call exists for at most 24 hours |
| Invite | Host | `JoinKaigi` that names the participant | One permission to join |
| Join | Participant | `JoinKaigi` | The participant is a member |
| Report usage | Host | `RecordKaigiUsage` | Duration and gas are added to the totals |
| Leave | Participant | `LeaveKaigi` | The participant is no longer a member |
| Remove | Host | `LeaveKaigi` that names the participant | The member or invitation is removed |
| End | Host | `EndKaigi` | The call is closed |

An `Authenticated` room, the default, needs the invitation. In a `Public` room
anyone can join, and a removed account stays banned until the host invites it.
After 24 hours any registered account can end the call.

The host must own the domain of the call, or hold `CanModifyDomainMetadata` for
it.

## Try a Private Call with the CLI

On a generated
[local network](/guide/tutorials/index.md#prepare-a-local-network), private calls
work without further setup, and its client account may host calls in
`universal.universal`. Create the participant's client config first and send it some
XOR. A private step carries a zero-knowledge proof and costs about 20 XOR on a
local network, so 100 XOR is enough for one call:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./participants --names participant

account_of() {
  iroha tools address convert --network-prefix 753 \
    "$(awk -F'"' '/^public_key/ {print $2}' "$1")"
}
HOST_ACCOUNT="$(account_of ./localnet/client.toml)"
PARTICIPANT_ACCOUNT="$(account_of ./participants/participant.toml)"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$HOST_ACCOUNT" --to "$PARTICIPANT_ACCOUNT" --quantity 100
```

The host creates the call and invites the participant:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

The participant joins and leaves with their own client config and secret file:

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

The host reports usage and ends the call. The reported time cannot be longer than
the call has lasted:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

The CLI creates the secret file on first use. Keep it: you need the same secret
to leave or end the call. `app kaigi show` prints the call, and
`app kaigi standing` prints your own membership.

`scripts/kaigi_demo.sh` in the Iroha repository runs a complete private call on a
temporary network.

## Prepare the integration

The rest of this page uses the JavaScript SDK. Python, Swift, Kotlin, Java, C#,
and Rust have the same proof and instruction functions. In Rust, start from the
module `iroha::kaigi`. In the others, start from `KaigiPrivateCallsV1`,
`KaigiBlindingV1`, and `KaigiSessionCallsV1`.

Use the JavaScript SDK and native addon from the same source revision as the
node. [Build the package](/guide/tutorials/javascript.md) with its native addon
first.

`buildKaigiAuthorizationProofV1` and `buildKaigiUsageProofV1` require the native
Node binding. Browser code
must call a trusted local application component that owns proof generation and
signing. The browser entry point does not generate these proofs.

A network that accepts private calls has two verifying keys: one for lifecycle
actions and one for usage. The on-chain parameter `zk_validity_policy_v1` names
them in `proofs.kaigi_authorization_vk` and `proofs.kaigi_usage_vk`. Install both
keys in the genesis block. They are not node configuration.

## Read the authoritative context

A proof is valid only for the exact state of the call. Read that state from Torii
right before you create the proof:

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` is the text form `<domain>:<call-name>`, such as
`universal.universal:standup`. The request is signed, and the answer covers only
the account that signs it. The method returns `null` for an unknown call.

| Field | Use |
| --- | --- |
| `admission_granted` | Whether the call lets this account join |
| `original_account_id` | The `subjectId` of the proof |
| `sequence` | The `participationSequence` of the proof |
| `active_commitment_hex` | Your stored commitment, needed to leave or end |
| `roster_root_hex` | The `preRosterRoot` of the host's end and usage proofs |

`host_account_id` is present only for the host and for members. Someone who joins
for the first time takes the host's account ID from the invitation.

Each action binds a different part of the state:

| Action | Bound state | When the proof becomes stale |
| --- | --- | --- |
| `hostCreate` | Sequence zero and the empty roster root `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | Another call takes the name |
| `join` | The participant's sequence, with no stored commitment | Your own standing changes |
| `leave` | The participant's sequence and stored commitment | Your own standing changes |
| `hostEnd` | Sequence zero, the host's stored commitment, and the roster root | The roster root changes |

A participant starts at sequence one. Leaving consumes that sequence, and
rejoining uses the next sequence. Account rekeying preserves the original subject
and sequence. The active successor signs the transaction and passes its first
account ID as `originalAccountId`.

## Generate and attach a join proof

The following function builds the join instruction. The wallet layer signs the
transaction with its fee payment, submits it, and waits for finality.

```ts
import {
  buildJoinKaigiInstruction,
  buildKaigiAuthorizationProofV1,
  type NetworkId,
  type ToriiClient,
} from "@iroha/iroha-js";

export async function prepareJoin(
  torii: ToriiClient,
  networkId: NetworkId,
  call: { domainId: string; callName: string },
  hostId: string,
  participant: string,
  blinding: Uint8Array,
) {
  const standing = await torii.getKaigiCallParticipation(
    `${call.domainId}:${call.callName}`,
  );
  if (!standing?.admission_granted || standing.sequence === undefined) {
    throw new Error("This account may not join the call.");
  }

  const artifacts = buildKaigiAuthorizationProofV1({
    networkId,
    callId: call,
    hostId,
    subjectId: standing.original_account_id,
    participationSequence: BigInt(standing.sequence),
    action: "join",
    blinding: Uint8Array.from(blinding),
  });

  return buildJoinKaigiInstruction({
    callId: call,
    participant,
    commitment: { commitment: artifacts.commitment },
    nullifier: { digest: artifacts.nullifier },
    rosterRoot: artifacts.preRosterRoot,
    proof: artifacts.proof,
  });
}
```

`blinding` is the member's secret. `generateKaigiBlindingV1()` creates one.
Store it in the wallet's protected storage, because the same secret is needed to
leave the call. The proof function clears the array that it receives, so the
example passes a copy.

The returned commitment, nullifier, and authorization are canonical Pasta scalar
bytes. Commitment wrappers contain only `commitment`; nullifier wrappers contain
only `digest`. JSON represents each scalar as an exact 32-byte array. Preserve
all bits and reject noncanonical values. Do not convert scalar outputs through
the ledger `Hash` type, reduce arbitrary bytes modulo the field, or attach
identity hints to these wrappers.

## Complete the lifecycle

Private `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, and `EndKaigi` instructions each
require the complete commitment, nullifier, roster-root, and proof quartet.
Use the matching action in `buildKaigiAuthorizationProofV1` and attach the
returned artifacts to the corresponding instruction builder:

- Create uses `privacyMode: { mode: "ZkRosterV1" }`.
- Leave also needs `activeCommitment`, the bytes of `active_commitment_hex`.
- Host end also needs `hostCommitment`, the bytes of the host's
  `active_commitment_hex`, and `preRosterRoot`. Signing an end instruction
  without its proof is insufficient.

An invitation and a removal by the host carry no proof.

If the call changed after you made a proof, the network rejects the transaction
and still charges its fee. `kaigiStaleStateV1(error)` returns a value for a stale
host proof: read the context again and generate a new proof. For an uncertain
submission, recover the original transaction's finality and resulting state
before deciding whether another action is needed.

`torii.streamKaigiCallEvents(callId)` reports `roster_updated`, `ended`,
`relay_manifest_updated`, and `usage_updated`. Use it to refresh your view of the
call.

## Record usage with the host opening

Private usage requires a separate proof from the usage circuit. It binds the
same stored host opening to the network, call, original host, current root,
ledger-owned segment index, positive duration, billed gas, and usage commitment.
Read the stored host commitment and next segment index from authenticated state.
Use exact `bigint` values for the public duration and gas charge:

```ts
import {
  buildKaigiUsageProofV1,
  buildRecordKaigiUsageInstruction,
  type KaigiUsageProofOptionsV1,
} from "@iroha/iroha-js";

export function prepareUsage(context: KaigiUsageProofOptionsV1) {
  const artifacts = buildKaigiUsageProofV1(context);

  return buildRecordKaigiUsageInstruction({
    callId: context.callId,
    durationMs: context.durationMs,
    billedGas: context.billedGas,
    usageCommitment: artifacts.usageCommitment,
    proof: artifacts.proof,
  });
}
```

The host supplies the original protected opening through `context.blinding`;
the function consumes and clears that mutable view on every call. The native
generator rejects an opening that does not match `context.hostCommitment` and
verifies the complete proof before returning it. Submit with the host's active
signing identity and the same public metrics. Ledger admission determines
whether the current root, segment, verifier policy, and billing rules permit the
record.

Reported usage is a statistic of the host. It moves no money.

## Typed Calls: Media Keys and Payment

A network can adopt the addition `iroha.kaigi.sessions.v1` by a governance
decision. It is not active by default. Calls created after that are typed calls.
For a typed call, `getKaigiCall` returns `instance_hex`. A typed call adds:

| Feature | What it does |
| --- | --- |
| Media key | Each member registers the hash of a separate key for encrypted media |
| Tariff | The host sets one price per minute, which cannot change |
| Deposit | A member pays in advance; this is the most that the member can lose |
| Voucher | The member signs how many milliseconds of service arrived |
| Claim | The host is paid for the acknowledged time, up to the time in the call |
| Refund | The rest of the deposit returns to the member |
| Removal | A closed call stays readable for seven days, then anyone can remove it |

A member opens a deposit with exactly the tariff and instance that Torii reports,
and then signs vouchers for it:

```js
const call = await torii.getKaigiCall(callId);
const tariff = {
  asset: call.tariff.asset,
  pricePerMinute: call.tariff.price_per_minute,
  claimWindowMs: call.tariff.claim_window_ms,
};
const instance = kaigiCallInstanceV1(call);
const voucherKey = generateKaigiVoucherKeyV1();

const deposit = buildFundKaigiUsageInstruction({
  callId: { domainId, callName },
  instance,
  tariff,
  voucherPublicKey: kaigiVoucherPublicKeyV1(voucherKey),
  amount: "12.5",
});
// Submit the deposit and wait until it is Applied.

const paying = await torii.getKaigiCallParticipation(callId);
const voucher = signKaigiUsageVoucherV1(
  {
    networkId,
    instance,
    payerId: paying.original_account_id,
    serial: BigInt(paying.deposit.serial),
    cumulativeMs,
  },
  voucherKey,
);
```

Show the tariff to the person before you submit the deposit. `call.tariff` is
absent until the host has set a price. `cumulativeMs` is the total service time
since the deposit, so each new voucher replaces the previous one. Send the
voucher to the host; the host submits it with `buildClaimKaigiUsageInstruction`.

## Carry Audio and Video

Your application provides the audio and video codec. The encrypted media
connection depends on the SDK:

- The Rust SDK has it. `iroha::kaigi::live::KaigiLive` follows the members of a
  typed call, creates and replaces keys, and encrypts each frame. With the
  feature `kaigi-soranet`, the media travels through a SoraNet relay to a hub
  from the `iroha_kaigi_route` crate. The hub never holds a media key.
- The other SDKs do not have it. They create the ledger instructions and proofs,
  and your application supplies the media and signaling connection.

The key exchange uses X25519, which does not protect against a future quantum
computer.

The relay registry (`RegisterKaigiRelay`, `SetKaigiRelayManifest`, and
`ReportKaigiRelayHealth`) records relay operators and routes of three to eight
relays. The SDK does not send media through such a route.

## Limits and deployment qualification

A call on a network without the typed-call addition has these limits:

| Resource | Maximum |
| --- | --- |
| Concurrent participants | `4096` |
| Retained private subjects | `4096` |
| Action nullifiers | `8194` |
| Usage commitments | `4096` |
| Encoded record | `1 MiB` |
| Lifetime | 24 hours |

The encoded record must also fit the configured metadata limit. Admission
reserves space and nullifiers for every live departure and host end.
Retained history is not evicted to permit more actions. The name of such a call
can never be used again.

A typed call also allows 4,096 members at one time and lasts at most 24 hours. It
keeps no list of nullifiers and retains up to 65,536 membership entries.

Each circuit has exactly one public-input column:

| Circuit | Schema | Domain size | Rows |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

Nodes compare every public row to authoritative context and enforce the
governed verifier policy.

Private Kaigi calls are not qualified for production. The proofs still need an
independent cryptographic audit, and the complete lifecycle needs a deployment
run with four validators.
