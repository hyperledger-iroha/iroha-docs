---
translation_locale: hy
translation_source: /blockchain/assets.md
translation_source_hash: 2ed64cf36a3d8b4ba0fbe7523de6954ab76aac2f30f2632842430af44583defe
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Ակտիվներ {#assets}

Iroha-ի ակտիվը հաշվում պահվող թվային մնացորդ է։ Յուրաքանչյուր կոնկրետ մնացորդ մատնանշում է `AssetDefinition`, և սահմանումը նկարագրում է, թե ինչպես կարելի է այդ ակտիվն անվանել, թողարկել, ցուցադրել և բաժանել։

## Ակտիվի սահմանում {#asset-definition}

`AssetDefinition`-ը պարունակում է՝

- `id`՝ ակտիվի սահմանման կանոնիկ հասցեն
- `name`՝ ցուցադրվող ընթեռնելի անուն
- `description`՝ ոչ պարտադիր ընթեռնելի նկարագրություն
- `alias`՝ ոչ պարտադիր այլանուն `<name>#<domain>.<dataspace>` կամ `<name>#<dataspace>` ձևով
- `spec`՝ մնացորդների թվային ճշգրտությունը և սահմանափակումները
- `mintable`՝ թողարկելիության քաղաքականությունը
- `logo`՝ ոչ պարտադիր `SoraFS` URI
- `metadata`՝ կամայական բանալի-արժեք մետատվյալներ
- `balance_scope_policy`՝ մնացորդները գլոբա՞լ են, թե՞ սահմանափակված տվյալների տարածքով
- `owning_domain`՝ դոմենը, որին պատկանում է սահմանումը, եթե այդպիսին կա
- `owned_by`՝ հաշիվը, որը գրանցել է սահմանումը կամ տիրապետում է դրան
- `total_quantity`՝ թողարկված ընդհանուր քանակը
- `confidential_policy`՝ ակտիվի քողարկված գործողությունների քաղաքականությունը

Ակտիվների սահմանումների ID-ները կանոնիկ անթափանց հասցեներ են։ Երբ սահմանումը կառուցվում է դոմենից և անունից, Iroha-ն կարող է պահել այդ դոմեն/անուն ներկայացումը UX-ի և հարցումների համար, սակայն կանոնիկ տեքստային ձևը գեներացված հասցեն է։

## Ակտիվի մնացորդ {#asset-balance}

`Asset`-ը պարունակում է՝

- `id`՝ `AssetId`, որը միավորում է ակտիվի սահմանումը, տիրապետող հաշիվը և մնացորդի ոչ պարտադիր շրջանակը
- `value`՝ `Quantity` տիպի մնացորդ, որը չի կարող բացասական լինել

Տիրապետող հաշիվը կանոնիկ է և դոմեն չի պարունակում։ Ակտիվի սահմանումը կարող է ներկայացվել տվյալների տարածքի անունը ներառող դոմենի ներքո, օրինակ՝ `payments.universal`։

## Թողարկման ռեժիմ {#mintability}

Ակտիվների սահմանումներն աջակցում են թողարկման հետևյալ ռեժիմներին՝

| Ռեժիմ | Նշանակություն |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | Ճկուն ծավալ։ Ակտիվը կարելի է բազմիցս թողարկել և ոչնչացնել։ |
| `Once` | Ֆիքսված ծավալով թոքեն։ Այն կարելի է թողարկել մեկ անգամ, ապա ոչնչացնել։ |
| `Not` | Ֆիքսված ծավալով թոքեն, որը կարելի է ոչնչացնել, բայց ոչ նորից թողարկել։ |
| `Limited(n)` | Քաղաքականությունը թույլ է տալիս ակտիվի նոր միավորներ թողարկել սահմանափակ թվով լրացուցիչ գործողություններով։ |

Սովորական ճկուն ակտիվների համար օգտագործեք `Infinitely`-ն, իսկ ֆիքսված կամ սահմանափակ ծավալով ակտիվների համար՝ `Once`-ը կամ `Limited(n)`-ը։ `Not`-ը մի օգտագործեք որպես սկզբնական քաղաքականություն, եթե ակտիվի ծավալն արդեն ձևավորված չէ։

## Մնացորդի շրջանակ {#balance-scope}

`balance_scope_policy`-ն սահմանում է, թե ինչպես են բաժանվում մնացորդները՝

- `Global`՝ մեկ մնացորդ յուրաքանչյուր հաշվի և ակտիվի սահմանման համար
- `DataspaceRestricted`՝ մնացորդները բաժանվում են ըստ տվյալների տարածքի համատեքստի

Տվյալների տարածքով սահմանափակված մնացորդներն օգտակար են, երբ ակտիվի նույն սահմանումն օգտագործվում է Nexus-ի մի քանի տվյալների տարածքներում, բայց մնացորդները պետք է մնան մեկուսացված։

## Փորձարկում Taira-ում {#try-it-on-taira}

Միայն ընթերցում կատարող այս կանչերը ցույց են տալիս ակտիվների իրական սահմանումներ Taira փորձարկման հանրային ցանցում՝

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Գտեք Taira-ում XOR միջնորդավճարի ակտիվի ընթացիկ սահմանումը՝

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Որոնեք մետատվյալներ պարունակող սահմանումներ՝

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Երեք օրինակներն էլ ընթերցումներ են։ Taira-ում ակտիվներ թողարկելու, ոչնչացնելու կամ փոխանցելու համար օգտագործեք ֆոսեթով ֆինանսավորված հաշիվ և պաշտպանական ստուգումներով ընթացքը, որը նկարագրված է [Միացում SORA Nexus-ի տվյալների տարածքներին](/hy/get-started/sora-nexus-dataspaces.md) էջում։

`ledger asset mint`, `burn` և `transfer` յուրաքանչյուր հրամանի անհրաժեշտ է միջնորդավճար վճարող։ Ստորագրող հաշվից վճարելու համար օգտագործեք `--fee-payer authority`։

## Հրահանգներ {#instructions}

Ակտիվները կարելի է գրանցել, թողարկել, ոչնչացնել և փոխանցել Iroha-ի հատուկ հրահանգներով՝

- [`Register` և `Unregister`](/hy/blockchain/instructions.md#un-register)
- [`Mint` և `Burn`](/hy/blockchain/instructions.md#mint-burn)
- [`Transfer`](/hy/blockchain/instructions.md#transfer)
- [`SetKeyValue` և `RemoveKeyValue`](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue)

Լռելյայն գործում են հետևյալ կանոնները՝

| Գործողություն | Ով կարող է կատարել | Թույլտվության թոքեններ այլ հաշիվների համար |
| --- | --- | --- |
| Սահմանման գրանցում դոմենում | Դոմենի սեփականատերը | Չկա |
| Թողարկում | Սահմանման սեփականատերը | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| Ոչնչացում | Մնացորդի տիրապետողը կամ սահմանման սեփականատերը | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| Մնացորդի փոխանցում | Մնացորդի տիրապետողը | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

Սահմանման սեփականատերը կարող է նաև սահմանափակել հաշիվները՝ արգելափակել փոխանցումները, սահմանել ելքային գումարի առավելագույն չափ որոշակի ժամանակահատվածի համար կամ մնացորդի առավելագույն չափ։ Տե՛ս [Ակտիվների փոխանցման վերահսկում](/hy/blockchain/financial-instruments.md#asset-transfer-controls)։

Տե՛ս նաև՝

- [CLI-ի ուղեցույց](/hy/get-started/operate-iroha-via-cli.md)
- [Rust-ի ձեռնարկ](/hy/guide/tutorials/rust.md)
- [Python-ի ձեռնարկ](/hy/guide/tutorials/python.md)
- [JavaScript/TypeScript-ի ձեռնարկ](/hy/guide/tutorials/javascript.md)
- [Տվյալների մոդել](/hy/blockchain/data-model.md)
- [NFT](/hy/blockchain/nfts.md)
- [Ակտիվների ներկառուցված էսքրոու](/hy/blockchain/escrow.md)
- [Ֆինանսական գործիքներ](/hy/blockchain/financial-instruments.md)
