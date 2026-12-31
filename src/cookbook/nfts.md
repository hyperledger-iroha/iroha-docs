# NFTs

## Outcome

Inspect Taira NFT state, then register, update, transfer, and query a unique NFT on a generated local network. The workflow uses a fully qualified `name$domain.dataspace` NFT ID and canonical I105 owner IDs.

## Prerequisites

- `curl`, `jq`, and the current `iroha`, `kagami`, and `musubi` binaries.
- Read-only Taira access.
- For writes, a generated local network from [Launch Iroha](/get-started/launch-iroha.md), with `./localnet/client.toml` and Torii on `http://127.0.0.1:8080`.

## Steps

### 1. Inspect the public Taira collection

An empty page is a successful read: it means no visible NFTs are in the requested page.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFTs are unique records, not numeric balances. They have an ID, one owner, and a compact map of JSON values. The collection calls that map `metadata`; the NFT record and the `iroha` CLI call it `content`.

### 2. Prepare local owner IDs

An NFT belongs to a domain, and the owner of the domain may register NFTs in it. Acquire a domain for the local client account:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Derive the client's account ID without exposing its private key, then create a second account that receives the NFT:

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

If you already ran another recipe on this network, skip the `musubi`, `kagami`, and `account register` commands and set only the variables.

The `$` separator belongs to the NFT text form. Keep the complete `docs.universal` domain and data space suffix.

### 3. Register the NFT with initial content

The CLI reads the initial JSON object from standard input. The current authority becomes the owner.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. Update the content map

Metadata values are JSON. Setting a key inserts or replaces that one entry; it does not replace the entire NFT record.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. Transfer ownership

Supply both canonical I105 account IDs. An alias must be resolved before it is used as `--from` or `--to`.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning Permission boundary

The same commands work on Taira with `taira.client.toml` and a domain that your account leases there. An account that does not own the domain or the NFT needs an exact permission: `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft`, or `CanModifyNftMetadata`.

:::

### 6. Use NFTs in a contract

For contract-owned workflows, Kotodama exposes typed NFT host calls. This example registers an NFT, transfers it, updates its content, and removes it:

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

The two fixed account IDs are test values. They are not `CURRENT_OWNER` and `NEW_OWNER` from the CLI walkthrough. For an application contract, take the accounts as arguments, then compile, test, deploy, and call it through [Smart contracts](./smart-contracts.md). A contract acts as its own ledger account, so that account needs authority over the domain and the NFT.

## Verify

Read the NFT directly and assert that its owner changed while its content remained attached:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

To find every NFT that an account owns, filter the collection:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## Troubleshooting

- Always write the full `name$domain.dataspace` form of an NFT ID. In a shell, quote it with single quotes so that `$` is not expanded.
- A repeated registration of the same NFT ID is rejected. Use a fresh localnet or choose a stable new ID for a distinct record.
- Metadata input must be valid JSON on standard input. A shell string without JSON quoting is not a metadata value.
- A transfer signed by an account other than the current owner needs ownership of the NFT's domain or an exact `CanTransferNft` grant; changing `--from` does not change the signer.
- Transfer changes only `owned_by`. Metadata updates and unregistration stay with the domain owner or an account holding `CanModifyNftMetadata` or `CanUnregisterNft` for that NFT; the new owner can transfer it onward.
- Taira can return an empty NFT collection. Do not treat `items: []` as proof that NFT instructions are unavailable.

## Source and related docs

- [NFT integration tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [Kotodama NFT host-call tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Exact Kotodama NFT lifecycle fixture at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [Kotodama documentation example tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFTs](/blockchain/nfts.md)
- [Metadata](/blockchain/metadata.md)
- [Instructions](/blockchain/instructions.md)
- [Permission tokens](/reference/permissions.md)
