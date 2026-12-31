---
translation_locale: dz
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/dz/reference/binaries.md)

Iroha གི་ NFT འདི་ ཇོ་བདག་གཅིག་ཡོད་པའི་རྩིས་དེབ་ཀྱི་དངོས་པོ་གཞན་དང་མ་འདྲཝ་ཅིག་ཨིན། ཐོ་ཅིག་ལུ་རང་གི་ངོ་རྟགས་དང་ མེ་ཊ་ཌེ་ཊ་ འཁོར་རིམ་གྱི་འབྱུང་རྐྱེན་དང་བདག་དབང་སྤོ་སོར་འབད་ཐངས་དགོ་རུང་ ཨང་གྲངས་ཀྱི་ལྷག་ལུས་མ་དགོ་པ་ཅིན་ NFT ལག་ལེན་འཐབ།

ཨང་གྲངས་ཅན་ [རྒྱུ་དངོས](/dz/blockchain/assets.md) དང་མ་འདྲཝ་སྦེ་ NFT ཅིག་ལུ་ཨང་གྲངས་ཞིབ་ཚད་དང་ གསར་བཏོན་འབད་ཆོག་མིན་དང་རྩིས་ཐོ་རེ་རེའི་འབོར་ཚད་ཚུ་མེད། NFT འདི་ཐོ་བཀོད་འབད་མི་དངོས་པོ་གཅིག་སྦེ་གནསཔ་ཨིནམ་དང་ བདག་དབང་འདི་དངོས་པོ་དེ་གུ་ར་ཐད་ཀར་དུ་རྗེས་འཚོལ་འབདཝ་ཨིན།

## བཀོད་རིས {#structure}

ཐོ་བཀོད་འབད་མི་ `Nft` ཅིག་ནང་འདི་ཚུ་ཚུདཔ་ཨིན:

- `id`: `NftId` ཅིག
- `content`: NFT གི་སྐོར་ལས་འགྲེལ་བཤད་འབད་མི་མེ་ཊ་ཌེ་ཊ
- `owned_by`: NFT གི་བདག་དབང་འཆང་མི་རྩིས་ཐོ

`content` ས་སྒོ་འདི་ `Metadata` སྦྲེལ་ཐོ་ཅིག་ཨིན། དེ་ནང་འགྲེལ་བཤད་ཀྱི་ས་སྒོ་དང་ གཞི་བསྟུན་བརྟན་ཏོག་ཏོ་ ཧེཤ་ URI ཡང་ན་ SoraFS གི་ལམ་ཚུ་གསོག་འཇོག་འབད་དེ་བསྡུས་ཏེ་བཞག། ཡིག་ཆ་སྦོམ་དང་ བརྡ་བརྒྱུད་ཡིག་སྣོད་ཡང་ན་འཕྲལ་འཕྲལ་ར་འགྱུར་མི་གློག་རིམ་གྱི་གནས་སྟངས་ཚུ་སྡེབ་ཐག་ཕྱི་ཁར་གསོག་འཇོག་འབད་དེ་ NFT གུ་ཞིབ་དཔྱད་འབད་བཏུབ་པའི་གཞི་བསྟུན་ཅིག་རྐྱངམ་ཅིག་བཞག།

## Taira གུ་ཚོད་བལྟ་ནི {#try-it-on-taira}

མི་མང་གི་ Taira བརྟག་དཔྱད་ཡོངས་འབྲེལ་གུ་ད་ལྟོ་ NFT ཐོ་ཡོད་མེད་ཞིབ་དཔྱད་འབད:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

མཐུད་མཚམས་ཀྱིས་སྤྲོད་མི་ NFT ལམ་ཁ་ཚུ་ད་ལྟོ་ལག་ལེན་ནང་ཡོད་མི་ OpenAPI ཡིག་ཆ་ནང་ཞིབ་དཔྱད་འབད:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

མི་མང་གི་བརྟག་དཔྱད་ཡོངས་འབྲེལ་གུ་ `items` ཨེ་རེ་སྟོངམ་ཅིག་ཡང་ལན་གསལ་ཆ་གནས་ཅན་ཅིག་ཨིན། དེ་གིས་ད་ལྟོའི་ཤོག་ལེབ་ནང་ NFT མེདཔ་སྟོནམ་ཨིན། NFT བཀོད་རྒྱ་ཚུ་ལག་ལེན་འཐབ་མ་བཏུབ་ཨིནམ་སྟོནམ་མེན།

## NFT ID {#nft-ids}

`NftId` གིས་ཡི་གུའི་བཟོ་རྣམ་འདི་ལག་ལེན་འཐབ་ཨིན:

```text
name$domain
name$domain.dataspace
```

དཔེར་ན་ `badge$docs.universal` གིས་ `docs.universal` མངའ་ཁོངས་ནང་གི་ `badge` NFT ངོས་འཛིན་འབདཝ་ཨིན། གནད་སྡུད་ས་ཁོངས་མ་བཀོད་པ་ཅིན་ དབྱེ་དཔྱད་ཆས་ཀྱིས་ `universal` གནད་སྡུད་ས་ཁོངས་ལག་ལེན་འཐབ་ནི་དེ་གིས་ `badge$docs` འདི་ `badge$docs.universal` སྦེ་ངོས་འཛིན་འབདཝ་ཨིན།

NFT ID ལུ་མིང་བརྟན་ཏོག་ཏོ་ལག་ལེན་འཐབ། ID འདི་ བཀོད་རྒྱ་དང་ འདྲི་དཔྱད་ གནང་བ་ འབྱུང་རྐྱེན་གྱི་ཚགས་མ་དང་གློག་རིམ་གྱི་གཞི་བསྟུན་ཚུ་གིས་ལག་ལེན་འཐབ་མི་དངོས་པོའི་ངོ་རྟགས་ཨིན།

## འཁོར་རིམ {#lifecycle}

NFT གི་འཁོར་རིམ་གྱི་བྱ་སྒོ་ཚུ་ལུ་ Iroha གི་དམིགས་བསལ་བཀོད་རྒྱ་ཚུ་ལག་ལེན་འཐབ་ཨིན:

- [`Register`](/dz/blockchain/instructions.md#un-register) གིས་འགོ་ཐོག་གི་ `content` དང་བཅསཔ་སྦེ་ NFT བཟོཝ་ཨིན། མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་འདི་ཇོ་བདག་ལུ་འགྱུརཝ་ཨིན།
- [`Unregister`](/dz/blockchain/instructions.md#un-register) གིས་ NFT ཐོ་ལས་བཏོནམ་ཨིན།
- [`Transfer`](/dz/blockchain/instructions.md#transfer) གིས་ `owned_by` སོརཝ་ཨིན།
- [`SetKeyValue` དང་ `RemoveKeyValue`](/dz/blockchain/instructions.md#setkeyvalue-removekeyvalue) གིས་ NFT གི་མེ་ཊ་ཌེ་ཊ་དུས་མཐུན་བཟོཝ་ཨིན།

## རང་གི་འཕྲུལ་ཆས་གུ་ཚོད་བལྟ་ནི {#try-it-locally}

དཔེ་མཚོན་འདི་ཚུ་ནང་ ཁྱོད་ཀྱིས་ས་གནས་ཡོངས་འབྲེལ་ཅིག་འགོ་བཙུགས་ཚར་ཡོདཔ་དང་ [CLI ལམ་སྟོན](/dz/get-started/operate-iroha-via-cli.md) ལས་བཟོ་མི་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ཡོདཔ་སྦེ་ཆ་བཞག་སྟེ་ཡོད། ཚོང་འབྲེལ་ཕུལ་མི་བརྡ་བཀོད་ཚུ་ནང་ `--fee-payer authority` གིས་འཐུས་སྤྲོད་མི་ག་ཨིན་ན་བཀོདཔ་ཨིན།

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

བཟོ་པའི་ཉེ་གནས་དྲ་ལམ་ཅིག་གིས་ རང་གི་མཁོ་མངགས་པའི་དོན་ལུ་གློག་རིམ་མངའ་ཁོངས་ག་ནི་ཡང་ཐོ་བཀོད་མི་འབད། `NFT_DOMAIN` འདི་ མིང་རྟགས་བཀོད་པའི་རྩིས་ཐོ་གིས་བདག་དབང་འཛིན་པའི་མངའ་ཁོངས་ཅིག་ཡང་ན་ དེ་ལུ་ `CanRegisterNft` གནང་བ་ཡོད་པའི་མངའ་ཁོངས་ཅིག་ལུ་བཀོད། མངའ་ཁོངས་ཅིག་བཟོ་ནི་ལུ་ [མངའ་ཁོངས་ཚུ](/dz/blockchain/domains.md#registration) ནང་བཤད་པའི་ གསལ་བཀོད་ཐོག་གི་ `app alias setup plan` དང་ `app alias setup apply` ལས་རིམ་ལག་ལེན་འཐབ།

NFT ཅིག་ཐོ་བཀོད་འབད། ཐོ་བཀོད་འབདཝ་ད་འགོ་ཐོག་ནང་དོན་གྱི་ JSON འདི་ཚད་ལྡན་ནང་འཇུག་ལས་ལྷགཔ་ཨིན:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

NFT འདི་ཐད་ཀར་དུ་ཞིབ་དཔྱད་འབད། དེ་ལས་ NFT ག་ར་གི་ཐོ་བཏོན།

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

མེ་ཊ་ཌེ་ཊའི་ལྡེ་མིག་ཅིག་ཁ་སྐོང་རྐྱབ་སྟེ་ NFT ལོག་ལྷག:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

མེ་ཊ་ཌེ་ཊའི་ལྡེ་མིག་དེ་བཏོན་བཀོག:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

དགོ་ན་ NFT སྤོ་བཤུད་འབད། ད་ལྟོའི་ཇོ་བདག་ `owned_by` ལས་ལྷག་ནི་ལུ་ `ledger nft get` དང་ དམིགས་གཏད་རྩིས་ཐོའི་ངོ་རྟགས་འཚོལ་ནི་ལུ་ `account list --all` ལག་ལེན་འཐབ།

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

རིམ་པ་ཚུ་མཇུག་བསྡུ་ཞིནམ་ལས་དཔེ་མཚོན་གྱི་ NFT འདི་བཏོན་བཀོག། རྩིས་ཐོ་གཞན་ཅིག་ལུ་སྤོ་སོར་འབད་ཚར་རུང་ NFT གི་མངའ་ཁོངས་ཀྱི་ཇོ་བདག་གིས་དེ་བཏོན་བཀོག་ཚུགས།

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## འདྲི་དཔྱད་དང་འབྱུང་རྐྱེན {#queries-and-events}

NFT གི་ཐོ་བཏོན་ནི་ལུ་ [`FindNfts`](/dz/reference/queries.md#assets-nfts-and-rwas) དང་ གཅིག་ལྷག་ནི་ལུ་ [`FindNftById`](/dz/reference/queries.md#assets-nfts-and-rwas) དེ་ལས་རྩིས་ཐོ་ཅིག་གིས་བདག་དབང་འཛིན་མི་ NFT གི་ཐོ་བཏོན་ནི་ལུ་ [`FindNftsByAccountId`](/dz/reference/queries.md#assets-nfts-and-rwas) ལག་ལེན་འཐབ།

NFT ཐོ་བཀོད་འབདཝ་དང་ བཏོན་བཀོགཔ་ སྤོ་སོར་འབདཝ་དང་མེ་ཊ་ཌེ་ཊ་དུས་མཐུན་བཟོཝ་ད་ NFT གི་གནད་སྡུད་འབྱུང་རྐྱེན་ཚུ་བཏོནམ་ཨིན། རྩིས་དེབ་ཀྱི་བསྒྱུར་བཅོས་ཚུ་ཐོབ་ནིའི་ཐོ་བཀོད་འབདཝ་ད་ཡང་ན་ NFT གི་འཁོར་རིམ་གྱི་འབྱུང་རྐྱེན་ཚུ་ལུ་ངོས་ལན་འབད་མི་སྐུལ་རྟེན་བཟོཝ་ད་ `Nft` གནད་སྡུད་འབྱུང་རྐྱེན་གྱི་ཚགས་མ་ལག་ལེན་འཐབ།

## གནང་བ་ཚུ {#permissions}

མངའ་ཁོངས་ཀྱི་ཇོ་བདག་གིས་དེ་ནང་ཡོད་མི་ NFT ཚུ་ཚད་འཛིན་འབདཝ་ཨིན། NFT ཅིག་གི་ཇོ་བདག་གིས་དེ་སྤོ་སོར་འབད་ཚུགས་རུང་ ཊོ་ཀེན་མེད་པར་དེ་གི་ནང་དོན་སོར་ནི་དང་དེ་བཏོན་བཀོག་ནི་མི་འོང་།

| བྱ་བ | སྔོན་སྒྲིག་ལུ་ག་གིས་འབད་ཚུགས་ག། | རྩིས་ཐོ་གཞན་གྱི་དོན་ལུ་ཊོ་ཀེན |
| --- | --- | --- |
| NFT ཐོ་བཀོད་འབད་ནི | མངའ་ཁོངས་ཀྱི་ཇོ་བདག | `CanRegisterNft` |
| NFT ཐོ་ལས་བཏོན་ནི | མངའ་ཁོངས་ཀྱི་ཇོ་བདག | `CanUnregisterNft` |
| NFT སྤོ་སོར་འབད་ནི | NFT གི་ཇོ་བདག་ཡང་ན་མངའ་ཁོངས་ཀྱི་ཇོ་བདག | `CanTransferNft` |
| NFT གི་ནང་དོན་སོར་ནི | མངའ་ཁོངས་ཀྱི་ཇོ་བདག | `CanModifyNftMetadata` |

ཡོངས་འབྲེལ་གྱི་ [ལག་བསྟར་འབད་མི](/dz/blockchain/permissions.md#runtime-validators) གིས་ལམ་ལུགས་འདི་ཚུ་ལུ་གནས་བཅུགཔ་ལས་ ཡོངས་འབྲེལ་གྱིས་དེ་གི་རིམ་པ་ཡར་སེང་འབད་དེ་དབང་ཚད་སྤྲོད་ཐངས་རང་མཁོ་དང་བསྟུན་ཏེ་སོར་ཚུགས། སྔོན་སྒྲིག་ཊོ་ཀེན་གྱི་ཐོ་ལུ་བལྟ་ནིའི་དོན་ལུ་ [གནང་བའི་ཊོ་ཀེན](/dz/reference/permissions.md) ལུ་བལྟ།

## NFT བཙོང་ནི {#selling-nfts}

སྤྱིར་བཏང་གི་སྤོ་སོར་ཅིག་གིས་དངུལ་བསྡུ་ལེན་མི་འབད། གནད་སྡུད་དཔེ་གཞི་ནང་གོང་ཚད་གཏན་འཁེལ་སྦེ་བཙོང་ནི་ཡང་ཡོད། བཙོང་མི་གིས་ NFT ཅིག་གོང་ཚད་བཀོད་དེ་བཙོང་ནིའི་གྲོས་འཆར་ཕུལཝ་དང་ ཉོ་མི་གིས་རིམ་པ་གཅིག་ནང་དངུལ་སྤྲོདཔ་དང་ཅིག་ཁར་དེ་ཐོབ་ཨིན། སྔོན་སྒྲིག་ལག་བསྟར་འབད་མི་གིས་བཀོད་རྒྱ་འདི་ཚུ་ངོས་ལེན་མི་འབད། [NFT བཙོང་ནིའི་གྲོས་འཆར](/dz/blockchain/financial-instruments.md#nft-offers) ལུ་བལྟ།

## NFT གདམ་ཁ་རྐྱབ་ནི {#choosing-nfts}

གཞན་དང་མ་འདྲ་ནི་དང་བདག་དབང་ཁག་ཆེ་མི་ཐོ་ཚུ་ལུ་ NFT ལག་ལེན་འཐབ:

- ལག་ཁྱེར་དང་ རྟགས་མ་ ཆོག་ཐམ་དང་ངེས་གཏན་དཔང་ཡིག
- འཐུས་མི་ཡང་ན་འཛུལ་སྤྱོད་ཀྱི་ཐོ
- ངོ་རྟགས་དང་སྦྲེལ་མི་ཡང་ན་རྩིས་ཐོ་གིས་བདག་དབང་འཆང་མི་གློག་རིམ་གྱི་ཐོ
- སྡེབ་ཐག་ཕྱིའི་བརྡ་བརྒྱུད་ཡིག་སྣོད་དང་ ཡིག་ཆ་ཡང་ན་ཁ་གསལ་ཡིག་སྣོད་ཚུ་ལུ་གཞི་བསྟུན

ཕན་ཚུན་བརྗེ་སོར་འབད་བཏུབ་པའི་ལྷག་ལུས་ལུ་ ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་ལག་ལེན་འཐབ། གནད་སྡུད་འདི་ཧེ་མ་ལས་ཡོད་པའི་རྩིས་དེབ་ཀྱི་དངོས་པོ་ཅིག་གི་ཁྱད་ཆོས་ཆུང་ཀུ་ཅིག་རྐྱངམ་ཅིག་ཨིན་པ་ཅིན་ [མེ་ཊ་ཌེ་ཊ](/dz/blockchain/metadata.md) སྤྱིར་བཏང་ལག་ལེན་འཐབ།

འདི་ཚུ་ལུ་ཡང་བལྟ:

- [རྒྱུ་དངོས་ཚུ](/dz/blockchain/assets.md)
- [མེ་ཊ་ཌེ་ཊ](/dz/blockchain/metadata.md)
- [བཀོད་རྒྱ་ཚུ](/dz/blockchain/instructions.md)
- [འདྲི་དཔྱད་ཚུ](/dz/blockchain/queries.md)
