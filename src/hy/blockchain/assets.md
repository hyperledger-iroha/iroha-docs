---
translation_locale: hy
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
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
- `balance_scope_policy`՝ մնացորդները համընդհանո՞ւր են, թե՞ սահմանափակված են տվյալների տարածքով
- `owning_domain`՝ դոմենը, որին պատկանում է սահմանումը, եթե այդպիսին կա
- `owned_by`՝ հաշիվը, որը գրանցել է սահմանումը կամ տիրապետում է դրան
- `total_quantity`՝ թողարկված ընդհանուր քանակը
- `confidential_policy`՝ ակտիվի քողարկված գործողությունների քաղաքականությունը

Ակտիվների սահմանումների ID-ները կանոնիկ անթափանց հասցեներ են։ Երբ սահմանումը կառուցվում է դոմենից և անունից, Iroha-ն կարող է պահել այդ դոմեն/անուն ներկայացումը UX-ի և հարցումների համար, սակայն կանոնիկ տեքստային ձևը գեներացված հասցեն է։

## Ակտիվի մնացորդ {#asset-balance}

`Asset`-ը պարունակում է՝

- `id`՝ `AssetId`, որը միավորում է ակտիվի սահմանումը, տիրապետող հաշիվը և մնացորդի ոչ պարտադիր շրջանակը
- `value`՝ `Quantity` տիպի մնացորդ, որը չի կարող բացասական լինել

Տիրապետող հաշիվը կանոնական է և տիրույթ չի պարունակում։ Ակտիվի սահմանումը կարող է ներկայացվել այնպիսի տիրույթի ներքո, որի անվան մեջ նշված է տվյալների տարածքը, օրինակ՝ `payments.universal`։

Ակտիվի սահմանումը սկզբում պատկանում է այն գրանցած հաշվին։ Սկզբնական բլոկում այդ սահմանումը հատկացրեք գանձապետարանին, իսկ տիրույթը՝ պահառուին։ Սկզբնական բլոկից հետո գանձապետարանը պահպանում է թողարկման իրավունքը։ Տիրույթի փոխանցմամբ ստացողը թողարկման իրավունք չի ստանում, իսկ հաճախորդների մնացորդները չեն տեղափոխվում։

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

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

Տվյալների տարածքով սահմանափակված մնացորդներն օգտակար են, երբ նույն ակտիվի սահմանումն օգտագործվում է մի քանի SORA Nexus տվյալների տարածքներում, բայց մնացորդները պետք է մնան մեկուսացված։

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

Բոլոր երեք օրինակներն ընթերցման գործողություններ են։ Taira-ում ակտիվներ թողարկելու, այրելու կամ փոխանցելու համար օգտագործեք փորձնական միջոցների տրամադրման ծառայությամբ ֆինանսավորված հաշիվ և [Մշակում SORA Nexus-ում՝ Taira-ի և Minamoto-ի միջոցով](/hy/get-started/sora-nexus-dataspaces.md) բաժնի պաշտպանական ստուգումներով հոսքը։

Taira-ում վճարովի ակտիվի օրինակի համար նախ ֆինանսավորեք ստորագրող հաշիվը [Ստանալ փորձնական XOR Taira-ում](/hy/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) բաժնի նախապես պատրաստվող միջոցների ստացման հոսքով։ Ապա `ledger asset mint`, `ledger asset burn` և `ledger asset transfer` հրամաններին փոխանցեք `--fee-payer authority`․ CLI-ն ստորագրելուց առաջ հաշվարկում և ցույց է տալիս ճշգրիտ վճարը՝ Taira-ի վճարային ակտիվով։

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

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
