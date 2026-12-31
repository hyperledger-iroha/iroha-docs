---
translation_locale: kk
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Нақты әлем активтері {#real-world-assets}

Нақты әлем активтері (RWA) иелігі немесе бақылауы тізбекте қадағаланатын, блокчейннен тыс активтерді модельдейді. Iroha жүйесінде RWA — жасалған идентификаторы, иесінің аккаунты, мөлшері, бизнес метадеректері, шығу тегі және міндетті емес өмірлік цикл бақылау параметрлері бар, тіркелген тізілім лоты.

::: warning

Әдепкі орындаушы модуль әрбір RWA нұсқауын, соның ішінде генезис блогында да, қабылдамайды. Ондай модульді пайдаланатын желіде RWA деректерін оқи аласыз, бірақ ешкім лот тіркей алмайтындықтан, сұраулар ештеңе қайтармайды. RWA пайдалану үшін желі `RwaInstructionBox` нұсқауларына жол беретін [орындаушы модульді](/kk/blockchain/permissions.md#runtime-validators) орнатуы тиіс. Беттің қалған бөлігінде нұсқаулардың осындай желіде не істейтіні сипатталады.

:::

Блокчейннен тыс активті әдепкі орындаушы модулі бар желіде көрсету үшін бөлінетін мөлшерге [сандық активті](/kk/blockchain/assets.md), жеке затқа [NFT токенін](/kk/blockchain/nfts.md) немесе қарызға [облигацияны](/kk/blockchain/financial-instruments.md#bonds) пайдаланыңыз.

RWA сандық актив баланстарынан ерекшеленеді:

- сандық актив — аккаунт ұстайтын өзара алмастырылатын баланс
- NFT — бір иесі бар, тізбектегі бірегей жазба
- RWA — бизнес метадеректерін, мөлшерді, уақытша ұстап қалуларды, мұздатуларды, өтеу күйін, шығу тегін және контроллер саясатын қамти алатын лот

Тізілімде өзара алмастырылатын баланс қана емес, блокчейннен тыс нақты лот көрсетілуі керек болғанда RWA пайдаланыңыз.

## RWA лоты {#rwa-lot}

RWA лоты мыналарды қамтиды:

- `id`: жасалған канондық RWA идентификаторы, `<hash>$<domain>` түрінде көрсетіледі
- `owned_by`: лоттың ағымдағы иесі болып табылатын аккаунт
- `quantity`: лот білдіретін, қазір айналымда қалған мөлшер
- `spec`: ондық таңбалар саны сияқты мөлшер сипаттамасы
- `primary_reference`: блокчейннен тыс негізгі түбіртекке, сертификатқа, шот-фактураға немесе тізбеге сілтеме
- `status`: бизнес мәртебесінің міндетті емес мәтіні
- `metadata`: бизнес контексті мен индекстеуге пайдаланылатын ықшам JSON өрістері
- `parents`: осы лот алынған бастапқы лоттар
- `controls`: контроллер аккаунттар, контроллер рөлдер және қосылған контроллер операциялары
- `is_frozen` және `held_quantity`: орындау ортасы сақталуын қамтамасыз ететін өмірлік цикл күйі

Тізбектегі мазмұнды ықшам ұстаңыз. Үлкен заң құжаттарын, тексеру есептерін және аудит бумаларын WSV құрылымынан тыс сақтап, RWA метадеректеріне дайджест, URI, SoraFS жолын немесе манифест сілтемесін жазыңыз.

## Идентификаторлар {#identifiers}

`RegisterRwa` шақырушы таңдаған `id` мәнін де, `owner` өрісін де қабылдамайды. Транзакцияның уәкілетті аккаунты бастапқы `owned_by` аккаунтына айналады, ал орындау ортасы нысаналы доменде `RwaId` мәнін жасайды.

RWA ID-інің мәтін түрі:

```text
<generated-hash>$<domain>
```

Мысалы:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Қолданбалар өз бизнес идентификаторын `primary_reference` немесе `metadata` ішінде сақтап, транзакция бекітілгеннен кейін жасалған `RwaId` мәнін `RwaEvent::Created`, `FindRwas`, `/v1/rwas` немесе блокчейн шолғышының маршруттары арқылы табуы керек.

## Өмірлік цикл {#lifecycle}

Жиі кездесетін RWA жұмыс процестері:

| Операция | Әрекеті |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | Доменде ID-і автоматты түрде жасалатын лот жасайды; транзакцияның уәкілетті аккаунты `owned_by` болады. |
| `TransferRwa` | Мөлшерді басқа аккаунтқа жылжытады. Толық аударым `owned_by` мәнін өзгерте алады. Ішінара аударым жасалған ID-і бар бөлек туынды лот жасайды. |
| `HoldRwa` | Мөлшерді резервке қояды. Конфигурацияланған контроллер және `hold_enabled` қажет. |
| `ReleaseRwa` | Ұсталып қалған мөлшерді босатады. Конфигурацияланған контроллер және `hold_enabled` қажет. |
| `FreezeRwa` | Иенің кәдімгі операцияларын бұғаттайды. Конфигурацияланған контроллер және `freeze_enabled` қажет. |
| `UnfreezeRwa` | Иенің кәдімгі операцияларын қайта қосады. Конфигурацияланған контроллер және `freeze_enabled` қажет. |
| `RedeemRwa` | Мөлшерді айналымнан біржола шегереді. `redeem_enabled` мәні true болғанда оны ие немесе контроллер жібере алады. |
| `MergeRwas` | Домені мен сипаттамасы бірдей бастапқы лоттардың мөлшерлерін жасалатын туынды лотқа біріктіреді. Туынды лотта бақылау параметрлері болмайды. |
| `ForceTransferRwa` | Мөлшерді контроллер процесі арқылы жылжытады. Конфигурацияланған контроллер және `force_transfer_enabled` қажет. |
| `SetRwaControls` | Лоттың бақылау саясатын алмастырады. Ие немесе контроллер қажет. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | Лот метадеректерін жаңартады. Ие немесе контроллер қажет; мұздатылған лоттарға контроллер қажет. |

Ұсталып қалған мөлшерді аударуға, біріктіруге, өтеуге немесе мәжбүрлі түрде аударуға болмайды. Лот мұздатылған кезде оны тек контроллер ғана аудара, біріктіре немесе өтей алады.

`UnregisterRwa` нұсқауы жоқ. Білдірілген мөлшер жеткізілгенде, тұтынылғанда, ол бойынша есеп айырысылғанда немесе ол басқаша айналымнан шығарылғанда, блокчейннен тыс лотты `RedeemRwa` арқылы есептен шығарыңыз.

## Метадеректер және бақылау құралдары {#metadata-and-controls}

Метадеректерді қолданбаларға лотты анықтауға және тексеруге көмектесетін ықшам фактілер үшін пайдаланыңыз:

- актив класы, эмитент, кастодиан немесе тізбеге сілтеме
- қойма, сейф, ISIN, шот-фактура немесе сертификат идентификаторлары
- аттестациялар мен заң құжаттарының мазмұн хэштері
- дәлелдердің үлкенірек бумаларына арналған SoraFS жолдары немесе манифест сілтемелері
- блокчейннен тыс қызметтер пайдаланатын өтеу мерзімі, юрисдикция немесе талаптарға сәйкестік тегтері

`RwaControlPolicy` мына өрістерден тұрады:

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

Контроллер аккаунттар мен рөлдер тек тиісті логикалық жалаушалар қосқан операцияларды ғана орындай алады. Саясатта аударымға рұқсат етілгендер тізімі жоқ.

## Сұраулар, оқиғалар және API {#queries-events-and-apis}

Тіркелген RWA лоттарының тізімін алу үшін [`FindRwas`](/kk/reference/queries.md#assets-nfts-and-rwas) пайдаланыңыз. Нақты уақыттағы жаңартулар қажет қолданбалар [`Rwa` деректер оқиғаларына](/kk/blockchain/filters.md#data-event-filters) жазыла алады; олар лоттың жасалуын, иесінің өзгеруін, бөлінуін, біріктірілуін, өтелуін, мұздатылуын, мұздатудың алынуын, ұсталып қалуын, босатылуын, мәжбүрлі түрде аударылуын, бақылау параметрлерінің және метадеректерінің өзгеруін хабарлайды.

Torii `/v1/rwas` және `/v1/rwas/query` сияқты тізбек күйінің маршруттарын, сондай-ақ сол маршруттар тобы қосулы болғанда `/v1/explorer/rwas` және `/v1/explorer/rwas/{rwa_id}` сияқты блокчейн шолғышының маршруттарын ұсынады. Түйін қайтаратын жауаптың дәл құрылымын білу үшін жасалған клиенттер жұмыс істеп тұрған түйіннің [`/openapi.json`](/kk/reference/torii-endpoints.md#common-endpoints) құжатын пайдаланғаны дұрыс.

### Taira желісінде сынап көру {#try-it-on-taira}

Жалпыға ашық Taira желісінде қазір тіркелген RWA лоттары бар-жоғын тексеріңіз:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Жұмыс істеп тұрған Taira OpenAPI құжаты ұсынатын RWA маршруттарының тізімін шығарыңыз:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Желіде лоттар болмаса, `items` нәтижесінің бос болуы — қалыпты жағдай. Тіркеу, аудару, ұстап қалу, мұздату және өтеу — қол қойылатын транзакциялар.

## Сынап көру {#try-it}

Төмендегі мысалдар [Ортақ баптау](/kk/guide/tutorials/python.md#shared-setup) бөліміндегі Python SDK интерфейстерін пайдаланады. Транзакцияны жібермес бұрын аккаунт ID-лерін, жеке кілттерді және жасалған лот ID-лерін өз желіңіздің мәндерімен алмастырыңыз. Тізілімді өзгертетін мысалдар тек орындаушы модулі RWA нұсқауларына жол беретін желіде жұмыс істейді.

Оларда екі ортақ көмекші бар. `NETWORK_ID` мен `CHAIN_DISCRIMINANT` желіңізді анықтайды, ал `authority_fee_payment` комиссияны қол қоятын аккаунтқа төлетеді:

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

### RWA API маршруттарын табу {#discover-rwa-api-routes}

Бұл тек оқу мысалы жұмыс істеп тұрған Torii түйінінен қолданбаларға арналған қай RWA маршруттары қосулы екенін сұрайды:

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

Тізім бос болса, түйін RWA нұсқаулары мен сұрауларын басқа Torii API арқылы бәрібір қолдауы мүмкін, бірақ міндетті емес JSON маршруттар тобын ұсынбайды.

### Қойма қолхатын тіркеу {#register-a-warehouse-receipt}

Бір іскерлік әрекет бір қол қойылған транзакцияға айналуы тиіс болса, жоба-нұсқаны пайдаланыңыз. Іскерлік түбіртек нөмірі `primary_reference` өрісіне жазылады; тізілім идентификаторы транзакция бекітілгеннен кейін жасалады.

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

Транзакция бекітілгеннен кейін жасалған RWA ID-ін табу үшін аккаунтқа тиесілі лоттардың тізімін шығарыңыз:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

Блокчейн шолғышының маршруттары қосылған түйіндер бизнес сілтеме нөмірін де қайтара алады:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Тексеру нәтижесін растау және төлемдерді бөлу {#verify-an-inspection-and-split-fees}

Жаңа түбіртекті және шолғышы қосылған түйінді пайдаланыңыз. Alice бір транзакцияда авторға екі, делдалға бір `ROSE_ASSET` бірлігін төлейді де, тауар партиясының барлық 100 бірлігін Bob-қа аударады. Желі ақысына бөлек қаражат қалдырыңыз.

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

Бұл мысал инспектордың жұмысын көрсетеді. Нақты жеткізу кезінде есеп пен қол қойылған мәлімдемені тізбектен тыс сақтап, инспектордың ашық кілтін тәуелсіз арнамен алыңыз. Клиент қолтаңбаны тексереді. Тізілімге мәлімдеменің хеші жазылады.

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

`Applied` нәтижесінен кейін иесін, хешті және осы транзакциядағы екі түсімді тексеріңіз. Уақыт бітсе, қайталап жібермес бұрын көрсетілген хеш бойынша іздеңіз.

### Уақытша ұстап қалумен аудару {#transfer-with-a-temporary-hold}

Тізбек қайтарған, жасалған RWA ID-ін пайдаланыңыз. Бұл мысал `alice` ие болып табылады және `hold_enabled` қосулы контроллер ретінде де конфигурацияланған деп есептейді.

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

Блокчейннен тыс процесс сәтті аяқталғаннан кейін `ReleaseRwa` жіберіңіз:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### Бақылау құралдарын және аудит метадеректерін қосу {#add-controls-and-audit-metadata}

Бақылау параметрлері мен метадеректер бөлек. Бақылау параметрлерін контроллер саясаты үшін, ал метадеректерді қолданбалар немесе аудиторлар көрсетуі керек фактілер үшін пайдаланыңыз:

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

### Мөлшерді өтеу немесе айналымнан шығару {#redeem-or-retire-quantity}

Білдірілген блокчейннен тыс актив жеткізілгеннен, тұтынылғаннан, айналымнан шығарылғаннан немесе басқаша алып тасталғаннан кейін `RedeemRwa` жіберіңіз. Бұл жіберілген мөлшерді лоттан біржола шегереді. Лотта `redeem_enabled` қосулы болуы тиіс. Қол қоюшы ие немесе контроллер болуы тиіс.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### Сәйкестікті тексеру кезінде мұздату {#freeze-during-compliance-review}

Блокчейннен тыс тексеру иенің кәдімгі операцияларын бұғаттауы керек болғанда `FreezeRwa` жіберіңіз. Қол қоюшы контроллер болуы тиіс. Лотта `freeze_enabled` қосулы болуы тиіс.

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

Тексеру сәтті өткеннен кейін `UnfreezeRwa` жіберіңіз:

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

### Шот-фактура бойынша дебиторлық берешек {#invoice-receivable}

Шот-фактураны RWA лоты ретінде көрсету үшін оның нөмірін `primary_reference` өрісінде және метадеректерде сақтаңыз. Тіркелгеннен кейін жасалған ID-ді аудару мен өтеу үшін пайдаланыңыз.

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

Дебиторлық берешек қаржыландырылғанда немесе төленгенде, жасалған шот-фактура лотының ID-сін пайдаланыңыз:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

Блокчейннен тыс есеп айырысудан кейін білдірілген соманы өтеңіз:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### Көміртегі кредитін айналымнан шығару {#carbon-credit-retirement}

Пайдаланылған көміртегі кредиттерін айналымнан шығару үшін `RedeemRwa` жіберіңіз. Блокчейннен тыс сертификатты немесе тізбе дәлелдемесін метадеректерде сақтаңыз:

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

### Екі лотты біріктіру {#merge-two-lots}

Блокчейннен тыс екі позиция біріктірілгенде лоттарды біріктіріңіз. Бастапқы лоттар бір доменде болуы және бірдей мөлшер сипаттамасын пайдалануы тиіс. Туынды лоттың ID-ін орындау ортасы жасайды.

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

Python транзакциясының толық мысалын [Нақты әлем активтері](/kk/guide/tutorials/python.md#real-world-assets) бөлімінен қараңыз.

## Қатысты құжаттар {#related-docs}

- [Активтер](/kk/blockchain/assets.md)
- [Метадеректер](/kk/blockchain/metadata.md)
- [Iroha арнайы нұсқаулары](/kk/blockchain/instructions.md)
- [Сұраулар](/kk/reference/queries.md#assets-nfts-and-rwas)
- [Torii соңғы нүктелері](/kk/reference/torii-endpoints.md#app-and-sora-route-families)
