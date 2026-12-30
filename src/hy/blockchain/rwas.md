---
translation_locale: hy
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Իրական աշխարհի ակտիվներ {#real-world-assets}

Իրական աշխարհի ակտիվները (RWA) մոդելավորում են արտաշղթայական ակտիվներ, որոնց սեփականությունը կամ վերահսկումը հաշվառվում է շղթայում։ Iroha-ում RWA-ն մատյանում գրանցված լոտ է՝ գեներացված նույնացուցիչով, սեփականատեր հաշվով, քանակով, գործարար մետատվյալներով, ծագման տվյալներով և կենսացիկլի ոչ պարտադիր վերահսկմամբ։

::: warning

Լռելյայն կատարիչը մերժում է RWA բոլոր հրահանգները, այդ թվում՝ գենեզիսի բլոկում։ Այն օգտագործող ցանցում կարող եք կարդալ RWA տվյալներ, բայց հարցումները ոչինչ չեն վերադարձնում, քանի որ ոչ ոք չի կարող լոտ գրանցել։ RWA-ներ օգտագործելու համար ցանցը պետք է տեղադրի `RwaInstructionBox` ընդունող [կատարիչ](/hy/blockchain/permissions.md#runtime-validators)։ Այս էջի մնացած մասը նկարագրում է, թե ինչ են անում հրահանգներն այդպիսի ցանցում։

:::

Լռելյայն կատարիչով ցանցում արտաշղթայական ակտիվը ներկայացնելու համար բաժանելի քանակության դեպքում օգտագործեք [թվային ակտիվ](/hy/blockchain/assets.md), մեկ առարկայի դեպքում՝ [NFT](/hy/blockchain/nfts.md), իսկ պարտքի դեպքում՝ [պարտատոմս](/hy/blockchain/financial-instruments.md#bonds)։

RWA-ները տարբերվում են թվային ակտիվների մնացորդներից՝

- թվային ակտիվը հաշվում պահվող փոխարինելի մնացորդ է
- NFT-ն շղթայում պահվող եզակի գրառում է՝ մեկ սեփականատիրոջով
- RWA-ն լոտ է, որը կարող է պարունակել գործարար մետատվյալներ, քանակ, պահումներ, սառեցումներ, մարման վիճակ, ծագման տվյալներ և վերահսկիչների քաղաքականություն

RWA-ներն օգտագործեք, երբ մատյանը պետք է ներկայացնի կոնկրետ արտաշղթայական լոտ, այլ ոչ թե միայն փոխարինելի մնացորդ։

## RWA լոտ {#rwa-lot}

RWA լոտը պարունակում է՝

- `id`՝ RWA-ի գեներացված կանոնիկ նույնացուցիչը, որը ցուցադրվում է որպես `<hash>$<domain>`
- `owned_by`՝ հաշիվը, որը ներկայումս տիրապետում է լոտին
- `quantity`՝ լոտով ներկայացված և դեռ շրջանառության մեջ գտնվող քանակը
- `spec`՝ քանակի բնութագիրը, օրինակ՝ տասնորդական նիշերի քանակը
- `primary_reference`՝ արտաշղթայական հիմնական անդորրագիրը, հավաստագիրը, հաշիվ-ապրանքագիրը կամ ռեեստրի հղումը
- `status`՝ գործարար կարգավիճակի ոչ պարտադիր տեքստ
- `metadata`՝ JSON-ի կարճ դաշտեր գործարար համատեքստի և ինդեքսավորման համար
- `parents`՝ սկզբնաղբյուր լոտերը, որոնցից ստացվել է այս լոտը
- `controls`՝ վերահսկիչ հաշիվները, վերահսկիչ դերերը և վերահսկիչի միացված գործողությունները
- `is_frozen` և `held_quantity`՝ կենսացիկլի վիճակը, որը կիրառում է կատարման միջավայրը

Շղթայում պահվող բովանդակությունը կարճ պահեք։ Մեծ իրավական փաստաթղթերը, զննման հաշվետվությունները և աուդիտի փաթեթները պահեք WSV-ից դուրս, ապա RWA-ի մետատվյալներում գրեք դայջեստ, URI, SoraFS ուղի կամ մանիֆեստի հղում։

## Նույնացուցիչներ {#identifiers}

`RegisterRwa`-ն չի ընդունում կանչողի ընտրած `id`, ինչպես նաև չի ընդունում `owner` դաշտ։ Գործարքի լիազորող հաշիվը դառնում է սկզբնական `owned_by` հաշիվը, իսկ կատարման միջավայրը գեներացնում է `RwaId`-ն նպատակային դոմենում։

RWA-ի ID-ի տեքստային ձևը հետևյալն է՝

```text
<generated-hash>$<domain>
```

Օրինակ՝

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Հավելվածներն իրենց գործարար նույնացուցիչը պետք է պահեն `primary_reference`-ում կամ `metadata`-ում, ապա գործարքի ամրագրումից հետո գեներացված `RwaId`-ն գտնեն `RwaEvent::Created`-ից, `FindRwas`-ից, `/v1/rwas`-ից կամ էքսփլորերի երթուղիների հավաքածուից։

## Կենսացիկլ {#lifecycle}

RWA-ի տարածված գործընթացներն են՝

| Գործողություն | Վարքագիծ |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | Դոմենում ստեղծում է գեներացված ID-ով լոտ. գործարքի լիազորող հաշիվը դառնում է `owned_by`։ |
| `TransferRwa` | Քանակը տեղափոխում է մեկ այլ հաշիվ։ Լրիվ փոխանցումը կարող է փոխել `owned_by`-ը։ Մասնակի փոխանցումն ստեղծում է առանձին զավակ լոտ՝ գեներացված ID-ով։ |
| `HoldRwa` | Քանակը վերցնում է պահման տակ։ Պահանջում է կազմաձևված վերահսկիչ և `hold_enabled`։ |
| `ReleaseRwa` | Քանակը հանում է պահման տակից։ Պահանջում է կազմաձևված վերահսկիչ և `hold_enabled`։ |
| `FreezeRwa` | Արգելափակում է սեփականատիրոջ սովորական գործողությունները։ Պահանջում է կազմաձևված վերահսկիչ և `freeze_enabled`։ |
| `UnfreezeRwa` | Նորից միացնում է սեփականատիրոջ սովորական գործողությունները։ Պահանջում է կազմաձևված վերահսկիչ և `freeze_enabled`։ |
| `RedeemRwa` | Քանակը վերջնականապես հանում է շրջանառությունից։ Սեփականատերը կամ վերահսկիչը կարող է ուղարկել այն, երբ `redeem_enabled`-ը ճշմարիտ է։ |
| `MergeRwas` | Միավորում է նույն դոմենն ու բնութագիրն ունեցող ծնող լոտերի քանակությունները գեներացված զավակ լոտում։ Զավակը վերահսկման կարգավորումներ չունի։ |
| `ForceTransferRwa` | Քանակը տեղափոխում է վերահսկիչի գործընթացով։ Պահանջում է կազմաձևված վերահսկիչ և `force_transfer_enabled`։ |
| `SetRwaControls` | Փոխարինում է լոտի վերահսկման քաղաքականությունը։ Պահանջում է սեփականատեր կամ վերահսկիչ։ |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | Թարմացնում է լոտի մետատվյալները։ Պահանջում է սեփականատեր կամ վերահսկիչ. սառեցված լոտերի համար պահանջվում է վերահսկիչ։ |

Պահման տակ գտնվող քանակությունը չի կարող փոխանցվել, միավորվել, մարվել կամ հարկադիր փոխանցվել։ Քանի դեռ լոտը սառեցված է, այն կարող է փոխանցել, միավորել կամ մարել միայն վերահսկիչը։

`UnregisterRwa` հրահանգ չկա։ Արտաշղթայական լոտը շրջանառությունից հանեք `RedeemRwa`-ով, երբ ներկայացված քանակությունն առաքվել է, սպառվել, վերջնահաշվարկվել կամ այլ կերպ դուրս է եկել շրջանառությունից։

## Մետատվյալներ և վերահսկում {#metadata-and-controls}

Մետատվյալներն օգտագործեք կարճ փաստերի համար, որոնք հավելվածներին օգնում են նույնականացնել և ստուգել լոտը՝

- ակտիվի դասը, թողարկողը, պահառուն կամ ռեեստրի հղումը
- պահեստի, պահոցի, ISIN-ի, հաշիվ-ապրանքագրի կամ հավաստագրի նույնացուցիչները
- հավաստումների և իրավական փաստաթղթերի բովանդակության հեշերը
- SoraFS ուղիները կամ մանիֆեստների հղումները վկայությունների ավելի մեծ փաթեթների համար
- մարման ժամկետի, իրավասության կամ համապատասխանության պիտակները, որոնք օգտագործում են արտաշղթայական ծառայությունները

`RwaControlPolicy`-ն ունի հետևյալ դաշտերը՝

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

Վերահսկիչ հաշիվներն ու դերերը կարող են կատարել միայն այն գործողությունները, որոնք միացված են համապատասխան բուլյան դրոշակներով։ Քաղաքականությունը փոխանցումների թույլատրելի հասցեների ցանկ չունի։

## Հարցումներ, իրադարձություններ և API-ներ {#queries-events-and-apis}

Գրանցված RWA լոտերը թվարկելու համար օգտագործեք [`FindRwas`](/hy/reference/queries.md#assets-nfts-and-rwas)-ը։ Հավելվածները, որոնց անհրաժեշտ են իրական ժամանակի թարմացումներ, կարող են բաժանորդագրվել [`Rwa` տվյալների իրադարձություններին](/hy/blockchain/filters.md#data-event-filters)՝ ստեղծում, սեփականատիրոջ փոփոխություն, բաժանում, միավորում, մարում, սառեցում, ապասառեցում, պահում, պահման հանում, հարկադիր փոխանցում, վերահսկման կարգավորումների փոփոխություն և մետատվյալների իրադարձություններ։

Torii-ն տրամադրում է շղթայի վիճակի երթուղիներ, օրինակ՝ `/v1/rwas` և `/v1/rwas/query`, ինչպես նաև էքսփլորերի երթուղիներ, օրինակ՝ `/v1/explorer/rwas` և `/v1/explorer/rwas/{rwa_id}`, երբ երթուղիների այդ ընտանիքը միացված է։ Հանգույցի տրամադրած պատասխանի ճշգրիտ կառուցվածքի համար գեներացված կլիենտները պետք է նախընտրեն գործող [`/openapi.json`](/hy/reference/torii-endpoints.md#common-endpoints) փաստաթուղթը։

### Փորձարկում Taira-ում {#try-it-on-taira}

Ստուգեք՝ արդյոք հանրային Taira-ում ներկայումս կան գրանցված RWA լոտեր՝

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Ցուցադրեք Taira-ի գործող OpenAPI փաստաթղթում նշված RWA երթուղիները՝

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

`items`-ի դատարկ արդյունքն ակնկալելի է, երբ ցանցում լոտեր չկան։ Գրանցումը, փոխանցումը, պահումը, սառեցումը և մարումը ստորագրված գործարքներ են։

## Փորձարկում {#try-it}

Ստորև բերված օրինակներն օգտագործում են [Ընդհանուր նախապատրաստում](/hy/guide/tutorials/python.md#shared-setup) բաժնի Python SDK-ի միջերեսները։ Գործարք ուղարկելուց առաջ հաշիվների ID-ները, գաղտնի բանալիները և գեներացված լոտերի ID-ները փոխարինեք ձեր ցանցի արժեքներով։ Մատյանը փոխող օրինակներն աշխատում են միայն այն ցանցում, որի կատարիչն ընդունում է RWA հրահանգներ։

Դրանք ունեն երկու ընդհանուր օժանդակ տարր։ `NETWORK_ID`-ն և `CHAIN_DISCRIMINANT`-ը նույնացնում են ձեր ցանցը, իսկ `authority_fee_payment`-ի դեպքում միջնորդավճարը վճարում է ստորագրող հաշիվը՝

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### RWA API-ի երթուղիների հայտնաբերում {#discover-rwa-api-routes}

Միայն ընթերցում կատարող այս օրինակն աշխատող Torii հանգույցին հարցնում է, թե հավելվածների համար նախատեսված RWA որ երթուղիներն են միացված՝

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

Եթե ցանկը դատարկ է, հանգույցը դեռ կարող է RWA հրահանգներին և հարցումներին աջակցել Torii-ի այլ API-ներով, բայց այն չի տրամադրում JSON երթուղիների ոչ պարտադիր ընտանիքը։

### Պահեստային անդորրագրի գրանցում {#register-a-warehouse-receipt}

Սևագիրն օգտագործեք, երբ մեկ գործարար գործողությունը պետք է դառնա մեկ ստորագրված գործարք։ Գործարար անդորրագրի համարը գրվում է `primary_reference`-ում, իսկ մատյանի ID-ն գեներացվում է գործարքի ամրագրումից հետո։

```python
draft = new_draft(alice)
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

submit_draft(draft, alice_pair)
```

Գործարքի ամրագրումից հետո թվարկեք հաշվին պատկանող լոտերը՝ RWA-ի գեներացված ID-ն գտնելու համար՝

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

Էքսփլորերի երթուղիները միացրած հանգույցները կարող են վերադարձնել նաև գործարար հղման համարը՝

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Ստուգման հաստատում և վճարների բաշխում {#verify-an-inspection-and-split-fees}

Օգտագործեք նոր անդորրագիր և միացված դիտարկիչով հանգույց։ Մեկ գործարքով Alice-ը `ROSE_ASSET`-ի երկու միավոր է վճարում ստեղծողին և մեկը՝ միջնորդին, ապա խմբաքանակի բոլոր 100 միավորները փոխանցում է Bob-ին։ Ցանցի վճարների համար առանձին միջոցներ հատկացրեք։

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

Օրինակը նմանակում է տեսուչի աշխատանքը։ Իրական առաքման դեպքում հաշվետվությունն ու ստորագրված հայտարարությունը պահեք շղթայից դուրս և տեսուչի հանրային բանալին ստացեք անկախ ուղիով։ Հաճախորդը ստուգում է ստորագրությունը։ Մատյանում գրանցվում է հայտարարության հեշը։

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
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

### Փոխանցում ժամանակավոր պահմամբ {#transfer-with-a-temporary-hold}

Օգտագործեք շղթայի վերադարձրած RWA-ի գեներացված ID-ն։ Այս օրինակը ենթադրում է, որ `alice`-ը սեփականատերն է և նաև կազմաձևված է որպես վերահսկիչ՝ `hold_enabled`-ով։

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

`ReleaseRwa`-ն ուղարկեք արտաշղթայական գործընթացի հաջող ավարտից հետո՝

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### Վերահսկման կարգավորումների և աուդիտի մետատվյալների ավելացում {#add-controls-and-audit-metadata}

Վերահսկման կարգավորումները և մետատվյալները տարբեր բաներ են։ Վերահսկման կարգավորումներն օգտագործեք վերահսկիչների քաղաքականության համար, իսկ մետատվյալները՝ այն փաստերի, որոնք պետք է ցուցադրեն հավելվածները կամ աուդիտորները՝

```python
draft = new_draft(alice)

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

submit_draft(draft, alice_pair)
```

### Քանակի մարում կամ շրջանառությունից հանում {#redeem-or-retire-quantity}

`RedeemRwa`-ն ուղարկեք այն բանից հետո, երբ ներկայացված արտաշղթայական ակտիվն առաքվել է, սպառվել, դուրս է գրվել կամ այլ կերպ հանվել շրջանառությունից։ Դա ուղարկված քանակը վերջնականապես հանում է լոտից։ Լոտը պետք է ունենա `redeem_enabled`։ Ստորագրողը պետք է լինի սեփականատերը կամ վերահսկիչը։

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### Սառեցում համապատասխանության ստուգման ընթացքում {#freeze-during-compliance-review}

`FreezeRwa`-ն ուղարկեք, երբ արտաշղթայական ստուգումը պետք է արգելափակի սեփականատիրոջ սովորական գործողությունները։ Ստորագրողը պետք է լինի վերահսկիչ։ Լոտը պետք է ունենա `freeze_enabled`։

```python
draft = new_draft(alice)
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

submit_draft(draft, alice_pair)
```

`UnfreezeRwa`-ն ուղարկեք ստուգման հաջող ավարտից հետո՝

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### Ստացման ենթակա հաշիվ-ապրանքագիր {#invoice-receivable}

Հաշիվ-ապրանքագիրը ներկայացրեք որպես RWA լոտ՝ դրա համարը պահելով `primary_reference`-ում և մետատվյալներում։ Գրանցումից հետո փոխանցման և մարման համար օգտագործեք գեներացված ID-ն։

```python
draft = new_draft(alice)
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

submit_draft(draft, alice_pair)
```

Երբ դեբիտորական պարտքը ֆինանսավորվում կամ վճարվում է, օգտագործեք հաշիվ-ապրանքագրի լոտի գեներացված ID-ն՝

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

Արտաշղթայական վերջնահաշվարկից հետո մարեք ներկայացված գումարը՝

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### Ածխածնային կրեդիտի հանում շրջանառությունից {#carbon-credit-retirement}

Օգտագործման համար հայտագրված ածխածնային կրեդիտները շրջանառությունից հանելու համար ուղարկեք `RedeemRwa`։ Արտաշղթայական հավաստագիրը կամ ռեեստրի ապացույցը պահեք մետատվյալներում՝

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### Երկու լոտի միավորում {#merge-two-lots}

Լոտերը միավորեք, երբ երկու արտաշղթայական դիրքեր համախմբվում են։ Ծնող լոտերը պետք է լինեն նույն դոմենում և օգտագործեն քանակի նույն բնութագիրը։ Զավակ լոտի ID-ն գեներացնում է կատարման միջավայրը։

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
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

submit_draft(draft, alice_pair)
```

Python-ի գործարքի ամբողջական օրինակի համար տե՛ս [Իրական աշխարհի ակտիվներ](/hy/guide/tutorials/python.md#real-world-assets)։

## Հարակից փաստաթղթեր {#related-docs}

- [Ակտիվներ](/hy/blockchain/assets.md)
- [Մետատվյալներ](/hy/blockchain/metadata.md)
- [Iroha-ի հատուկ հրահանգներ](/hy/blockchain/instructions.md)
- [Հարցումներ](/hy/reference/queries.md#assets-nfts-and-rwas)
- [Torii-ի վերջնակետեր](/hy/reference/torii-endpoints.md#app-and-sora-route-families)
