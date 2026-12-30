---
translation_locale: hy
translation_source: /blockchain/rwas.md
translation_source_hash: aa044ac8e3c64e75473d598bd6d66adae864344a76dd9f3d0563c1ee92400a30
translation_status: machine-validated
translation_engine: nllb-200-ct2
---
# Իրական աշխարհի ակտիվներ {#real-world-assets}

Real-world assets (RWAs) մոդել off-chain ակտիվներ, որոնց սեփականությունը կամ վերահսկողությունը հետեւվում է շղթայի վրա: Iroha -ում RWA գրանցված գրքի խմբաքանակն է ստեղծված նույնականացմամբ, սեփականատիրոջ հաշիվով, քանակությամբ, բիզնեսի մետադատայով, ծագմամբ եւ ընտրանքային կյանքի ցիկլի վերահսկողությամբ:

RWAs տարբերվում են թվային ակտիվների բալանսներից.

- թվային ակտիվը հաշվառման կողմից պահվող ֆունգիբալ մնացորդ է
- NFT - մեկ սեփականատեր ունեցող յուրահատուկ ցանցային գրանցում:
- RWA բլոկը կարող է կրել բիզնեսի մետադատա, քանակություն, պահեստներ, սառեցումներ, փոխհատուցման վիճակ, ծագում եւ վերահսկողության քաղաքականություն

Օգտագործեք RWAs այն դեպքում, երբ գլխավոր գրքում պետք է ներկայացվի միայն ֆունգիբալ մնացորդայինության փոխարեն որոշակի ոչ շղթայական խմբաքանակ:

## RWA խմբաքանակ {#rwa-lot}

RWA խմբաքանակը պարունակում է:

- `id`: ստեղծված կանոնիկ RWA նույնականացողը, որը ցուցադրվում է որպես `<hash>$<domain>`:
- `owned_by`: հաշիվը, որը ներկայումս պատկանում է խմբաքանակին:
- `quantity`: խմբաքանակի կողմից ներկայացված մնացած քանակը
- `spec`: քանակության առանձնահատկություն, օրինակ՝ տասնամյակային մասշտաբով
- `primary_reference`: առանց շղթայի հիմնական ստուգումը, վկայագիրը, հաշիվը կամ գրանցման հղումը
- `status`: ընտրանքային բիզնեսի կարգավիճակի տեքստ
- `metadata`: կոմպակտ JSON դաշտեր, որոնք օգտագործվում են բիզնեսի համատեքստում եւ ինդեքսավորման համար
- `parents`: աղբյուրային խմբաքանակներ, որոնք օգտագործվել են այս խմբաքանակի արդյունահանման համար
- `controls`: վերահսկողության հաշիվներ, վերահսկողի դերակատարություն եւ վերահսկիչի գործողությունները
- `is_frozen` եւ `held_quantity`: կյանքի ցիկլային վիճակ, որը ուժի մեջ է մտնում վազման ժամանակով

Պահպանեք շղթայի վրա գտնվող օգտակար բեռը համապարփակ: Խնայեք մեծ իրավական փաստաթղթեր, ստուգման զեկույցներ եւ աուդիտային փաթեթները WSV-ի սահմաններից դուրս, այնուհետեւ տեղադրեք մետադատա URI, SoraFS ուղին կամ հստակ հղում RWA- ի մեջ:

## Հայտարարիչներ {#identifiers}

`RegisterRwa` չի ընդունում զանգահարողի կողմից ընտրված `id` դաշտը եւ չի ընդունում `owner` դաշտը: Գործարքի լիազոր հաշիվը դառնում է սկզբնական `owned_by` հաշիվը, իսկ վազման ժամանակը առաջացնում է նպատակային տիրույթում գտնվող `RwaId` դոմենը:

RWA ID տեքստային ձեւը հետեւյալն է.

```text
<generated-hash>$<domain>
```

Օրինակ.

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Դիմումները պետք է պահեն իրենց բիզնեսի նույնականացողը `primary_reference` կամ `metadata` հասցեներում, այնուհետեւ հայտնաբերեն `RwaId`-ը, որը ստեղծվել է `RwaEvent::Created`, `FindRwas`, `/v1/rwas` կամ գործարքի commit հետո սահմանված հետազոտողի երթուղինից:

## Կյանքի ցիկլ {#lifecycle}

Սովորական RWA աշխատանքային հոսքերը ներառում են:

|Օպերացիա |Իրականացված վարքագիծ |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
|`RegisterRwa` |Ստեղծեք ID ստեղծված բողոքը տիրույթում, գործարքի լիազոր հաշիվը դառնում է `owned_by`: |
|`TransferRwa` |Տեղափոխեք քանակությունը մեկ այլ հաշիվ: Ամբողջական փոխանցումը կարող է փոխել `owned_by`. Կիսական փոխանցում ստեղծում է առանձին երեխա խմբաքանակ, որը ստեղծվում է ID. |
|`HoldRwa` |Պահեստային քանակություն: Պահանջվում է կոնֆիգուրացված վերահսկողություն եւ `hold_enabled`. |
|`ReleaseRwa` |Հեռացրեք պահված քանակությունը: Պահանջվում է կոնֆիգուրացված վերահսկիչ եւ `hold_enabled`. |
|`FreezeRwa` |Բլոկ սովորական սեփականատիրոջ գործողությունները. պահանջում է կոնֆիգուրացված վերահսկողություն եւ `freeze_enabled`. |
|`UnfreezeRwa` |Վերականգնել սովորական սեփականատերերի գործողությունները: Պահանջվում է կոնֆիգուրացված վերահսկողություն եւ `freeze_enabled`. |
|`RedeemRwa` |Հաշվարկից մշտապես հանել քանակությունը: Գնորդը կամ վերահսկիչը կարող է այն ներկայացնել, երբ `redeem_enabled` ճիշտ է: |
|`MergeRwas` |Միացրեք նույն տիրույթով ծնողական խմբերի քանակները եւ կազմեք արտադրված երեխայի խմբի: |
|`ForceTransferRwa` |Փոխեք քանակությունը վերահսկողության հոսքի միջոցով: Պահանջվում է կոնֆիգուրացված վերահսկողություն եւ `force_transfer_enabled`. |
|`SetRwaControls` |Փոխանակեք խմբաքանակի վերահսկողության քաղաքականությունը: Պահանջում է սեփականատեր կամ վերահսկող: |
|`SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` |Թարմացնում է խմբաքանակի մետատվյալները։ Պահանջվում է սեփականատեր կամ վերահսկիչ, իսկ սառեցված խմբաքանակների համար՝ վերահսկիչ։ |

Գործող կոդում չկա `UnregisterRwa` հրահանգ: Հեռացրեք `RedeemRwa`-ի հետ շղթայից դուրս գտնվող խմբաքանակը, երբ ներկայացված քանակությունը մատակարարվում է, սպառվում է, կարգավորվում կամ այլ կերպ հեռացվել է շրջանառությունից:

## Մետադատա եւ վերահսկողություն {#metadata-and-controls}

Օգտագործեք մետադատա տվյալներ համապարփակ փաստերի համար, որոնք կօգնեն դիմումներին պարզել եւ հաստատել խմբաքանակը.

- ակտիվների դասի, թողնողի, պահապանի կամ գրանցման հղում
- պահեստ, գանձարան, ISIN, հաշիվ կամ վկայակոչի նույնականացումներ
- վավերագրերի եւ իրավական փաստաթղթերի բովանդակության հեշեր
- SoraFS ավելի մեծ ապացույցների փաթեթների համար ուղիներ կամ մատնանշված հղումներ
- ժամկետի, իրավասության կամ համապատասխանության նշանները, որոնք օգտագործվում են արտագաղթային ծառայությունների կողմից:

իրականացված `RwaControlPolicy` պարունակում է հետեւյալ դաշտերը.

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

Կառավարիչների հաշիվներն ու դերերը կարող են կատարել միայն համապատասխան բուլյան դրոշներով հնարավորություն տրված գործողությունները: Ներկայիս վերահսկողության օգնական բեռը պարունակում է կառավարիչի ինքնությունը եւ գործառույթի դրոշները: Տրանսֆերի թույլատրելի ցուցակները եւ տեղադրված `transfers` կանոնները դուրս են այս օգնական բեռնից.

## Հարցումներ, իրադարձություններ եւ APIs {#queries-events-and-apis}

Օգտագործել [`FindRwas`](/hy/reference/queries.md#assets-nfts-and-rwas) գրանցված ցուցակ RWA Հավելվածները, որոնք կարիք ունեն կենդանի թարմացումների, կարող են բաժանորդագրվել [`Rwa` տվյալների իրադարձություններ](/hy/blockchain/filters.md#data-event-filters) ստեղծված, սեփականատեր փոխված, բաժանված, միավորված, վաճառում, սառեցված, չսառեցված պահված, թողարկված, ուժային փոխանցում, վերահսկողության փոփոխություն եւ մետադատա:

Torii-ն տրամադրում է շղթայի վիճակի `/v1/rwas` և `/v1/rwas/query` route-երը, ինչպես նաև `/v1/explorer/rwas` և `/v1/explorer/rwas/{rwa_id}` explorer route-երը, երբ այդ route family-ն միացված է։ Գեներացված client-ները պետք է նախընտրեն կենդանի [`/openapi.json`](/hy/reference/torii-endpoints.md#common-endpoints) փաստաթուղթը՝ հանգույցի տրամադրած պատասխանի ճշգրիտ կառուցվածքի համար։

### Փորձեք այն Taira {#try-it-on-taira}

Ստուգեք, թե արդյոք հանրային Taira ներկայումս գրանցել է RWA խմբաքանակները.

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Ցուցադրել RWA երթուղիները, որոնք բացահայտված են կենդանի Taira OpenAPI փաստաթղթում.

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Բաց `items` արտադրանքը ակնկալվում է, երբ դեռեւս հանրային խմբաքանակներ չեն գրանցվել: Գրանցում, փոխանցում, պահպանում, սառեցում եւ վարձավճար են ստորագրված գործարքներ:

## Փորձեք {#try-it}

Ստորեւ բերված օրինակները օգտագործում են Python SDK մակերեսները [Share Setup](/hy/guide/tutorials/python.md#shared-setup)-ից: Նախքան գործարք ուղարկելը փոխարինեք հաշիվը IDs, մասնավոր բանալիները եւ ստեղծված խմբաքանակը IDs ձեր սեփական ցանցի արժեքներով:

### Գտիր RWA API երթուղիներ {#discover-rwa-api-routes}

Այս միայն ընթերցվող օրինակը խնդրում է վազող Torii հանգույցից, որին հնարավորություն են տրվում հավելվածի առջեւ գտնվող RWA երթուղիները.

```python
from iroha_python import create_torii_client

probe = create_torii_client("https://taira.sora.org")
openapi = probe.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

Եթե ցուցակը դատարկ է, բջիջը կարող է դեռ աջակցել RWA հրահանգներին եւ հարցումները այլ Torii APIs միջոցով, բայց այն չի բացահայտում ընտրական JSON երթուղիների ընտանիքը:

### Գանձարանային վոմենտ {#register-a-warehouse-receipt}

Օգտագործեք նախագիծ, երբ մի բիզնես գործողություն պետք է դառնա մեկ ստորագրված գործարք: Գործարար վոմի թիվը գնում է `primary_reference`; գլխավոր գրասենյակը ID ստեղծվում է այն բանից հետո, երբ գործարքը commit է:

```python
from iroha_python import TransactionConfig, TransactionDraft

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    fee_payment=BASE_FEE_PAYMENT,
    authority=alice,
    metadata={**APP_METADATA, "source": "rwa-docs"},
)

draft = TransactionDraft(config)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Գործարքի կատարումից հետո ստեղծվում է ցուցակ RWA IDs. Շղթային վիճակի երթուղիները բացատրում են կանոնիկ IDs; օգտագործեք իրադարձությունների կամ հետազոտողի մանրամասներ երթուղիներ, երբ անհրաժեշտ է համապատասխանեցնել ID վերադարձը `primary_reference` կամ մետադատա:

```python
page = client.list_rwas_typed(limit=20, offset=0)

for lot in page.items:
    print(lot.id)
```

Explorer- ի հնարավորություն ունեցող հանգույցները կարող են նաեւ վերադարձնել ավելի հարուստ կանխատեսումներ.

```python
page = client.list_explorer_rwas_typed(domain="commodities.universal")

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Ստուգման հաստատում և վճարների բաշխում {#verify-an-inspection-and-split-fees}

Օգտագործեք նոր անդորրագիր և միացված դիտարկիչով հանգույց։ Մեկ գործարքով Alice-ը `ROSE_ASSET`-ի երկու միավոր է վճարում ստեղծողին և մեկը՝ միջնորդին, ապա խմբաքանակի բոլոր 100 միավորները փոխանցում է Bob-ին։ Ցանցի վճարների համար առանձին միջոցներ հատկացրեք։

<<< @/example_code/certified_receipt.py

Օրինակը նմանակում է տեսուչի աշխատանքը։ Իրական առաքման դեպքում հաշվետվությունն ու ստորագրված հայտարարությունը պահեք շղթայից դուրս և տեսուչի հանրային բանալին ստացեք անկախ ուղիով։ Հաճախորդը ստուգում է ստորագրությունը։ Մատյանում գրանցվում է հայտարարության հեշը։

```python
from iroha_python import generate_ed25519_keypair

delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

`Applied`-ից հետո ստուգեք սեփականատիրոջը, հեշը և գործարքի երկու մուտքերը։ Եթե սպասման ժամանակը սպառվել է, նորից փորձելուց առաջ որոնեք ցուցադրված հեշով։

### Տրանսֆեր՝ ժամանակավոր պահով {#transfer-with-a-temporary-hold}

Օգտագործեք արտադրված RWA ID, որը վերադարձվում է շղթայով: Այս օրինակը ենթադրում է, որ `alice` սեփականատերն է եւ ինչպես նաեւ կազմավորվում է որպես վերահսկողություն ՝ `hold_enabled`.

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(config)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Հանձնեք `ReleaseRwa`՝ առանց շղթայի ընթացակարգի հաջողությունից հետո.

```python
draft = TransactionDraft(config)
draft.release_rwa(warehouse_lot_id, quantity="5")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Վերահսկողության եւ ստուգման մետադատաներ ավելացնել {#add-controls-and-audit-metadata}

Կառավարումներն ու մեթադատները առանձին են: Օգտագործեք վերահսկողություն' վերահսկողի քաղաքականության համար, եւ մետադատան այն փաստերի համար, որոնք պետք է ցուցադրվեն դիմումների կամ աուդիտորների համար.

```python
draft = TransactionDraft(config)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Մարման կամ շրջանառությունից հանելու քանակը {#redeem-or-retire-quantity}

Ներկայացրեք `RedeemRwa` այն բանից հետո, երբ ներկայացված արտագաղթային ակտիվը մատակարարվում է, սպառվում, հեռանում կամ այլ կերպ հանվում է շրջանառությունից: Սա մշտապես զրկում է ներկայացված քանակությունը խմբաքանակից. խմբաքանակը պետք է ունենա `redeem_enabled`. ստորագրողը պետք է լինի սեփականատեր կամ վերահսկող:

```python
draft = TransactionDraft(config)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Հետեւողականության վերանայման ժամանակ սառեցեք {#freeze-during-compliance-review}

Ներկայացրեք `FreezeRwa` այն դեպքում, երբ օֆ-շղթակից վերանայման արդյունքում պետք է արգելափակվի սովորական սեփականատերերի գործունեությունը: ստորագրողը պետք է լինի վերահսկողություն իրականացնող անձը: Խումբը պետք է ունենա `freeze_enabled`.

```python
draft = TransactionDraft(config)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Վերանայումը անցնելուց հետո ներկայացրեք `UnfreezeRwa`:

```python
draft = TransactionDraft(config)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Գնացքային հաշիվ {#invoice-receivable}

Ներկայացրեք հաշիվը որպես RWA խմբաքանակ ՝ պահելով հաշիվի համարը `primary_reference` եւ մետադատները: Գրանցվելուց հետո օգտագործեք առաջադրված ID փոխանցման եւ փրկության համար:

```python
draft = TransactionDraft(config)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Երբ պարտավորությունը ֆինանսավորվում է կամ վճարվում է, օգտագործեք ստեղծված հաշիվային բաժինը ID:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = TransactionDraft(config)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Ներկայացված գումարը փոխհատուցել՝ առանց շղթայի հաշվետվությունից հետո:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID, authority=bob, fee_payment=BASE_FEE_PAYMENT
    )
)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

envelope, quote = draft.quote_and_sign(client, bob_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Ածխածնային վարկի չեղարկում {#carbon-credit-retirement}

Ներկայացրեք `RedeemRwa` ՝ պնդվող ածխածնի վարկանիշները շրջանառությունից հանելու համար: Պահպանեք առանց շղթայի վկայականը կամ գրանցման ապացույցը մետադատաներում.

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = TransactionDraft(config)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### Միացրեք երկու լոտներ {#merge-two-lots}

Միաձուլեք միավորումները, երբ համախմբվում են երկու արտագաղթային դիրքեր: Ծնողները պետք է լինեն նույն տիրույթում եւ օգտագործեն նույն քանակության առանձնահատկությունը: Գործընթացը ստեղծում է երեխա լոտին ID.

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = TransactionDraft(config)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Python գործարքի ամբողջական օրինակի համար տես [Իրական աշխարհի ակտիվներ](/hy/guide/tutorials/python.md#real-world-assets):

## Ծանոթացված փաստաթղթեր {#related-docs}

- [Ակտիվներ](/hy/blockchain/assets.md)
- [Մետադատա](/hy/blockchain/metadata.md)
- [Iroha Հատուկ հրահանգներ](/hy/blockchain/instructions.md)
- [Հարցումներ](/hy/reference/queries.md#assets-nfts-and-rwas)
- [Torii վերջնական կետեր](/hy/reference/torii-endpoints.md#app-and-sora-route-families)
