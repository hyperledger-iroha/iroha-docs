---
translation_locale: hy
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/hy/reference/binaries.md)

Iroha-ի NFT-ն մատյանի եզակի օբյեկտ է՝ մեկ սեփականատիրոջով։ NFT-ներն օգտագործեք, երբ գրառմանն անհրաժեշտ են իր սեփական ինքնությունը, մետատվյալները, կենսացիկլի իրադարձությունները և սեփականության փոխանցման կանոնները, բայց թվային մնացորդ պետք չէ։

Ի տարբերություն թվային [ակտիվի](/hy/blockchain/assets.md)՝ NFT-ն չունի ճշգրտություն, թողարկելիություն կամ առանձին հաշիվների քանակներ։ NFT-ն գոյություն ունի որպես մեկ գրանցված օբյեկտ, և սեփականությունը հաշվառվում է հենց այդ օբյեկտում։

## Կառուցվածք {#structure}

Գրանցված `Nft`-ն պարունակում է՝

- `id`՝ `NftId`
- `content`՝ NFT-ն նկարագրող մետատվյալներ
- `owned_by`՝ NFT-ին տիրապետող հաշիվը

`content` դաշտը `Metadata` քարտեզ է։ Պահեք այն կարճ. դրանում գրեք նկարագրական դաշտեր, կայուն հղումներ, հեշեր, URI-ներ կամ SoraFS ուղիներ։ Մեծ փաստաթղթերը, մեդիան կամ հավելվածի հաճախ փոփոխվող վիճակը պահեք շղթայից դուրս, իսկ NFT-ում թողեք միայն ստուգելի հղում։

## Փորձարկում Taira-ում {#try-it-on-taira}

Ստուգեք՝ արդյոք Taira փորձարկման հանրային ցանցում ներկայումս կան NFT գրառումներ՝

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

Գործող OpenAPI փաստաթղթում ստուգեք հանգույցի տրամադրած NFT երթուղիները՝

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

Փորձարկման հանրային ցանցում `items` դատարկ զանգվածը վավեր պատասխան է։ Այն նշանակում է, որ ընթացիկ էջում NFT-ներ չկան, ոչ թե որ NFT հրահանգներն անհասանելի են։

## NFT ID {#nft-ids}

`NftId`-ն ունի հետևյալ տեքստային ձևը՝

```text
name$domain
name$domain.dataspace
```

Օրինակ՝ `badge$docs.universal`-ը նույնացնում է `badge` NFT-ն `docs.universal` դոմենում։ Եթե տվյալների տարածքը բաց է թողնված, վերլուծիչն օգտագործում է `universal` տվյալների տարածքը, ուստի `badge$docs`-ը դառնում է `badge$docs.universal`։

NFT-ի ID-ների համար օգտագործեք կայուն անուններ։ ID-ն օբյեկտի ինքնությունն է, որն օգտագործում են հրահանգները, հարցումները, թույլտվությունները, իրադարձությունների ֆիլտրերը և հավելվածների հղումները։

## Կենսացիկլ {#lifecycle}

NFT-ի կենսացիկլի գործողություններն օգտագործում են Iroha-ի հատուկ հրահանգներ՝

- [`Register`](/hy/blockchain/instructions.md#un-register)-ը ստեղծում է NFT-ն սկզբնական `content`-ով։ Սեփականատեր է դառնում ստորագրող հաշիվը։
- [`Unregister`](/hy/blockchain/instructions.md#un-register)-ը հեռացնում է NFT-ն։
- [`Transfer`](/hy/blockchain/instructions.md#transfer)-ը փոխում է `owned_by`-ը։
- [`SetKeyValue`-ն և `RemoveKeyValue`-ն](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue) թարմացնում են NFT-ի մետատվյալները։

## Տեղային փորձարկում {#try-it-locally}

Այս օրինակները ենթադրում են, որ դուք գործարկել եք տեղային ցանց և ունեք [CLI-ի ուղեցույցից](/hy/get-started/operate-iroha-via-cli.md) գեներացված կլիենտի կազմաձևումը։ Գործարք ուղարկող հրամաններում միջնորդավճարը վճարողը նշվում է `--fee-payer authority`-ով՝

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

Ստեղծված տեղային ցանցն իր հաճախորդի համար հավելվածի տիրույթ չի գրանցում։ `NFT_DOMAIN`-ը սահմանեք որպես տիրույթ, որը պատկանում է ստորագրող հաշվին, կամ որի համար այն ունի `CanRegisterNft` իրավունք։ Այն ստեղծելու համար օգտագործեք [Տիրույթներ](/hy/blockchain/domains.md#registration) բաժնում նկարագրված դեկլարատիվ `app alias setup plan` և `app alias setup apply` հոսքը։

Գրանցեք NFT։ Գրանցումը սկզբնական բովանդակության JSON-ը կարդում է ստանդարտ մուտքից՝

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

Ուղղակիորեն դիտեք NFT-ն, ապա թվարկեք բոլոր NFT-ները՝

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

Ավելացրեք մետատվյալների բանալի և նորից կարդացեք NFT-ն՝

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

Հեռացրեք մետատվյալների բանալին՝

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

Ըստ ցանկության փոխանցեք NFT-ն։ Ընթացիկ սեփականատիրոջը `owned_by`-ից կարդալու համար օգտագործեք `ledger nft get`, իսկ ստացող հաշվի ID-ն գտնելու համար՝ `account list --all`։

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

Քայլերն ավարտելուց հետո հեռացրեք օրինակի NFT-ն։ NFT-ի դոմենի սեփականատերը կարող է հեռացնել այն, նույնիսկ եթե այն փոխանցվել է մեկ այլ հաշվի՝

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## Հարցումներ և իրադարձություններ {#queries-and-events}

Օգտագործեք [`FindNfts`](/hy/reference/queries.md#assets-nfts-and-rwas)-ը՝ NFT-ները թվարկելու, [`FindNftById`](/hy/reference/queries.md#assets-nfts-and-rwas)-ն՝ մեկը կարդալու, և [`FindNftsByAccountId`](/hy/reference/queries.md#assets-nfts-and-rwas)-ն՝ հաշվին պատկանող NFT-ները թվարկելու համար։

NFT-ի գրանցումը, հեռացումը, փոխանցումը և մետատվյալների թարմացումները հրապարակում են NFT տվյալների իրադարձություններ։ Մատյանի փոփոխություններին բաժանորդագրվելիս կամ NFT-ի կենսացիկլի իրադարձություններին արձագանքող տրիգերներ կառուցելիս օգտագործեք `Nft` տվյալների իրադարձությունների ֆիլտրը։

## Թույլտվություններ {#permissions}

Դոմենի սեփականատերը վերահսկում է դրանում գտնվող NFT-ները։ NFT-ի սեփականատերը կարող է փոխանցել այն, բայց առանց թոքենի չի կարող փոխել դրա պարունակությունը կամ հեռացնել այն՝

| Գործողություն | Ով կարող է կատարել լռելյայն | Թոքեն այլ հաշվի համար |
| --- | --- | --- |
| NFT-ի գրանցում | Դոմենի սեփականատեր | `CanRegisterNft` |
| NFT-ի գրանցումից հանում | Դոմենի սեփականատեր | `CanUnregisterNft` |
| NFT-ի փոխանցում | NFT-ի կամ դոմենի սեփականատեր | `CanTransferNft` |
| NFT-ի պարունակության փոփոխում | Դոմենի սեփականատեր | `CanModifyNftMetadata` |

Այս կանոնները կիրառում է ցանցի [կատարիչը](/hy/blockchain/permissions.md#runtime-validators), ուստի ցանցը կարող է հարմարեցնել լիազորումը՝ թարմացնելով այն։ Լռելյայն թոքենների ցանկը տե՛ս [Թույլտվության թոքեններ](/hy/reference/permissions.md) էջում։

## NFT-ների վաճառք {#selling-nfts}

Պարզ փոխանցումը վճար չի գանձում։ Տվյալների մոդելն ունի նաև ֆիքսված գնով վաճառք. վաճառողն առաջարկում է NFT-ն որոշակի գնով, իսկ գնորդը մեկ քայլով վճարում է և ստանում այն։ Լռելյայն կատարիչը մերժում է այս հրահանգները։ Տե՛ս [NFT-ի վաճառքի առաջարկներ](/hy/blockchain/financial-instruments.md#nft-offers)։

## Երբ ընտրել NFT-ներ {#choosing-nfts}

NFT-ն օգտագործեք այն գրառումների համար, որոնց եզակիությունն ու սեփականությունը կարևոր են՝

- հավաստագրեր, կրծքանշաններ, լիցենզիաներ և հավաստումներ
- անդամության կամ մուտքի գրառումներ
- ինքնությանը կապված կամ հաշվին պատկանող հավելվածային գրառումներ
- հղումներ արտաշղթայական մեդիային, փաստաթղթերին կամ մանիֆեստներին

Փոխարինելի մնացորդների համար օգտագործեք թվային ակտիվ, իսկ երբ տվյալները պարզապես մատյանի գոյություն ունեցող օբյեկտի կարճ հատկանիշ են, օգտագործեք սովորական [մետատվյալներ](/hy/blockchain/metadata.md)։

Տե՛ս նաև՝

- [Ակտիվներ](/hy/blockchain/assets.md)
- [Մետատվյալներ](/hy/blockchain/metadata.md)
- [Հրահանգներ](/hy/blockchain/instructions.md)
- [Հարցումներ](/hy/blockchain/queries.md)
