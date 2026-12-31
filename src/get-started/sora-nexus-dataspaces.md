# Build on SORA Nexus with Taira and Minamoto {#build-on-sora-3-taira-and-minamoto}

SORA Nexus runs on Iroha 3. Develop and test your application on Taira first. Move the same client configuration to Minamoto only after you have separate mainnet keys, real XOR for fees, and production approval.

This guide shows how to configure an Iroha client for the two public SORA Nexus networks.

- Taira testnet at `https://taira.sora.org`
- Minamoto mainnet at `https://minamoto.sora.org`

Use Taira for integration tests, faucet-funded test writes, and deployment rehearsals. Use Minamoto only for production-ready mainnet activity. Both networks charge fees in XOR:

- Taira uses testnet XOR from the public faucet.
- Minamoto uses real XOR. There is no Minamoto faucet.

## Builder Path

| Step                        | Taira Testnet                                                | Minamoto Mainnet                                   |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| Start reading network state | Query `/status` without keys                                 | Query `/status` without keys                       |
| Pick a data space            | Use public `universal` unless your app needs its own governed data space | Use the same data space only after mainnet approval |
| Get fee asset               | Use the public Taira faucet                                  | Receive XOR from a funded Minamoto account or approved treasury flow |
| Test writes                 | Use faucet-funded test XOR                                   | Do not use test tooling; writes spend real XOR     |
| Promote                     | Keep retry logic, monitoring, and signer handling            | Use separate keys, funding, and release controls   |

The practical flow is:

1. Build the client against Taira and use the public `universal` data space.
2. Add a signer and fund it with the Taira faucet.
3. Exercise your app logic against Taira until failures are boring and observable.
4. Create a separate Minamoto signer, fund it with real XOR, and move only the same proven operations to mainnet.

## Continue with the Cookbook

Use this guide to choose a network, configure a signer, and fund fees. Then continue with the recipe that matches the application behavior you want to build:

| Goal | Recipe |
| --- | --- |
| Check Taira and configure a client | [Connect to Taira](/cookbook/connect-to-taira.md) |
| Send a first write and verify its result | [Submit and Verify Transactions](/cookbook/submit-and-verify-transactions.md) |
| Register, mint, and move value | [Fungible Assets](/cookbook/fungible-assets.md) |
| Read filtered application state | [Query Ledger State](/cookbook/query-ledger-state.md) |
| React to committed changes | [Stream Events](/cookbook/stream-events.md) |

The cookbook keeps each workflow focused and links back here when it needs Taira funding or SORA Nexus network context.

## 1. Understand What You Are Setting Up

In SORA Nexus, a data space is the environment for an institution's or application's state, authority, governance, privacy and access policy, and applications. A lane routes, disseminates, and certifies transaction batches for a data space. The data space catalog defines data spaces. The lane catalog defines lanes separately: each lane belongs to one data space (its `LaneConfig.dataspace_id`), and a data space can have multiple lanes. `LaneId` and `DataSpaceId` are distinct identifiers. The global chain sequences lane `0` directly; other active public lanes certify ordered batches that the global chain merges and executes against shared state. An independently signed data space root, with its own signed genesis, State, consensus instance, and local finality, is a separate execution boundary; a catalog entry or lane alone does not create one. See the [glossary](/reference/glossary.md#data-space).

A client does not create a new public data space just by changing `client.toml`. Client setup does two things:

1. points the client at the right Torii endpoint
2. pins the network ID and the signing account

An account ID is not tied to a domain or a data space, and `client.toml` has no setting for either. You choose the data space in the names you use. For most applications, start with the public `universal` data space. A domain name has the form `domain.dataspace`, for example:

```text
wonderland.universal
```

If you need a new organizational data space, plan and apply a data space definition. See [Provision a New Data Space](#_8-provision-a-new-dataspace) below.

## 2. Check the Public Torii Endpoint

Check that the target endpoint is live before configuring a signer.

For Taira:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

For Minamoto:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Inspect the data space and lane view exposed by the node:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

Use the same command with `https://minamoto.sora.org/status` for mainnet.

## Taira MCP for Agents

Taira also exposes a Torii-native Model Context Protocol (MCP) bridge for agent runtimes. Use it when an agent needs live testnet reads, scripted diagnostics, or tightly reviewed write rehearsals without building a custom Torii client first.

| Setting | Value |
| --- | --- |
| MCP endpoint | `https://taira.sora.org/v1/mcp` |
| Network root | `https://taira.sora.org` |
| Intended use | Taira testnet reads and faucet-funded write rehearsals |
| Protocol version | `2026-07-28`, stateless; the endpoint accepts `POST` only |
| Production equivalent | Minamoto uses `https://minamoto.sora.org/v1/mcp`. Keep it as a separate, read-only entry until your release controls approve writes |

Check the bridge before adding signing material:

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

A `404` means that the deployment does not enable MCP.

Configure the URL as a user-local MCP server in the agent runtime. Do not commit agent MCP config, API tokens, forwarded auth headers, `authority`, or `private_key` values into this docs repo or an application repo.

Agent prompt rules that work well with Taira:

- List the tools from the MCP server before calling them, and list them again before each new workflow. The server does not push tool changes.
- Prefer the curated `iroha.*` tools over raw `torii.*` tools.
- Start read-only: inspect status, accounts, assets, aliases, blocks, governance state, and transaction status before proposing writes.
- Require an explicit human instruction before live testnet mutations. For pre-signed transaction envelopes, use `iroha.transactions.submit_and_wait` so the agent waits for the result instead of only submitting.
- Summarize transaction hashes, final status, and server validation errors in the agent response.

### Development Workflow With Agents

Use agents as development helpers for Iroha clients, transaction builders, diagnostic scripts, and testnet runbooks. Keep the agent's authority narrow: it can inspect code, read Taira state, propose changes, and run local tests, but it should not mutate a live network until a human approves the exact operation.

A practical workflow is:

1. Ask the agent to inspect the relevant docs, SDK code, CLI command, or MCP tool schema before it writes code.
2. Have the agent write the smallest client path first: status check, account lookup, alias resolution, or balance lookup.
3. Add transaction-building code only after read-only calls work against Taira.
4. Keep live-network tests opt-in, for example behind `TAIRA_LIVE=1`, so a normal unit test run never spends testnet funds or depends on network availability.
5. Require the agent to report the network root, chain, authority account, instruction summary, fee asset, and expected state change before it submits any transaction.
6. Review generated code for secret handling, retry behavior, idempotency, and rejection handling before promoting it to CI or mainnet workflows.

Useful read-only MCP tools for development include account asset lookups, alias resolution, block lookup, transaction lookup, transaction lists, and pipeline status checks. Use these to build confidence before submitting any signed payload.

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### Transaction Workflow Through Agents

The MCP bridge can submit a signed Iroha transaction, but it does not remove the normal transaction requirements. A transaction still needs a correct authority, permissions, fee payment choice, network ID, and signature.

For raw Iroha transactions, build and sign the transaction envelope with an SDK or CLI first, then give the agent only the canonical signed transaction bytes encoded as `body_base64`. The agent can submit the envelope with `iroha.transactions.submit_and_wait`, or submit with `iroha.transactions.submit` and poll with `iroha.transactions.wait`.

Do not paste private keys into an agent prompt. If an agent needs to build a transaction, point it at local code that loads secrets from the user's runtime environment, keychain, hardware signer, or ignored testnet config file. The agent should never write the key material into Markdown, fixtures, logs, or commits.

Before submitting a transaction, make the agent produce a short transaction plan:

- `network`: Taira testnet root and network ID
- `authority`: account that signs and pays fees
- `instructions`: register, mint, burn, transfer, metadata, permission, or contract call summary
- `fee asset`: asset that will be charged on Taira
- `preflight reads`: account, asset balance, permissions, alias, or block checks already performed
- `expected result`: the state that should be visible after confirmation
- `idempotency`: what happens if the same request is retried

After submission, make the agent wait for a terminal status, then verify the state change with a read query. A useful completion report includes:

- transaction hash
- terminal status: `Applied`, `Rejected`, or `Expired`
- block or explorer detail when available
- verification read results
- rejection message and whether the failure looks like permissions, fees, validation, stale state, or endpoint availability

Example guarded prompt:

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

When the signed envelope is already prepared:

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Treat Taira MCP as a public testnet control surface. Taira keys, testnet XOR, faucet accounts, and test signers are disposable and must stay separate from Minamoto keys and production release workflows.

## Toy Examples You Can Try Now

These examples are read-only unless noted. They work before you generate keys and are safe to run against both public networks.

Compare Taira testnet and Minamoto mainnet health:

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

List every Taira lane with its data space and visibility:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Run the same command against Minamoto when you need the mainnet view:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Build a tiny Node.js status probe for a dashboard, bot, or deployment check:

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

The first write-side toy should be a Taira faucet claim. It uses testnet XOR and should never be pointed at Minamoto.

## 3. Create a Taira Client Config

The quickest way is a Musubi wallet. It creates a key, reads the network ID from Taira, and stores a ready client config outside your project:

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

Pass the stored config to the `iroha` client:

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

If you want a config file that you manage yourself, generate a keypair:

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

Create `taira.client.toml` next to the key directory:

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| Setting | Meaning |
| --- | --- |
| `chain` | the Taira chain ID |
| `network_id` | the hash of the Taira genesis block; every signature is bound to it |
| `[account].profile` | selects the Taira address format; neither the chain ID nor the hostname selects it |
| `public_key` | the contents of `public.key` |

A Taira reset changes the network ID. Compare your value with the one that the network reports, and with the operator's announcement:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Run a read-only check:

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

Run the public Taira diagnostics before write tests:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Fund the Taira account through the faucet before you send transactions. See [Get Testnet XOR on Taira](#_4-get-testnet-xor-on-taira).

After the account is funded, send a small test transaction:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

The command quotes the fee, signs, submits, and waits until the transaction is applied. Taira is a shared public testnet, so a full transaction queue can delay or reject it. If `taira doctor` reports a saturated queue, wait before you treat the failure as a configuration error. DNS, TLS, and `status = "fail"` diagnostics are not queue problems.

## Generate a SORA Nexus Account ID

A SORA Nexus account ID is a canonical I105 address. It encodes a commitment to the account's public key together with the target network prefix, so it does not reveal the key. The same public key encodes to different IDs on Taira and Minamoto, and production users should generate a separate keypair for Minamoto.

Generate or load the Ed25519 keypair that will control the account:

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

Convert the public key into a Taira account ID:

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

Convert a Minamoto public key with the mainnet prefix:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

Use the resulting account ID wherever a SORA Nexus API or CLI command asks for a canonical account ID, for example balance queries, strict account fields, or alias bindings. Keep the matching private key in your client config, and select the same public network with `[account].profile = "taira"` or `[account].profile = "minamoto"`.

Generating the ID does not by itself create a funded on-chain account. On Taira, the faucet can create and fund the account for testnet writes. On Minamoto, use an approved mainnet onboarding or treasury flow.

### Key Storage and Backup

The account ID and public key can be shared. The matching private key, passphrase, seed, and recovery material must be treated as secret.

Use these practices for SORA Nexus accounts:

- Store private keys in an encrypted password manager, hardware-backed keystore, or dedicated signing service. Do not commit keys to source control or leave production keys in shell history, logs, chat, tickets, or unencrypted backups.
- Use a unique high-entropy passphrase for each vault or production signer. Store passphrases in a password manager or split custody process, not in the same file or backup bundle as the encrypted private key.
- Keep Taira and Minamoto keys separate. Treat Taira keys as disposable testnet material and Minamoto keys as production funds authority.
- Back up the private key, public key, account ID, account profile, and any account recovery or custody notes needed to restore the signer. A private key without the network context is easy to misuse during recovery.
- Keep at least one encrypted offline backup and one geographically separate encrypted backup for production signers. Test recovery with a small read-only operation before depending on the backup.
- Rotate or replace a signer if the private key, passphrase, backup media, or signing host may have been exposed.

For more detail, see [Storing Cryptographic Keys](/guide/security/storing-cryptographic-keys.md) and [Password Security](/guide/security/password-security.md).

## 4. Get Testnet XOR on Taira

The Taira faucet sends testnet XOR to your account. It creates the account if it does not exist, and it pays the transaction fees.

With a Musubi wallet, one command does everything:

```bash
musubi wallet fund
musubi wallet balance
```

If the command is interrupted, it prints the journal path. Pass that path to `musubi wallet fund --resume <JOURNAL>` to follow the same request instead of making a second one.

To fund the account in `taira.client.toml` directly:

1. Read the faucet policy.
2. Prepare and sign the claim. The CLI solves the faucet's proof-of-work puzzle.
3. Submit the claim and wait for the result.

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

The policy says who issues the funds and how much. Compare the issuer with the one that the network operator publishes before you prepare a claim. A `503` with the code `account_faucet_disabled` means that the deployment has no faucet.

The policy is unsigned discovery data. Automation should pin the authority, asset definition, and amount it expects instead of trusting each response. `prepare` refuses a prepared transaction that differs from the values you pass.

The journal directory must be new. It holds the signed claim, so an interrupted request can continue without a second claim:

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

Confirm the balance before you send transactions:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

If the claim was applied but the asset is not visible yet, wait and retry the read before sending writes.

The faucet is a public service. If a request returns `502` or times out, wait before you change your keys or config.

The faucet is only for Taira testnet funds. Do not use testnet XOR, faucet accounts, or Taira test signers in Minamoto flows.

## 5. Create a Minamoto Client Config

Before using Minamoto, confirm the mainnet endpoint with the operator and verify that its TLS certificate matches the hostname.

Use a separate keypair for Minamoto. Do not reuse Taira keys for mainnet.

Create `minamoto.client.toml`:

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

The top-level `chain` is the SORA Nexus mainnet chain ID. `[account].profile = "minamoto"` selects the Minamoto I105 chain discriminant; the endpoint hostname and chain ID do not select it implicitly.

Get the network ID from the mainnet operators through a channel you trust. The endpoint also reports it at `/v1/accounts/capabilities`, but use that response only to compare: an endpoint cannot prove its own identity.

Convert a Minamoto public key into its canonical I105 account ID with the mainnet prefix:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

Run only read-side checks until the account is provisioned and funded through the mainnet onboarding or governance flow:

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

Do not run the Taira faucet commands against Minamoto.

## 6. Fund a Minamoto Account with XOR

Minamoto fees are paid with production XOR, and Minamoto has no public faucet. Fund the configured account through an approved mainnet onboarding or treasury transfer, or receive XOR from an existing funded Minamoto account.

Verify the canonical account ID and funding with read-only checks before submitting a write. Treat Minamoto XOR as production funds: rehearse the same operation on Taira first, keep separate production keys, and do not assume a mainnet transaction can be reset.

Taira XOR cannot pay Minamoto fees. Testnet balances and faucet claims do not transfer to Minamoto.

## 7. Work Inside an Existing Data Space {#_7-work-inside-an-existing-dataspace}

Use fully qualified domain names for ledger objects that live inside a data space. For example, a project domain in the public data space should use:

```text
apps.universal
```

A domain is leased. A funded account can acquire a free name by paying the rent for one year plus the transaction fees. The Musubi wallet quotes the rent and registers the domain in one step:

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

Add `--prepare` to sign without submitting, then pass the printed journal path to `--submit`.

To review the plan as a file first, describe the domain in a JSON intent and use the `iroha` planner. The [SNS registrar API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) describes the intent fields:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

Apply the plan within a minute, or create it again. A plan is bound to its network, authority, and the ledger state it was made from, so a Taira plan does not work on Minamoto. Generate and approve a separate mainnet plan with `minamoto.client.toml`.

Account aliases use the same data space suffix:

```text
alice@apps.universal
alice@universal
```

Strict account fields still use canonical I105 account IDs. Treat aliases as human-readable bindings that resolve to canonical account IDs.

## 8. Provision a New Data Space {#_8-provision-a-new-dataspace}

A new data space changes the parent network, so the parent operator and the data space owner both take part. You describe the data space in a small TOML file, and the `iroha dataspace` commands plan, apply, and check it. The validators of the parent network run the new data space.

A new data space is a catalog change committed on its parent network, not a client setting. The supported command is `iroha dataspace plan|apply|status`. It registers one data space for a private application on the parent network's existing validators. This runtime requires an HTTPS parent with four current NPoS validators matching the signed genesis roster, and it rejects owner-provided committees, SSH or edge provisioning, and `[monitor]` settings. The parent's validators certify blocks on the new data space's lane; the global chain merges those blocks by reference and executes their transactions against shared state, so the data space is not an independently signed data space root. Restricted visibility filters Torii reads and gossip, but every parent validator and observer still executes and stores that lane's data: restricted does not mean confidential.

This workflow is not qualified for production networks. Rehearse it on a test network.

### Prerequisites

| Who | Needs |
| --- | --- |
| Parent operator | four validators that use proof of stake and serve Torii over HTTPS, with `Committee` credentials registered for each validator |
| Parent operator | a trust profile file that identifies the network and its validators, sent to you through a channel you trust |
| Data space owner | a funded account that holds `CanSetParameters`, which a data space registration requires |
| Data space owner | an operator key that the validators accept for authenticated reads; this is not the owner key |

The commands also need a public trust profile. The network operator exports it per parent network with `iroha dataspace export-profile`, from the signed genesis, the genesis public key, the four validator peer records, and the independently selected network ID, chain ID, and account discriminant. Obtain it from the operator through a trusted channel: an endpoint's own responses cannot select its trust root. Reuse the profile for new deployments on that parent while the validator identities and their build and configuration fingerprints still match. Authenticated network reads also need a separate operator credential, which the selected validators must allowlist; keep it separate from the owner key.

### Describe the Data Space {#describe-the-dataspace}

Create `dataspaces/payments.toml`:

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` limits everything you pay: the name leases and all transactions. The owner key file must be readable only by you. A data space is private by default, and its name is leased for one year.

### Plan, Apply, and Check

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` checks the validators, your permissions, and your funds. It then saves a plan for review. It does not send a transaction.
- `apply` registers the data space, grants its ownership, and leases its name.
- `status` reads the result from the network and never submits.

The commands take no client config. They keep their state in `~/.iroha-dataspaces`. Keep that directory: after a timeout, run the same command again and it continues the same operation.

The operation identity derives from the network, owner, and data space name, so a data space on another parent, such as Minamoto, needs its own definition, trust profile, and operation; a Taira operation cannot be promoted. See the [deployment contract](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) for the complete planning and recovery rules.

The operation is complete when `status` reports `deployment_complete` as `true`. Then the new data space also appears in the public catalog:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

The [data space deployment specification](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) describes the trust profile, recovery, and verification in detail. Operators can also check whether every lane has its manifest:

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## Related Pages

- [Install Iroha 3](/get-started/install-iroha.md)
- [Operate Iroha 3 via CLI](/get-started/operate-iroha-via-cli.md)
- [Sponsor fees for a private data space](/get-started/private-dataspace-fee-sponsor.md)
- [Torii endpoints](/reference/torii-endpoints.md)
- [Genesis reference](/reference/genesis.md)
- [SORA Nexus whitepaper](/downloads/sora-nexus-whitepaper.pdf) (PDF, in English)
