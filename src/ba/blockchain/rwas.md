---
translation_locale: ba
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# Реаль донъялағы активтар {#real-world-assets}

Реаль донъялағы активтар (RWA) милек йәки идара итеү хоҡуғы блокчейнда күҙәтелгән, ә үҙҙәре блокчейндан тыш булған активтарҙы моделләштерә. Iroha-ла RWA — реестрҙа теркәлгән лот. Уның автоматик рәүештә булдырылған идентификаторы, эйә аккаунты, күләме, эшлекле метамәғлүмәттәре, килеп сығышы тураһындағы мәғлүмәттәре һәм, кәрәк булһа, йәшәү циклы менән идара итеү саралары бар.

::: warning

Ғәҙәттәге башҡарыусы бөтә RWA инструкцияларын, шул иҫәптән генезис блогындағыларын да кире ҡаға. Уны ҡулланған селтәрҙә RWA мәғлүмәттәрен уҡырға мөмкин, әммә бер кем дә лот теркәй алмағанға күрә, уҡыу һорауҙары бер ни ҙә ҡайтармай. RWA менән эшләү өсөн селтәрҙә `RwaInstructionBox` ҡабул иткән [башҡарыусы](/ba/blockchain/permissions.md#runtime-validators) урынлаштырырға кәрәк. Был биттең ҡалған өлөшөндә ошондай селтәрҙә инструкциялардың нисек эшләүе тасуирлана.

:::

Ғәҙәттәге башҡарыусыны ҡулланған селтәрҙә блокчейндан тыш активты күрһәтеү өсөн бүленә торған күләмгә — [һан менән күрһәтелгән актив](/ba/blockchain/assets.md), бер әйбергә — [NFT](/ba/blockchain/nfts.md), ә бурысҡа [облигация](/ba/blockchain/financial-instruments.md#bonds) ҡулланығыҙ.

RWA һан менән күрһәтелгән активтарҙың баланстарынан айырыла:

- һан менән күрһәтелгән актив — аккаунттағы үҙ-ара алмаштырыла торған берәмектәр балансы
- NFT — блокчейнда бер эйәһе булған уникаль яҙма
- RWA — эшлекле метамәғлүмәттәре, күләме, тотоп ҡалыуҙар, туңдырыуҙар, ҡаплау торошо һәм килеп сығышы тураһында мәғлүмәттәре, шулай уҡ контролёр сәйәсәте була алған лот

Реестрҙа үҙ-ара алмаштырыла торған берәмектәр балансын ғына түгел, блокчейндан тыш билдәле бер лотты күрһәтергә кәрәк булғанда RWA ҡулланығыҙ.

## RWA лоты {#rwa-lot}

RWA лоты түбәндәгеләрҙе үҙ эсенә ала:

- `id`: автоматик рәүештә булдырылған каноник RWA идентификаторы, `<hash>$<domain>` рәүешендә күрһәтелә
- `owned_by`: әлеге ваҡытта лотҡа эйә булған аккаунт
- `quantity`: лотта күрһәтелгән һәм әйләнештә ҡалған күләм
- `spec`: күләм спецификацияһы, мәҫәлән, өтөрҙән һуңғы унарлы урындар һаны
- `primary_reference`: блокчейндан тыш төп квитанцияға, сертификатҡа, түләү иҫәбенә йәки реестрға һылтанма
- `status`: эшлекле статусты тасуирлаған мотлаҡ булмаған текст
- `metadata`: эшлекле контексты күрһәтеү һәм индексация өсөн ҡулланылған ҡыҫҡа JSON ҡырҙары
- `parents`: ошо лотты булдырыу өсөн ҡулланылған сығанаҡ лоттар
- `controls`: контролёр аккаунттары, контролёр ролдәре һәм контролёрға рөхсәт ителгән ғәмәлдәр
- `is_frozen` һәм `held_quantity` — башҡарыу мөхите үтәлешен тәьмин иткән йәшәү циклы торошо

Блокчейндағы файҙалы мәғлүмәттәр күләме бәләкәй булһын. Ҙур күләмле хоҡуҡи документтарҙы, тикшереү отчеттарын һәм аудит тупланмаларын WSV-нан тыш һаҡлағыҙ. Шунан RWA метамәғлүмәттәренә хеш-ҡиммәт, URI, SoraFS юлы йәки манифесҡа һылтанма индерегеҙ.

## Идентификаторҙар {#identifiers}

`RegisterRwa` саҡырыусы һайлаған `id` ҡиммәтен дә, `owner` ҡырын да ҡабул итмәй. Транзакцияның вәкәләтле аккаунты тәүге `owned_by` аккаунты була, ә башҡарыу мөхите маҡсатлы доменда `RwaId` булдыра.

RWA өсөн ID текст рәүешендә былай яҙыла:

```text
<generated-hash>$<domain>
```

Мәҫәлән:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Ҡушымталар үҙҙәренең эшлекле идентификаторын `primary_reference` йәки `metadata` ҡырында һаҡларға, ә транзакция реестрҙа раҫланғас, автоматик рәүештә булдырылған `RwaId` ҡиммәтен `RwaEvent::Created`, `FindRwas`, `/v1/rwas` йәки күҙәткес маршруттары йыйылмаһы аша табырға тейеш.

## Йәшәү циклы {#lifecycle}

RWA менән эшләгәндә йыш башҡарылған ғәмәлдәр:

| Ғәмәл | Нисек эшләй |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | Доменда ID-һы автоматик рәүештә бирелгән лот булдыра. Транзакцияның вәкәләтле аккаунты `owned_by` була. |
| `TransferRwa` | Күләмде башҡа аккаунтҡа күсерә. Тулыһынса күсергәндә `owned_by` үҙгәрергә мөмкин. Өлөшләтә күсергәндә ID-һы автоматик рәүештә бирелгән айырым сығарылма лот булдырыла. |
| `HoldRwa` | Күләмде резервҡа ала. Көйләнгән контролёр һәм `hold_enabled` кәрәк. |
| `ReleaseRwa` | Тотоп ҡалынған күләмде азат итә. Көйләнгән контролёр һәм `hold_enabled` кәрәк. |
| `FreezeRwa` | Эйәһенең ғәҙәти ғәмәлдәрен тыя. Көйләнгән контролёр һәм `freeze_enabled` кәрәк. |
| `UnfreezeRwa` | Эйәһенең ғәҙәти ғәмәлдәренә яңынан рөхсәт бирә. Көйләнгән контролёр һәм `freeze_enabled` кәрәк. |
| `RedeemRwa` | Билдәле күләмде әйләнештән бөтөнләй сығара. `redeem_enabled` флагы ҡабыҙылғанда инструкцияны лот эйәһе йәки контролёр ебәрә ала. |
| `MergeRwas` | Домены һәм спецификацияһы бер үк булған сығанаҡ лоттарҙың күләмдәрен яңы булдырылған сығарылма лотҡа берләштерә. Яңы лотта идара итеү саралары юҡ. |
| `ForceTransferRwa` | Күләмде контролёр процедураһы аша күсерә. Көйләнгән контролёр һәм `force_transfer_enabled` кәрәк. |
| `SetRwaControls` | Лот менән идара итеү сәйәсәтен алмаштыра. Лот эйәһе йәки контролёр талап ителә. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | Лот метамәғлүмәттәрен яңырта. Лот эйәһе йәки контролёр кәрәк, туңдырылған лоттар өсөн контролёр мотлаҡ. |

Тотоп ҡалынған күләмде күсереп, берләштереп, ҡаплап йәки мәжбүри күсереп булмай. Лот туңдырылған саҡта уны контролёр ғына күсерә, берләштерә йәки ҡаплай ала.

`UnregisterRwa` инструкцияһы юҡ. Блокчейндан тыш лотта күрһәтелгән күләм тапшырылғас, тотонолғас, уның буйынса иҫәпләшеү тамамланғас йәки ул башҡа ысул менән әйләнештән сығарылғас, лотты `RedeemRwa` ярҙамында ҡулланыуҙан сығарығыҙ.

## Метамәғлүмәттәр һәм контроль саралары {#metadata-and-controls}

Ҡушымталарға лотты танып белергә һәм тикшерергә ярҙам иткән ҡыҫҡа мәғлүмәттәрҙе метамәғлүмәттәрҙә һаҡлағыҙ:

- актив класы, эмитент, яуаплы һаҡлаусы йәки реестрға һылтанма
- склад, һаҡлағыс, ISIN, түләү иҫәбе йәки сертификат идентификаторҙары
- таныҡлыҡтарҙың һәм хоҡуҡи документтарҙың эстәлек хештары
- ҙур күләмле дәлил тупланмалары өсөн SoraFS юлдары йәки манифестарға һылтанмалар
- блокчейндан тыш хеҙмәттәр ҡулланған ҡаплау мөҙҙәте, юрисдикция йәки талаптарға ярашлылыҡ тамғалары

`RwaControlPolicy` түбәндәге ҡырҙарҙан тора:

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

Контролёр аккаунттары һәм ролдәре тейешле логик флагтар рөхсәт иткән ғәмәлдәрҙе генә башҡара ала. Сәйәсәттә рөхсәт ителгән күсереүҙәр исемлеге юҡ.

## Уҡыу һорауҙары, ваҡиғалар һәм API {#queries-events-and-apis}

Теркәлгән RWA лоттары исемлеген алыу өсөн [`FindRwas`](/ba/reference/queries.md#assets-nfts-and-rwas) ҡулланығыҙ. Үҙгәрештәрҙе шунда уҡ белергә тейешле ҡушымталар [`Rwa` мәғлүмәт ваҡиғаларына](/ba/blockchain/filters.md#data-event-filters) яҙыла ала. Был ваҡиғалар лотты булдырыуға, эйәһен алмаштырыуға, бүлеүгә, берләштереүгә, ҡаплауға, туңдырыуға, туңдырыуҙы бөтөрөүгә, тотоп ҡалыуға, азат итеүгә, мәжбүри күсереүгә, идара итеү сараларын үҙгәртеүгә һәм метамәғлүмәттәргә ҡағыла.

Torii сылбыр торошон уҡыу өсөн `/v1/rwas` һәм `/v1/rwas/query` кеүек маршруттар бирә. Күҙәткес маршруттары төркөмө ҡабыҙылған булһа, `/v1/explorer/rwas` һәм `/v1/explorer/rwas/{rwa_id}` кеүек маршруттар ҙа асыла. Төйөн биргән яуаптың теүәл төҙөлөшөн белеү өсөн автоматик рәүештә булдырылған клиенттарға тәү сиратта төйөндөң ғәмәлдәге [`/openapi.json`](/ba/reference/torii-endpoints.md#common-endpoints) документын ҡулланырға кәрәк.

### Taira-ла һынап ҡарау {#try-it-on-taira}

Әлеге ваҡытта асыҡ Taira селтәрендә теркәлгән RWA лоттары бармы икәнен тикшерегеҙ:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Taira селтәренең ғәмәлдәге OpenAPI документында күрһәтелгән RWA маршруттары исемлеген сығарығыҙ:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Селтәрҙә лоттар булмаһа, `items` һөҙөмтәһенең буш булыуы тәбиғи. Теркәү, күсереү, тотоп ҡалыу, туңдырыу һәм ҡаплау — ҡул ҡуйылған транзакциялар.

## Һынап ҡарау {#try-it}

Түбәндәге миҫалдарҙа [Уртаҡ көйләүҙәр](/ba/guide/tutorials/python.md#shared-setup) бүлегендәге Python SDK интерфейстары ҡулланыла. Транзакция ебәрер алдынан аккаунттарҙың ID ҡиммәттәрен, йәшерен асҡыстарҙы һәм лоттар өсөн булдырылған ID ҡиммәттәрен үҙ селтәрегеҙҙәгеләре менән алмаштырығыҙ. Реестрҙы үҙгәрткән миҫалдар башҡарыусыһы RWA инструкцияларын ҡабул иткән селтәрҙә генә эшләй.

Улар ике уртаҡ ярҙамсы сараны ҡуллана. `NETWORK_ID` һәм `CHAIN_DISCRIMINANT` селтәрегеҙҙе билдәләй, ә `authority_fee_payment` комиссияны ҡул ҡуйыусы аккаунт түләүен тәьмин итә:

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

### RWA API маршруттарын табыу {#discover-rwa-api-routes}

Уҡыу менән генә сикләнгән был миҫалда эшләп торған Torii төйөнөнән ҡушымталар өсөн ниндәй RWA маршруттары ҡабыҙылғаны һорала:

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

Исемлек буш булһа, төйөн RWA инструкцияларын һәм уҡыу һорауҙарын башҡа Torii API аша ҡабул итеүе мөмкин, әммә ул мотлаҡ булмаған JSON маршруттары төркөмөн асмай.

### Келәт квитанцияһын теркәү {#register-a-warehouse-receipt}

Бер эшлекле ғәмәлдән ҡул ҡуйылған бер транзакция төҙөргә кәрәк булғанда ҡаралама ҡулланығыҙ. Эшлекле операция квитанцияһының номеры `primary_reference` ҡырына яҙыла, ә реестрҙағы ID транзакция раҫланғандан һуң булдырыла.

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

Транзакция реестрҙа раҫланғас, булдырылған RWA ID-һын табыу өсөн аккаунтҡа ҡараған лоттар исемлеген сығарығыҙ:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

Күҙәткес маршруттары ҡабыҙылған төйөндәр эшлекле операцияға һылтанманы ла ҡайтара ала:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Тикшереүҙе раҫлау һәм түләүҙәрҙе бүлеү {#verify-an-inspection-and-split-fees}

Яңы квитанция һәм күҙәткесе ҡабыҙылған төйөн ҡулланығыҙ. Alice бер транзакцияла ижадсыға ике, аралашсыға бер `ROSE_ASSET` берәмеге түләй, шунан тауар партияһының бөтә 100 берәмеген Bob-ҡа тапшыра. Селтәр өсөн түләүгә айырым аҡса ҡалдырығыҙ.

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

Миҫалда инспекторҙың эше күрһәтелә. Ысын тапшырыуҙа отчетты һәм ҡултамғалы белдереүҙе сылбырҙан тыш һаҡлағыҙ һәм инспекторҙың асыҡ асҡысын бойондороҡһоҙ канал аша алығыҙ. Клиент ҡултамғаны тикшерә. Реестрҙа белдереүҙең хешы яҙыла.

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

`Applied` һөҙөмтәһенән һуң хужаны, хешты һәм ошо транзакциялағы ике керемде тикшерегеҙ. Ваҡыт сыҡһа, ҡабатлап ебәрер алдынан күрһәтелгән хеш буйынса эҙләгеҙ.

### Ваҡытлыса тотоп тороу менән күсереү {#transfer-with-a-temporary-hold}

Сылбыр булдырған һәм яуапта ҡайтарған RWA ID-һын ҡулланығыҙ. Был миҫалда `alice` лот эйәһе һәм бер үк ваҡытта `hold_enabled` ҡабыҙылған контролёр итеп көйләнгән тип иҫәпләнә.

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

Блокчейндан тыш процесс уңышлы тамамланғас, `ReleaseRwa` ебәрегеҙ:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### Контроль саралары һәм аудит метамәғлүмәттәрен өҫтәү {#add-controls-and-audit-metadata}

Идара итеү саралары һәм метамәғлүмәттәр айырым һаҡлана. Идара итеү сараларын контролёр сәйәсәте өсөн, ә метамәғлүмәттәрҙе ҡушымталар йәки аудиторҙар күрһәтергә тейешле факттар өсөн ҡулланығыҙ:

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

### Миҡдарҙы ҡаплау йәки әйләнештән сығарыу {#redeem-or-retire-quantity}

Лотта күрһәтелгән блокчейндан тыш актив тапшырылғас, тотонолғас, ҡулланыуҙан алынғас йәки башҡа ысул менән әйләнештән сығарылғас, `RedeemRwa` ебәрегеҙ. Был ғәмәл күрһәтелгән күләмде лоттан кире ҡайтарғыһыҙ итеп алып ташлай. Лот өсөн `redeem_enabled` ҡабыҙылған булырға тейеш. Ҡул ҡуйыусы лот эйәһе йәки контролёр булырға тейеш.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### Талаптарға ярашлылыҡты тикшергәндә туңдырыу {#freeze-during-compliance-review}

Блокчейндан тыш тикшереү барышында лот эйәһенең ғәҙәти ғәмәлдәрен тыйырға кәрәк булғанда `FreezeRwa` ебәрегеҙ. Ҡул ҡуйыусы контролёр булырға тейеш. Лот өсөн `freeze_enabled` ҡабыҙылған булырға тейеш.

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

Тикшереү уңышлы үткәс, `UnfreezeRwa` ебәрегеҙ:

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

### Түләү көткән иҫәп-фактура {#invoice-receivable}

Түләү иҫәбен RWA лоты рәүешендә күрһәтеү өсөн иҫәп номерын `primary_reference` ҡырында һәм метамәғлүмәттәрҙә һаҡлағыҙ. Теркәгәндән һуң күсереү һәм ҡаплау өсөн автоматик рәүештә бирелгән ID-ны ҡулланығыҙ.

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

Дебитор бурысын финанслағанда йәки түләгәндә түләү иҫәбе лоты өсөн автоматик рәүештә бирелгән ID-ны ҡулланығыҙ:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

Блокчейндан тыш иҫәпләшеү тамамланғас, лотта күрһәтелгән сумманы ҡаплағыҙ:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### Углерод кредитын әйләнештән сығарыу {#carbon-credit-retirement}

Ҡулланылыуы тураһында белдерелгән углерод кредиттарын әйләнештән сығарыу өсөн `RedeemRwa` ебәрегеҙ. Блокчейндан тыш сертификатты йәки реестрҙан алынған иҫбатлауҙы метамәғлүмәттәрҙә һаҡлағыҙ:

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

### Ике лотты берләштереү {#merge-two-lots}

Блокчейндан тыш ике позиция бергә ҡушылғанда лоттарҙы берләштерегеҙ. Сығанаҡ лоттар бер доменда булырға һәм бер үк күләм спецификацияһын ҡулланырға тейеш. Сығарылма лоттың ID-һын башҡарыу мөхите булдыра.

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

Python телендә транзакцияның тулы миҫалын [Реаль донъялағы активтар](/ba/guide/tutorials/python.md#real-world-assets) бүлегендә ҡарағыҙ.

## Бәйле документтар {#related-docs}

- [Активтар](/ba/blockchain/assets.md)
- [Метамәғлүмәттәр](/ba/blockchain/metadata.md)
- [Махсус Iroha инструкциялары](/ba/blockchain/instructions.md)
- [Уҡыу һорауҙары](/ba/reference/queries.md#assets-nfts-and-rwas)
- [Torii мөрәжәғәт нөктәләре](/ba/reference/torii-endpoints.md#app-and-sora-route-families)
