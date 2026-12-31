# RAM-LFE

RAM-LFE is Iroha's policy and receipt layer for hidden-function evaluation.
A policy owner registers a program on the ledger, a node that holds the
program's secret evaluates an input, and the caller gets an output with a
signed receipt. The main use is an identifier claim: linking a phone number
or email address to an account without writing the raw value on the ledger.

The working path is not blind. The policy owner and the serving node both
see the raw input. Execution on encrypted input is unavailable in production
because the BFV encryption profile is insecure, and the complete
hidden-program proof relation is not implemented.

## Current Availability

| Backend | Current behavior |
| --- | --- |
| `hkdf-sha3-512-prf-v1` | Available with `signed` receipts. The node evaluates a keyed hash of the input it receives. It provides no encrypted-input privacy. |
| `bfv-affine-v1` | Production registration, activation, restoration, execution and receipt admission reject this profile. |
| `bfv-programmed-v1` | Production registration, activation, restoration, execution and receipt admission reject this profile. |

Backend names are exact protocol values. Policy metadata may describe an unavailable backend. Decoding it does not enable execution. Taira permits `signed` BFV execution only. The `proof` mode remains unavailable.

## Claim an Identifier

An identifier policy names a namespace, such as `phone#retail` or
`email#retail`, a normalization rule, and the RAM-LFE program that turns the
normalized value into an opaque identifier. The normalization rules are
`Exact`, `LowercaseTrimmed`, `PhoneE164`, `EmailAddress` and
`AccountNumber`.

1. The owner registers a program with `RegisterRamLfeProgramPolicy` and an
   identifier policy with `RegisterIdentifierPolicy`, then activates each
   one with `ActivateRamLfeProgramPolicy` and `ActivateIdentifierPolicy`.
2. The owner signs `POST /v1/accounts/{account_id}/identifiers/claim-receipt`
   for the account that will hold the identifier. The body carries the
   normalized value and a fresh private nonce. A first call prepares an
   output opening; a second call with that opening returns the claim
   receipt.
3. The owner or the account submits `ClaimIdentifier` with the receipt
   before it expires. The account must have a universal account ID (UAID).
4. Later, the owner calls `POST /v1/identifiers/resolve` to look up the
   account for a value. `RevokeIdentifier` removes a claim.

A receipt lives for at most 120 seconds. Phone claims in `phone#retail` need
an extra signed statement from a separate attestor that the number is in
canonical E.164 form.

In Python, use `prepare_identifier_claim`, `issue_identifier_claim_receipt`
and `resolve_identifier` on `ToriiClient`, and
`TransactionDraft.claim_identifier`. In JavaScript, use
`issueIdentifierClaimReceipt` and `resolveIdentifier`.

### Who sees what

| Reader | Sees |
| --- | --- |
| Anyone who can read the ledger | The policy, the opaque identifier, the account and its UAID, the receipt hash, and the verification and expiry times. Not the phone number or email address. |
| The policy owner | The raw value, which it submits |
| The node that runs the program | The raw value and the program secret |
| Anyone who obtains the program secret | Enough to test guesses. Phone numbers and email addresses are easy to enumerate, so treat the secret as you would the list itself. |

### Run the Service

A node serves a program only when `[torii.ram_lfe]` lists it. Each entry in
`programs` has a `program_id`, the `secret_hex` derivation secret, the
`hidden_program_hex`, the ML-DSA-87 `signer_private_key` that signs receipts,
and `receipt_ttl_ms`. Keep this file private.

The policy owner can also run a program directly. `POST
/v1/ram-lfe/programs/{program_id}/execute` takes `normalized_input` (at most
512 characters) and `input_nonce` (64 lowercase hex characters) in a request
signed by the owner. `GET /v1/ram-lfe/program-policies` and
`GET /v1/identifier-policies` list policies, and
`POST /v1/ram-lfe/receipts/verify` checks a receipt.

## Torii Routes

On Taira, the owner of an active registered BFV program can call `Client::execute_taira_bfv_program(policy, input)` in Rust with an independently verified policy. The client encrypts the input, signs `POST /v1/ram-lfe/programs/{program_id}/execute` and checks the resolver’s receipt.

Use only public synthetic data. SoraCloud FHE jobs on Taira require permission and a fixed test key that anyone can use to decrypt the data. These tests provide no security qualification.

**Separate signed RNS-BGV challenge**

On Taira, a registered account can test RNS-BGV multiplication and affine RAM-LFE evaluation at `POST /v1/ram-lfe/taira/affine`. Use only public test data. The node sees all 32 input bytes and issues no receipt. The CLI checks the result locally.

```sh
iroha --config /private/runtime/taira/client.toml taira ram-lfe-affine \
  --challenge 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f --json
```

**Production restrictions**

Torii does not accept encrypted input for the HKDF program. Known insecure-profile refusals return HTTP 503 with `ram_lfe_encryption_unavailable`. Local SDK plaintext-encryption helpers also refuse before processing input. Seeds, noise parameters, receipt modes and node configuration cannot enable the profile.

Typed policy, ciphertext-request and receipt models remain available. Decoders reject unknown backend names and modes. Constructing a ciphertext request does not establish security or admissibility. Keep capability availability separate from successful JSON decoding.

Account, alias and fee-sponsorship setup can proceed without identifier claims. Never put private contact details in public aliases, transaction metadata or world state as a substitute.

## Ciphertext, Openings and Receipts

An execution response contains the output and an execution receipt. For the HKDF program the output is opaque keyed-hash material. For a BFV program it is ciphertext, with no plaintext opening. A ciphertext hash is not a plaintext hash. A resolver signature authenticates the resolver's assertion; it does not prove correct encrypted execution or plaintext output.

Identifier validation checks a separately supplied opening against an independently pinned authority, signature, program identity, ciphertexts, parameter and evaluation-key digests, and lifetime. Obtain network, policy-owner, program and authority trust anchors independently of untrusted policy responses.

Phone claims also require a pinned canonicality authority's attestation of canonical E.164 input and a network-scoped keyed nullifier. An opening alone proves neither normalization nor uniqueness across randomized ciphertexts. These checks cannot repair insecure encryption.

## Why Production Encryption Is Unavailable {#why-encryption-is-unavailable}

The diagnostic construction makes both the ciphertext modulus and public-key errors divisible by the plaintext modulus. Reduction to the plaintext ring removes the error from the public-key equation. Signatures and execution proofs cannot restore privacy. Deterministic arithmetic fixtures are not security evidence and must not encrypt application data.

## Requirements for Activation

A replacement needs explicit input-privacy and function-privacy guarantees, reviewed key/ciphertext admission, decryption behavior, correctness/noise bounds and program limits. Its proof must constrain the complete interpreter and bind input, output, program and authoritative policy context.

Activation requires real positive and adversarial proofs within unchanged resource limits, independent cryptographic review, and shipped SDK/node qualification. The developer API must choose the qualified profile, secure randomness and secret ownership automatically; applications supply their program and input, not transcript internals or encryption seeds.
