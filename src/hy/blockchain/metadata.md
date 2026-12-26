---
translation_locale: hy
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Մետատվյալներ {#metadata}

Մետատվյալները մատյանի օբյեկտներին կցված, ստուգվող բանալի-արժեք քարտեզ են։ Բանալիները `Name` արժեքներ են, իսկ արժեքները՝ JSON (`Json`) բովանդակություն։

Մետատվյալներ կարող են ունենալ հետևյալ օբյեկտները՝

- դոմենները
- հաշիվները
- ակտիվների մնացորդներ
- ակտիվների սահմանումները
- NFT
- RWA
- տրիգերները
- գործարքները

Մետատվյալներն օգտագործեք նկարագրական կամ ինդեքսավորման փոքր դաշտերի համար, որոնց տեղը մատյանի վիճակն է։ Մեծ բովանդակությունը պետք է պահել WSV-ից դուրս և հղվել դրան դայջեստով, URI-ով կամ SoraFS ուղիով։

Մետատվյալների, ակտիվների, NFT-ների, RWA-ների և արտաշղթայական պահոցի միջև ընտրություն կատարելու ցուցումները տե՛ս [Մետատվյալների և մատյանում պահպանման տարբերակներ](/hy/guide/configure/metadata-and-store-assets.md) էջում։

## Փորձարկում Taira-ում {#try-it-on-taira}

Մետատվյալները տեսանելի են ռեսուրսների սովորական ընթերցումներում։ Այս հրամանը ցուցադրում է Taira-ի ակտիվների այն սահմանումները, որոնք ներկայումս մետատվյալներ ունեն՝

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Նույն սխեման օգտագործեք դոմենների և հաշիվների համար՝

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Դատարկ արդյունքը համարեք վավեր։ Այն նշանակում է, որ Taira-ի օբյեկտների ընթացիկ էջը մետատվյալներ չի պարունակում, ոչ թե որ վերջնակետը ձախողվել է։

## Մետատվյալների թարմացում {#updating-metadata}

Մետատվյալները փոխվում են Iroha-ի հատուկ հրահանգներով՝

- [`SetKeyValue`](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue)-ն ավելացնում կամ փոխարինում է բանալին
- [`RemoveKeyValue`](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue)-ն հեռացնում է բանալին

Երկուսն էլ գործում են դոմենների, հաշիվների, ակտիվների սահմանումների, NFT-ների, RWA-ների և տրիգերների համար։ Ակտիվի մնացորդն ունի իր սեփական զույգը՝ `SetAssetKeyValue` և `RemoveAssetKeyValue`։ Գործարքի մետատվյալները ստորագրված գործարքի մաս են և հետագայում չեն կարող փոխվել։

Մետատվյալների արժեքները գործարքում լռելյայն կարող են ունենալ մինչև 8 ներդրված մակարդակ։ Սահմանաչափը սահմանում է շղթայում պահվող `max_metadata_depth` պարամետրը։ Հաշվի որոշ բանալիներ պահուստավորված են հենց մատյանի համար, օրինակ՝ այն բանալին, որը պահում է ակտիվների փոխանցման վերահսկման կարգավորումները, և դրանցում գրելու փորձը մերժվում է։

Գործարքն ուղարկող լիազորող հաշիվը պետք է ունենա այն թույլտվությունը, որը պահանջում է կատարման միջավայրի ակտիվ վավերացնողը։ Լռելյայն թույլտվությունների համար տե՛ս [Թույլտվության թոքեններ](/hy/reference/permissions.md)։

## JSON մուտք CLI-ի համար {#json-input-for-the-cli}

`meta set`-ը արժեքը կարդում է ստանդարտ մուտքից և ընդունում այն միայն որպես կանոնիկ JSON՝

- օբյեկտի բանալիները դասավորված են այբբենական կարգով
- մասերի միջև բացատներ կամ տողադարձեր չկան
- արժեքից հետո տողադարձ չկա

Հակառակ դեպքում հրամանը կանգ է առնում `Json payload is valid but not in canonical lexical form` սխալով։ `echo`-ի փոխարեն օգտագործեք `printf`, քանի որ `echo`-ն ավելացնում է տողադարձ։ `jq -cSj .`-ը փոխակերպում է գոյություն ունեցող JSON ֆայլերի մեծ մասը՝

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

Նույն կանոնը կիրառվում է թույլտվության `payload`-ի նկատմամբ։ Դրան շրջապատող JSON-ը կարող է ունենալ բացատներ և տողադարձեր։

## Իրադարձություններ {#events}

Մետատվյալների փոփոխության ժամանակ հրապարակվում են տվյալների իրադարձություններ։ Իրադարձության ընդհանուր բովանդակությունը `MetadataChanged<Id>`-ն է՝

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

Իրադարձությունը `MetadataInserted` է, երբ բանալի է ավելացվում կամ փոխարինվում, և `MetadataRemoved`, երբ այն ջնջվում է։

Օգտագործեք [տվյալների իրադարձությունների ֆիլտրերը](/hy/blockchain/filters.md#data-event-filters)՝ բաժանորդագրվելու միայն օբյեկտի այն տեսակի կամ այն ID-ի մետատվյալների իրադարձություններին, որոնք կարևոր են ինտեգրման համար։

## Հարցումներ {#queries}

Մետատվյալները վերադարձվում են որպես հարցված օբյեկտի մաս։ Օրինակ՝ օգտագործեք [`FindAccountById`](/hy/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/hy/reference/queries.md#domains-and-peers) կամ [`FindAssetDefinitionById`](/hy/reference/queries.md#assets-nfts-and-rwas)։ NFT-ների համար օգտագործեք [`FindNfts`](/hy/reference/queries.md#assets-nfts-and-rwas) կամ [`FindNftsByAccountId`](/hy/reference/queries.md#assets-nfts-and-rwas), իսկ RWA լոտերի համար՝ [`FindRwas`](/hy/reference/queries.md#assets-nfts-and-rwas)։ Ապա կարդացեք օբյեկտի մետատվյալների դաշտը։ NFT հարցումների պատասխաններում NFT-ի `content` քարտեզը ներկայացվում է որպես գրառման մետատվյալներ։

Մետատվյալների բանալիները մատյանի վիճակի մաս են, ուստի պահեք դրանք կայուն և հավելվածի տարբերակների հաճախակի փոփոխությունները մի կոդավորեք բանալու անվան մեջ, երբ JSON արժեքը կարող է այդ տարբերակը բացահայտ պարունակել։
