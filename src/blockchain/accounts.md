# Accounts

An account is an authority that can sign transactions and own ledger state. `AccountId` is canonical and does not contain a domain: it is derived from the account controller and encoded canonically as [I105](/reference/i105.md). Human-readable domain and data space context belongs to separate account-alias bindings.

## Structure

A registered `Account` contains:

- `id`: the canonical `AccountId`
- `metadata`: arbitrary account metadata
- `label`: an optional stable alias
- `uaid`: an optional Universal Account ID used by SORA Nexus flows
- `opaque_ids`: opaque identifiers bound to the account's UAID

The transaction payload used to create an account is `NewAccount`. It carries the same identity, metadata, label, UAID, and opaque ID fields used by the registered account, and an optional `controller`.

`uaid` complements the canonical `AccountId`; it does not replace it. Use it when SORA Nexus services need a stable user or organization handle across data spaces, privacy-preserving enrollment, or service capability lookup. The runtime keeps a one-to-one UAID-to-account index, requires opaque identifiers to be attached through a UAID, and rejects duplicate or colliding opaque identifiers. See [FHE and UAID](/blockchain/sora-nexus-services.md#fhe-and-uaid) for the SORA Nexus service-layer flow.

## Account controllers

The controller defines how the account authorizes actions. There are two kinds:

| Controller | How it signs |
| --- | --- |
| Single key | One key pair signs for the account. The default client configuration uses Ed25519. |
| Multisignature | Several keys sign. Each key has a weight, and a transaction needs signatures whose weights reach a threshold. |

The account ID is a commitment to the controller: a fixed-length value that identifies the key or policy but does not reveal it. The network records the key of a single-key account when the account first signs. A multisignature account must state its policy when it is registered. See [Multisignature Accounts](/cookbook/multisig.md).

Client configuration stores the signing authority separately from peer configuration:

```toml
[account]
profile = "taira"
public_key = "ed0120..."
private_key_file = "/absolute/path/to/private.key"
```

See [client configuration](/guide/configure/client-configuration.md) and [key generation](/guide/security/generating-cryptographic-keys.md) for the key formats.

An account can also change how it is controlled:

- `AddSignatory`, `RemoveSignatory`, and `SetAccountQuorum` change a multisignature policy. The account itself signs them.
- `SetAccountRecoveryPolicy` names guardians for an account that has an alias. If the owner loses the key, enough guardians can approve a new one. The change takes effect after a waiting period, in which the account can cancel it.
- `SetAccountSigningKeyV1` adds a second key that signs API requests but never transactions. A network must activate this feature first.

See the [instruction reference](/reference/instructions.md#accounts-and-aliases).

## Try It on Taira

List a few canonical account IDs from the public Taira testnet:

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

To inspect account assets, copy an account ID from the first call and URL-encode it before placing it in the path. This Python snippet does that for the first listed account:

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

These are public reads. Creating or updating an account is a signed transaction and requires the faucet-funded Taira setup described in [Build on SORA Nexus with Taira and Minamoto](/get-started/sora-nexus-dataspaces.md).

## Registration and permissions

Accounts are registered and unregistered with the generic [`Register` and `Unregister`](/blockchain/instructions.md#un-register) instructions. By default, any registered account can register another account.

Only the account itself, or an account that holds `CanUnregisterAccount` for it, can unregister it. An account cannot pay the fee for its own removal, because the removal also takes away the balance that pays the fee. Use a fee sponsor, or grant `CanUnregisterAccount` to another account and let that account send the instruction.

Iroha can also create an account when it first receives an asset or an NFT. The chain parameter `iroha:default_account_admission_policy` controls this:

| Setting | Meaning | Default |
| --- | --- | --- |
| `mode` | `ImplicitReceive` creates accounts on first receipt. `ExplicitOnly` requires registration. | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | Most accounts that one transaction can create this way | 16 |
| `max_implicit_creations_per_block` | Most accounts that one block can create this way | No limit |
| `implicit_creation_fee` | Fee for each account created this way | None |
| `min_initial_amounts` | Smallest first receipt for each asset definition | None |
| `default_role_on_create` | Role that the new account receives | None |

After registration, an account can:

- sign transactions
- hold assets and NFTs
- own domains, asset definitions, triggers, and contracts
- receive roles and permission tokens
- store metadata
- participate in alias, rekey, recovery, and SORA Nexus identity flows when those features are enabled

## Troubleshooting identity issues

If a transaction is rejected unexpectedly, check that:

- the client public key matches the private key used for signing
- the account exists: it was registered, or it has received an asset
- the authority has the permissions required by the instruction
- strict account fields use the canonical I105 account ID, while readable names are resolved through an active account-alias binding

See also:

- [Permissions](/blockchain/permissions.md)
- [Metadata](/blockchain/metadata.md)
- [Client configuration](/guide/configure/client-configuration.md)
- [SORA Nexus data spaces](/get-started/sora-nexus-dataspaces.md)
