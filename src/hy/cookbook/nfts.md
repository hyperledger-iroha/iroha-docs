---
translation_locale: hy
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## Արդյունք {#outcome}

Զննեք NFT-ի վիճակը Taira-ում, ապա գեներացված տեղային ցանցում գրանցեք, թարմացրեք և փոխանցեք եզակի NFT և հարցումով կարդացեք այն։ Գործընթացն օգտագործում է NFT-ի լրիվ որակավորված `name$domain.dataspace` ID և սեփականատերերի կանոնիկ I105 ID-ներ։

## Նախապայմաններ {#prerequisites}

- `curl`, `jq`, ինչպես նաև `iroha`, `kagami` և `musubi` ընթացիկ երկուական ֆայլերը։
- Միայն ընթերցման մուտք Taira։
- Գրելու գործողությունների համար՝ գեներացված տեղային ցանց [Iroha-ի գործարկում](/hy/get-started/launch-iroha.md) էջից՝ `./localnet/client.toml`-ով և `http://127.0.0.1:8080` հասցեի Torii-ով։

## Քայլեր {#steps}

### 1. Taira-ի հանրային հավաքածուի զննում {#_1-inspect-the-public-taira-collection}

Դատարկ էջը հաջող ընթերցում է. դա նշանակում է, որ հարցված էջում տեսանելի NFT-ներ չկան։

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT-ները եզակի գրառումներ են, ոչ թե թվային մնացորդներ։ Դրանք ունեն ID, մեկ սեփականատեր և JSON արժեքների կոմպակտ արտապատկերում։ Հավաքածուն այդ արտապատկերումն անվանում է `metadata`, իսկ NFT գրառումը և `iroha` CLI-ն՝ `content`։

### 2. Տեղային սեփականատերերի ID-ների նախապատրաստում {#_2-prepare-local-owner-ids}

NFT-ն պատկանում է դոմենի, և դոմենի սեփականատերը կարող է դրանում NFT-ներ գրանցել։ Տեղային կլիենտի հաշվի համար դոմեն ձեռք բերեք՝

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Կլիենտի հաշվի ID-ն ստացեք՝ առանց դրա գաղտնի բանալին բացահայտելու, ապա ստեղծեք երկրորդ հաշիվ, որը կստանա NFT-ն՝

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

Եթե այս ցանցում արդեն գործարկել եք մեկ այլ օրինակ, բաց թողեք `musubi`, `kagami` և `account register` հրամանները և սահմանեք միայն փոփոխականները։

`$` բաժանարարը NFT-ի տեքստային ձևի մաս է։ Պահպանեք ամբողջական `docs.universal` վերջածանցը՝ դոմենով և տվյալների տարածքով։

### 3. NFT-ի գրանցում սկզբնական բովանդակությամբ {#_3-register-the-nft-with-initial-content}

CLI-ն սկզբնական JSON օբյեկտը կարդում է ստանդարտ մուտքից։ Ընթացիկ լիազորող հաշիվը դառնում է սեփականատեր։

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. Բովանդակության դաշտերի թարմացում {#_4-update-the-content-map}

Մետատվյալների արժեքները JSON են։ Բանալու սահմանումն ավելացնում կամ փոխարինում է միայն այդ մեկ գրառումը. այն չի փոխարինում NFT-ի ամբողջ գրառումը։

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. Սեփականության փոխանցում {#_5-transfer-ownership}

Նշեք հաշիվների երկու կանոնիկ I105 ID-ներն էլ։ Այլանունը պետք է լուծվի, նախքան որպես `--from` կամ `--to` օգտագործվելը։

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning Թույլտվությունների սահման

Նույն հրամաններն աշխատում են Taira-ում՝ `taira.client.toml`-ով և դոմենով, որը ձեր հաշիվը վարձակալում է այնտեղ։ Հաշվին, որը դոմենի կամ NFT-ի սեփականատերը չէ, անհրաժեշտ է ճշգրիտ թույլտվություն՝ `CanRegisterNft`, `CanTransferNft`, `CanUnregisterNft` կամ `CanModifyNftMetadata`։

:::

### 6. NFT-ների օգտագործում պայմանագրում {#_6-use-nfts-in-a-contract}

Պայմանագրին պատկանող գործընթացների համար Kotodama-ն տրամադրում է NFT-ի տիպավորված հոսթ-կանչեր։ Այս օրինակը գրանցում է NFT, փոխանցում այն, թարմացնում դրա պարունակությունը և հեռացնում այն՝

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

Հաշիվների երկու ֆիքսված ID-ները թեստային արժեքներ են։ Դրանք CLI-ի քայլերում օգտագործված `CURRENT_OWNER`-ը և `NEW_OWNER`-ը չեն։ Կիրառական պայմանագրի համար հաշիվներն ընդունեք որպես արգումենտներ, ապա պայմանագիրը կոմպիլացրեք, փորձարկեք, տեղակայեք և կանչեք ըստ [Խելացի պայմանագրեր](./smart-contracts.md) էջի։ Պայմանագիրը գործում է որպես մատյանի առանձին հաշիվ, ուստի այդ հաշվին անհրաժեշտ է լիազորություն դոմենի և NFT-ի նկատմամբ։

## Ստուգում {#verify}

Ուղղակիորեն կարդացեք NFT-ն և համոզվեք, որ դրա սեփականատերը փոխվել է, իսկ պարունակությունը մնացել է կցված՝

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

Հաշվին պատկանող բոլոր NFT գրառումները գտնելու համար ֆիլտրեք հավաքածուն՝

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## Խնդիրների լուծում {#troubleshooting}

- NFT-ի ID-ն միշտ գրեք ամբողջական `name$domain.dataspace` ձևով։ Հրամանային թաղանթում այն վերցրեք միակի չակերտների մեջ, որպեսզի `$`-ը չընդլայնվի։
- Նույն NFT ID-ի կրկնակի գրանցումը մերժվում է։ Օգտագործեք նոր տեղային ցանց կամ առանձին գրառման համար ընտրեք նոր կայուն ID։
- Մետատվյալների մուտքը պետք է լինի ստանդարտ մուտքով տրված վավեր JSON։ Shell-ի տողն առանց JSON չակերտների մետատվյալների արժեք չէ։
- Ընթացիկ սեփականատիրոջից տարբեր հաշվի կողմից ստորագրված փոխանցման համար անհրաժեշտ է տիրապետել NFT-ի դոմենին կամ ունենալ ճշգրիտ `CanTransferNft` թույլտվության շնորհում; `--from`-ը փոխելը չի փոխում ստորագրողին։
- Փոխանցումը փոխում է միայն `owned_by`-ը։ Մետատվյալների թարմացումները և գրանցումից հանելը մնում են դոմենի սեփականատիրոջ կամ այն հաշվի իրավասության ներքո, որն այդ NFT-ի համար ունի `CanModifyNftMetadata` կամ `CanUnregisterNft`; նոր սեփականատերը կարող է այն հետագայում փոխանցել այլ հաշվի։
- Taira-ն կարող է վերադարձնել NFT-ի դատարկ հավաքածու։ `items: []`-ը մի համարեք ապացույց, որ NFT-ի հրահանգները հասանելի չեն։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [NFT-ի ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [Kotodama-ի NFT հոսթ-կանչերի թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [Kotodama-ում NFT-ի կենսացիկլի ճշգրիտ թեստային տվյալները ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [Kotodama-ի փաստաթղթերի օրինակների թեստերը ամրագրված commit-ում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/hy/blockchain/nfts.md)
- [Մետատվյալներ](/hy/blockchain/metadata.md)
- [Հրահանգներ](/hy/blockchain/instructions.md)
- [Թույլտվության թոքեններ](/hy/reference/permissions.md)
