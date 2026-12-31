---
translation_locale: dz
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## གྲུབ་འབྲས {#outcome}

Taira གི་ NFT གནས་སྟངས་ཞིབ་དཔྱད་འབད། དེ་ལས་གསར་བཟོ་འབད་མི་ས་གནས་ཡོངས་འབྲེལ་གུ་ NFT ཐུན་མིན་ཅིག་ཐོ་བཀོད་འབད་ དུས་མཐུན་བཟོ་ སྤོ་སོར་འབད་དེ་འདྲི་དཔྱད་འབད། ལཱ་གི་རྒྱུན་རིམ་འདི་ནང་ `name$domain.dataspace` ཆ་ཚང་བཀོད་མི་ NFT ID དང་ཇོ་བདག་གི་ I105 ID ཚད་ལྡན་ལག་ལེན་འཐབ་ཨིན།

## སྔོན་དགོས {#prerequisites}

- `curl`, `jq` དང་ད་ལྟོའི་ `iroha`, `kagami` དང་ `musubi` བཱའི་ན་རི་ཚུ།
- Taira ལུ་ལྷག་ནི་རྐྱངམ་ཅིག་གི་འཛུལ་སྤྱོད།
- འབྲི་ནི་ལུ་ [Iroha འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md) ལས་བཟོ་མི་ས་གནས་ཡོངས་འབྲེལ་ཅིག་དགོ། དེ་ནང་ `./localnet/client.toml` ཡོདཔ་དང་ Torii འདི་ `http://127.0.0.1:8080` གུ་གཡོག་བཀོལ་ཏེ་ཡོད་དགོ།

## རིམ་པ་ཚུ {#steps}

### 1. Taira གི་མི་མང་བསྡུ་གསོག་ཞིབ་དཔྱད་འབད། {#_1-inspect-the-public-taira-collection}

ཤོག་ལེབ་སྟོངམ་ཐོབ་པ་ཅིན་ལྷག་ནི་མཐར་འཁྱོལཝ་ཨིན། དེ་གི་དོན་དག་འདི་ཞུ་མི་ཤོག་ལེབ་ནང་མཐོང་ཚུགས་པའི་ NFT མེདཔ་ཨིན།

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT ཚུ་རེ་རེ་སོ་སོ་ཨིན་པའི་ཐོ་ཨིན། ཨང་གྲངས་ཀྱི་ལྷག་ལུས་མེན། རེ་རེ་ལུ་ ID ཅིག་དང་ཇོ་བདག་གཅིག་ JSON གནས་གོང་ཚུ་གི་འབྲེལ་ཐོ་བསྡུས་པ་ཅིག་ཡོད། བསྡུ་གསོག་ནང་འབྲེལ་ཐོ་དེ་ལུ་ `metadata` ཟེར་སླབ་ཨིནམ་དང་ NFT ཐོ་དང་ `iroha` CLI ནང་ `content` ཟེར་སླབ་ཨིན།

### 2. ས་གནས་ཀྱི་ཇོ་བདག་གི་ ID གྲ་སྒྲིག་འབད། {#_2-prepare-local-owner-ids}

NFT ཅིག་མངའ་ཁོངས་ཅིག་གི་ནང་ཚུདཔ་དང་ མངའ་ཁོངས་ཀྱི་ཇོ་བདག་གིས་དེ་ནང་ NFT ཐོ་བཀོད་འབད་ཆོག། ས་གནས་ཞབས་ཏོག་ལེན་མིའི་རྩིས་ཐོ་ལུ་མངའ་ཁོངས་ཅིག་ལེན།

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

ཞབས་ཏོག་ལེན་མིའི་སྒེར་གྱི་ལྡེ་མིག་ཕྱིར་མ་སྟོན་པར་དེ་གི་རྩིས་ཐོའི་ ID བཏོན་ཏེ་ NFT ཐོབ་མི་རྩིས་ཐོ་གཉིས་པ་ཅིག་བཟོ།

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

ཡོངས་འབྲེལ་འདི་གུ་ཧེ་མ་ལས་ལག་ལེན་དཔེ་མཚོན་གཞན་ཅིག་གཡོག་བཀོལ་ཡོད་པ་ཅིན་ `musubi` དང་ `kagami` དེ་ལས་ `account register` བརྡ་བཀོད་ཚུ་གཡོག་མ་བཀོལ་བར་ འགྱུར་ཅན་ཚུ་གི་གནས་གོང་རྐྱངམ་ཅིག་བཀོད།

དབྱེ་རྟགས་ `$` དེ་ NFT ཡིག་རྣམ་གྱི་ཆ་ཤས་ཨིན། མངའ་ཁོངས་དང་གནད་སྡུད་ས་ཁོངས་ཀྱི་མཇུག་རྟགས་ `docs.universal` ཆ་ཚང་བཞག།

### 3. འགོ་ཐོག་ནང་དོན་དང་སྦྲགས་ NFT ཐོ་བཀོད་འབད། {#_3-register-the-nft-with-initial-content}

CLI གིས་ཚད་ལྡན་ནང་འཇུག་ལས་འགོ་ཐོག་གི་ JSON དངོས་པོ་ལྷགཔ་ཨིན། ད་ལྟོའི་འགན་འཁུར་མི་རྩིས་ཐོ་དེ་ཇོ་བདག་ལུ་འགྱུརཝ་ཨིན།

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. ནང་དོན་གྱི་ཆ་སྒྲིག་ཐོ་དུས་མཐུན་བཟོ། {#_4-update-the-content-map}

མེ་ཊ་ཌེ་ཊའི་གནས་གོང་ཚུ་ JSON ཨིན། ལྡེ་མིག་ཅིག་གཞི་སྒྲིག་འབདཝ་ད་ ཐོ་དེ་གཅིག་རྐྱངམ་ཅིག་བཙུགས་ཡང་ན་ཚབ་བཙུགསཔ་ཨིན། NFT ཐོ་ཧྲིལ་བུ་ཚབ་མི་བཙུགས།

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. བདག་དབང་སྤོ་སོར་འབད། {#_5-transfer-ownership}

རྩིས་ཐོའི་ I105 ID ཚད་ལྡན་གཉིས་ཆ་རང་བྱིན། མིང་གཞན་ཅིག་ `--from` ཡང་ན་ `--to` སྦེ་ལག་ལེན་མ་འཐབ་པའི་ཧེ་མ་ དེ་དང་འབྲེལ་མི་རྩིས་ཐོ་ངོས་འཛིན་འབད་དགོ།

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning གནང་བའི་ཁྱབ་ཁོངས

`taira.client.toml` དང་ཁྱོད་ཀྱི་རྩིས་ཐོ་གིས་དེ་ཁར་གླ་ཁར་ལེན་མི་མངའ་ཁོངས་ཅིག་ཡོད་པ་ཅིན་བརྡ་བཀོད་དེ་ཚུ་གིས་ Taira གུ་ཡང་ལཱ་འབདཝ་ཨིན། མངའ་ཁོངས་ཡང་ན་ NFT མ་དབང་མི་རྩིས་ཐོ་ལུ་ ལཱ་དེ་དང་ཏག་ཏག་མཐུན་མི་གནང་བ་ `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` ཡང་ན་ `CanModifyNftMetadata` དགོ།

:::

### 6. གན་རྒྱ་ནང་ NFT ལག་ལེན་འཐབ་ནི {#_6-use-nfts-in-a-contract}

གན་རྒྱ་ལུ་དབང་མི་ལཱ་གི་རྒྱུན་རིམ་ཚུ་ལུ་ Kotodama གིས་རིགས་ངེས་ཅན་གྱི་ NFT ཧོསཊི་འབོད་ནིའི་མཐུན་རྐྱེན་བྱིནམ་ཨིན། དཔེ་འདི་ནང་ NFT ཅིག་ཐོ་བཀོད་འབད་ སྤོ་སོར་འབད་ དེ་གི་ནང་དོན་དུས་མཐུན་བཟོ་སྟེ་བཏོན་བཀོགཔ་ཨིན།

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

གཏན་འཁེལ་བཟོ་མི་རྩིས་ཐོའི་ ID གཉིས་བརྟག་དཔྱད་གནས་གོང་ཨིན། དེ་གཉིས་ CLI གོ་རིམ་ལམ་སྟོན་ནང་གི་ `CURRENT_OWNER` དང་ `NEW_OWNER` མེན། གློག་རིམ་གྱི་གན་རྒྱ་ལུ་རྩིས་ཐོ་ཚུ་ནང་འཇུག་གནས་གོང་སྦེ་ལེན་ཏེ་ [རིག་རྩལ་གན་རྒྱ་ཚུ](./smart-contracts.md) ལྟར་ཕྱོགས་སྒྲིག་ བརྟག་དཔྱད་དང་བཀྲམ་སྤེལ་འབད་ཞིནམ་ལས་གན་རྒྱ་འབོད། གན་རྒྱ་གིས་རྩིས་དེབ་གུ་རང་གི་རྩིས་ཐོ་སྦེ་ལཱ་འབདཝ་ལས་ རྩིས་ཐོ་དེ་ལུ་མངའ་ཁོངས་དང་ NFT གུ་དབང་ཆ་དགོ།

## བདེན་དཔྱད་འབད་ནི {#verify}

NFT ཐད་ཀར་ལྷག་སྟེ་ ཇོ་བདག་སོར་རུང་ནང་དོན་དེ་སྦྲེལ་ཏེ་རང་ཡོདཔ་བདེན་དཔྱད་འབད:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

རྩིས་ཐོ་ཅིག་ལུ་དབང་མི་ NFT ག་ར་འཚོལ་ནི་ལུ་བསྡུ་གསོག་ལུ་ཚགས་མ་རྐྱབ།

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- NFT ID ཨ་རྟག་ར་ `name$domain.dataspace` རྣམ་པ་ཆ་ཚང་སྦེ་བྲིས། ཤེལ་ནང་ `$` གནས་གོང་ལུ་མི་བསྒྱུར་ནི་ལུ་ དེ་འདྲེན་རྟགས་རྐྱང་པའི་ནང་བཙུགས།
- NFT ID གཅིག་རང་ལོག་ཐོ་བཀོད་འབད་མི་ངོས་ལེན་མི་འབད། ས་གནས་ཡོངས་འབྲེལ་གསརཔ་ལག་ལེན་འཐབ་ ཡང་ན་ཐོ་སོ་སོ་ཅིག་ལུ་ ID གསརཔ་གཏན་འཇགས་ཅིག་གདམ།
- མེ་ཊ་ཌེ་ཊ་ཚད་ལྡན་ནང་འཇུག་ལས་ JSON ནུས་ལྡན་སྦེ་བྱིན་དགོ། JSON འདྲེན་རྟགས་མེད་པའི་ཤེལ་གྱི་ཡིག་རྒྱུན་འདི་མེ་ཊ་ཌེ་ཊའི་གནས་གོང་མེན།
- ད་ལྟོའི་ཇོ་བདག་ མེན་པའི་ རྩིས་ཐོ་གཞན་ཅིག་གིས་ མིང་རྟགས་བཀོད་མི་ སྤོ་བཤུད་ཅིག་ལུ་ NFT གི་མངའ་ཁོངས་ལུ་ བདག་དབང་ ཡང་ན་ ངེས་བདེན་གྱི་ `CanTransferNft` ཆོག་ཐམ་གནང་བ་ཅིག་ དགོཔ་ཨིན། `--from` བསྒྱུར་རུང་ མིང་རྟགས་འགོད་མི་ མི་འགྱུར།
- སྤོ་བཤུད་ཀྱིས་ `owned_by` རྐྱངམ་ཅིག་ བསྒྱུརཝ་ཨིན། ཟུར་གནས་གནད་སྡུད་དུས་མཐུན་བཟོ་ནི་དང་ ཐོ་བཀོད་བཏོན་གཏང་ནི་འདི་ མངའ་ཁོངས་ཀྱི་ཇོ་བདག་ ཡང་ན་ NFT དེ་གི་དོན་ལུ་ `CanModifyNftMetadata` ཡང་ན་ `CanUnregisterNft` འཛིན་མི་ རྩིས་ཐོ་ཅིག་ལུ་ ལུསཔ་ཨིན། ཇོ་བདག་གསརཔ་གིས་ དེ་ ཡང་ཅིག་ ཕར་ སྤོ་བཤུད་འབད་ཚུགས།
- Taira གིས་ NFT བསྡུ་གསོག་སྟོངམ་སླར་ལོག་བྱིན་སྲིད། `items: []` འདི་ NFT བཀོད་རྒྱ་ཚུ་མི་ཐོབ་པའི་བདེན་ཁུངས་སྦེ་མ་བརྩི།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ NFT མཉམ་སྦྲེལ་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Kotodama NFT ཧོསཊི་འབོད་ནིའི་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Kotodama NFT འཁོར་རིམ་གྱི་བརྟག་དཔྱད་གནད་སྡུད་ངོ་མ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [གཏན་སྦྱར་ཡོད་པའི་ Git commit ནང་གི་ Kotodama ཡིག་ཆའི་དཔེ་ཚུ་གི་ བརྟག་དཔྱད་](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/dz/blockchain/nfts.md)
- [མེ་ཊ་ཌེ་ཊ](/dz/blockchain/metadata.md)
- [བཀོད་རྒྱ་ཚུ](/dz/blockchain/instructions.md)
- [གནང་བའི་ཊོ་ཀེན](/dz/reference/permissions.md)
