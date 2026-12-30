---
translation_locale: ka
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# რეალური აქტივები {#real-world-assets}

რეალური აქტივები (RWA) აღწერს ჯაჭვის გარეთ არსებულ აქტივებს, რომელთა მფლობელობა ან კონტროლი ჯაჭვზე აღირიცხება. Iroha-ში RWA არის რეესტრში რეგისტრირებული ლოტი გენერირებული იდენტიფიკატორით, მფლობელი ანგარიშით, რაოდენობით, საქმიანი მეტამონაცემებით, წარმომავლობითა და სასიცოცხლო ციკლის არასავალდებულო კონტროლით.

::: warning

ნაგულისხმევი შემსრულებელი ყოველ RWA ინსტრუქციას უარყოფს, გენეზისის ბლოკშიც. ქსელში, რომელიც მას იყენებს, RWA მონაცემების წაკითხვა შეგიძლიათ, მაგრამ მოთხოვნები არაფერს აბრუნებს, რადგან ლოტს ვერავინ დაარეგისტრირებს. RWA-ის გამოსაყენებლად ქსელმა უნდა დააყენოს [შემსრულებელი](/ka/blockchain/permissions.md#runtime-validators), რომელიც `RwaInstructionBox`-ს უშვებს. გვერდის დანარჩენი ნაწილი აღწერს, რას აკეთებს ინსტრუქციები ასეთ ქსელში.

:::

ჯაჭვის გარეთ არსებული აქტივის წარმოსადგენად ნაგულისხმევი შემსრულებლის მქონე ქსელში გამოიყენეთ [რიცხვითი აქტივი](/ka/blockchain/assets.md) დაყოფადი რაოდენობისთვის, [NFT](/ka/blockchain/nfts.md) ერთი ნივთისთვის ან [ობლიგაცია](/ka/blockchain/financial-instruments.md#bonds) ვალისთვის.

RWA რიცხვითი აქტივების ბალანსებისგან განსხვავდება:

- რიცხვითი აქტივი ურთიერთჩანაცვლებადი ბალანსია, რომელიც ანგარიშს აქვს
- NFT უნიკალური ჩანაწერია ჯაჭვზე, რომელსაც ერთი მფლობელი ჰყავს
- RWA ლოტია, რომელსაც შეიძლება ჰქონდეს საქმიანი მეტამონაცემები, რაოდენობა, დაკავებები, გაყინვები, გამოსყიდვის მდგომარეობა, წარმომავლობა და კონტროლერის პოლიტიკა

RWA გამოიყენეთ, როცა რეესტრმა ჯაჭვის გარეთ არსებული კონკრეტული ლოტი უნდა წარმოადგინოს და არა მხოლოდ ურთიერთჩანაცვლებადი ბალანსი.

## RWA ლოტი {#rwa-lot}

RWA ლოტი შეიცავს:

- `id`: RWA-ის გენერირებული კანონიკური იდენტიფიკატორი, რომელიც ჩანს როგორც `<hash>$<domain>`
- `owned_by`: ანგარიში, რომელიც ლოტს ამჟამად ფლობს
- `quantity`: ლოტით წარმოდგენილი ამჟამად არსებული რაოდენობა
- `spec`: რაოდენობის სპეციფიკაცია, მაგალითად ათობითი ნიშნების რაოდენობა
- `primary_reference`: მთავარი მითითება ჯაჭვის გარეთ არსებულ ქვითარზე, სერტიფიკატზე, ინვოისზე ან რეგისტრის ჩანაწერზე
- `status`: საქმიანი სტატუსის არასავალდებულო ტექსტი
- `metadata`: კომპაქტური JSON ველები საქმიანი კონტექსტისა და ინდექსაციისთვის
- `parents`: საწყისი ლოტები, რომლებისგანაც ეს ლოტი მიიღეს
- `controls`: კონტროლერი ანგარიშები, კონტროლერის როლები და კონტროლერის ჩართული ოპერაციები
- `is_frozen` და `held_quantity`: სასიცოცხლო ციკლის მდგომარეობა, რომლის დაცვასაც შესრულების გარემო უზრუნველყოფს

ჯაჭვზე შენახული შიგთავსი კომპაქტური უნდა იყოს. დიდი იურიდიული დოკუმენტები, ინსპექტირების დასკვნები და აუდიტის მასალა WSV-ის გარეთ შეინახეთ, RWA-ის მეტამონაცემებში კი დაიჯესტი, URI, SoraFS-ის გზა ან მანიფესტის მითითება ჩაწერეთ.

## იდენტიფიკატორები {#identifiers}

`RegisterRwa` არ იღებს გამომძახებლის არჩეულ `id`-ს და არც ველს `owner`. ტრანზაქციის უფლებამოსილი ანგარიში საწყისი `owned_by` ანგარიში ხდება, `RwaId`-ს კი შესრულების გარემო სამიზნე დომენში აგენერირებს.

RWA ID-ის ტექსტური ფორმაა:

```text
<generated-hash>$<domain>
```

მაგალითად:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

აპლიკაციებმა თავიანთი საქმიანი იდენტიფიკატორი `primary_reference`-ში ან `metadata`-ში უნდა შეინახონ, ტრანზაქციის დაფიქსირების შემდეგ კი გენერირებული `RwaId` `RwaEvent::Created`-ით, `FindRwas`-ით, `/v1/rwas`-ით ან ექსპლორერის მარშრუტებით უნდა გაიგონ.

## სასიცოცხლო ციკლი {#lifecycle}

RWA-სთან მუშაობის გავრცელებული პროცესებია:

| ოპერაცია | ქცევა |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | დომენში ქმნის ლოტს გენერირებული ID-ით; ტრანზაქციის უფლებამოსილი ანგარიში `owned_by` ხდება. |
| `TransferRwa` | რაოდენობა სხვა ანგარიშზე გადააქვს. სრულმა გადაცემამ შეიძლება `owned_by` შეცვალოს. ნაწილობრივი გადაცემა ცალკე შვილობილ ლოტს ქმნის გენერირებული ID-ით. |
| `HoldRwa` | აკავებს რაოდენობას. სჭირდება კონფიგურირებული კონტროლერი და `hold_enabled`. |
| `ReleaseRwa` | ათავისუფლებს დაკავებულ რაოდენობას. სჭირდება კონფიგურირებული კონტროლერი და `hold_enabled`. |
| `FreezeRwa` | ბლოკავს მფლობელის ჩვეულებრივ ოპერაციებს. სჭირდება კონფიგურირებული კონტროლერი და `freeze_enabled`. |
| `UnfreezeRwa` | კვლავ რთავს მფლობელის ჩვეულებრივ ოპერაციებს. სჭირდება კონფიგურირებული კონტროლერი და `freeze_enabled`. |
| `RedeemRwa` | რაოდენობას მიმოქცევიდან სამუდამოდ აკლებს. როცა `redeem_enabled` ჭეშმარიტია, მისი გაგზავნა მფლობელს ან კონტროლერს შეუძლია. |
| `MergeRwas` | აერთიანებს ერთი დომენისა და სპეციფიკაციის მშობელი ლოტების რაოდენობებს გენერირებულ შვილობილ ლოტში. შვილობილ ლოტს კონტროლი არ აქვს. |
| `ForceTransferRwa` | რაოდენობა კონტროლერის პროცესით გადააქვს. სჭირდება კონფიგურირებული კონტროლერი და `force_transfer_enabled`. |
| `SetRwaControls` | ანაცვლებს ლოტის კონტროლის პოლიტიკას. სჭირდება მფლობელი ან კონტროლერი. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | აახლებს ლოტის მეტამონაცემებს. სჭირდება მფლობელი ან კონტროლერი; გაყინულ ლოტებს კონტროლერი სჭირდება. |

დაკავებული რაოდენობის გადარიცხვა, გაერთიანება, გამოსყიდვა ან იძულებითი გადარიცხვა შეუძლებელია. სანამ ლოტი გაყინულია, მისი გადარიცხვა, გაერთიანება ან გამოსყიდვა მხოლოდ კონტროლერს შეუძლია.

ინსტრუქცია `UnregisterRwa` არ არსებობს. ჯაჭვის გარეთ არსებული ლოტი `RedeemRwa`-ით ხმარებიდან ამოიღეთ, როცა წარმოდგენილი რაოდენობა მიწოდებულია, მოხმარებულია, მასზე ანგარიშსწორება დასრულებულია ან ის სხვაგვარად გამოვიდა ბრუნვიდან.

## მეტამონაცემები და კონტროლი {#metadata-and-controls}

მეტამონაცემები გამოიყენეთ მოკლე ფაქტებისთვის, რომლებიც აპლიკაციებს ლოტის ამოცნობასა და შემოწმებაში ეხმარება:

- აქტივის კლასი, ემიტენტი, კასტოდიანი ან რეგისტრის მითითება
- საწყობის, საცავის, ISIN-ის, ინვოისის ან სერტიფიკატის იდენტიფიკატორები
- დამოწმებებისა და იურიდიული დოკუმენტების შიგთავსის ჰეშები
- SoraFS-ის გზები ან მანიფესტის მითითებები მტკიცებულებების უფრო დიდი ნაკრებებისთვის
- დაფარვის თარიღის, იურისდიქციის ან შესაბამისობის ტეგები, რომლებსაც ჯაჭვის გარეთ მომუშავე სერვისები იყენებს

`RwaControlPolicy`-ს ეს ველები აქვს:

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

კონტროლერ ანგარიშებსა და როლებს მხოლოდ იმ ოპერაციების შესრულება შეუძლია, რომლებიც შესაბამისი ლოგიკური ალმებითაა ჩართული. პოლიტიკას ნებადართული გადარიცხვების სია არ აქვს.

## მოთხოვნები, მოვლენები და API {#queries-events-and-apis}

რეგისტრირებული RWA ლოტების ჩამოსათვლელად გამოიყენეთ [`FindRwas`](/ka/reference/queries.md#assets-nfts-and-rwas). აპლიკაციებს, რომლებსაც განახლებები რეალურ დროში სჭირდება, შეუძლია გამოიწეროს [`Rwa` მონაცემთა მოვლენები](/ka/blockchain/filters.md#data-event-filters) ლოტის შექმნის, მფლობელის შეცვლის, გაყოფის, გაერთიანების, გამოსყიდვის, გაყინვის, გაყინვის მოხსნის, დაკავების, გათავისუფლების, იძულებითი გადაცემის, კონტროლის შეცვლისა და მეტამონაცემების შესახებ.

Torii იძლევა ჯაჭვის მდგომარეობის მარშრუტებს, როგორიცაა `/v1/rwas` და `/v1/rwas/query`, და ექსპლორერის მარშრუტებს, როგორიცაა `/v1/explorer/rwas` და `/v1/explorer/rwas/{rwa_id}`, როცა მარშრუტების ეს ჯგუფი ჩართულია. კვანძის პასუხის ზუსტი ფორმისთვის გენერირებულმა კლიენტებმა მიმდინარე [`/openapi.json`](/ka/reference/torii-endpoints.md#common-endpoints) დოკუმენტს უნდა მიანიჭონ უპირატესობა.

### მოსინჯვა Taira-ზე {#try-it-on-taira}

შეამოწმეთ, არის თუ არა ამჟამად საჯარო Taira-ზე რეგისტრირებული RWA ლოტები:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

ჩამოთვალეთ RWA მარშრუტები, რომლებსაც Taira-ს მიმდინარე OpenAPI დოკუმენტი აჩვენებს:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

როცა ქსელში ლოტები არ არის, `items`-ის ცარიელი შედეგი მოსალოდნელია. რეგისტრაცია, გადარიცხვა, დაკავება, გაყინვა და გამოსყიდვა ხელმოწერილი ტრანზაქციებია.

## მოსინჯვა {#try-it}

ქვემოთ მოცემული მაგალითები იყენებს Python SDK-ის საშუალებებს ნაწილიდან [საერთო მომზადება](/ka/guide/tutorials/python.md#shared-setup). ტრანზაქციის გაგზავნამდე ანგარიშების ID-ები, პირადი გასაღებები და გენერირებული ლოტების ID-ები თქვენი ქსელის მნიშვნელობებით შეცვალეთ. მაგალითები, რომლებიც რეესტრს ცვლის, მხოლოდ იმ ქსელში მუშაობს, რომლის შემსრულებელიც RWA ინსტრუქციებს უშვებს.

მათ ორი საერთო დამხმარე ფუნქცია აქვს. `NETWORK_ID` და `CHAIN_DISCRIMINANT` თქვენს ქსელს განსაზღვრავს, `authority_fee_payment` კი საკომისიოს ხელმომწერ ანგარიშს ახდევინებს:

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

### RWA API მარშრუტების მოძიება {#discover-rwa-api-routes}

ეს მაგალითი მხოლოდ კითხულობს და მომუშავე Torii კვანძს ეკითხება, აპლიკაციებისთვის განკუთვნილი რომელი RWA მარშრუტებია ჩართული:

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

თუ სია ცარიელია, კვანძი RWA ინსტრუქციებსა და მოთხოვნებს შეიძლება Torii-ს სხვა API-ით მაინც უჭერდეს მხარს, მაგრამ JSON მარშრუტების ამ არასავალდებულო ჯგუფს არ იძლევა.

### საწყობის ქვითრის რეგისტრაცია {#register-a-warehouse-receipt}

მონახაზი გამოიყენეთ, როცა ერთი საქმიანი მოქმედება ერთ ხელმოწერილ ტრანზაქციად უნდა იქცეს. საქმიანი ქვითრის ნომერი `primary_reference`-ში იწერება; რეესტრის ID ტრანზაქციის დაფიქსირების შემდეგ გენერირდება.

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

ტრანზაქციის დაფიქსირების შემდეგ ანგარიშის კუთვნილი ლოტები ჩამოთვალეთ, რომ RWA-ს გენერირებული ID იპოვოთ:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

კვანძებს, რომლებზეც ექსპლორერის მარშრუტებია ჩართული, საქმიანი მითითების დაბრუნებაც შეუძლია:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### შემოწმების დადასტურება და საკომისიოს განაწილება {#verify-an-inspection-and-split-fees}

გამოიყენეთ ახალი ქვითარი და კვანძი ჩართული დამთვალიერებლით. ერთი ტრანზაქციით Alice-ი უხდის ავტორს `ROSE_ASSET`-ის ორ ერთეულს, შუამავალს კი ერთს, შემდეგ პარტიის ასივე ერთეულს Bob-ს გადასცემს. ქსელის საკომისიოსთვის თანხა ცალკე გამოყავით.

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

მაგალითი ინსპექტორის როლს ასახავს. რეალური მიწოდებისას ანგარიში და ხელმოწერილი განცხადება შეინახეთ ჯაჭვის გარეთ და ინსპექტორის საჯარო გასაღები დამოუკიდებელი არხით მიიღეთ. კლიენტი ამოწმებს ხელმოწერას. რეესტრში განცხადების ჰეში იწერება.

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

`Applied`-ის შემდეგ შეამოწმეთ მფლობელი, ჰეში და ამ ტრანზაქციის ორივე ჩარიცხვა. თუ დრო ამოიწურა, ხელახლა ცდამდე მოძებნეთ ტრანზაქცია ნაჩვენები ჰეშით.

### გადაცემა დროებითი დაკავებით {#transfer-with-a-temporary-hold}

გამოიყენეთ ჯაჭვის მიერ დაბრუნებული გენერირებული RWA ID. ეს მაგალითი გულისხმობს, რომ `alice` მფლობელია და ამავე დროს კონტროლერად არის კონფიგურირებული, `hold_enabled`-ით.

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

როცა ჯაჭვის გარეთ მიმდინარე პროცესი წარმატებით დასრულდება, გააგზავნეთ `ReleaseRwa`:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### კონტროლისა და აუდიტის მეტამონაცემების დამატება {#add-controls-and-audit-metadata}

კონტროლი და მეტამონაცემები ერთმანეთისგან ცალკეა. კონტროლი კონტროლერის პოლიტიკისთვის გამოიყენეთ, მეტამონაცემები კი — ფაქტებისთვის, რომელთა ჩვენებაც აპლიკაციებს ან აუდიტორებს სჭირდება:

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

### რაოდენობის გამოსყიდვა ან ხმარებიდან ამოღება {#redeem-or-retire-quantity}

`RedeemRwa` გააგზავნეთ მას შემდეგ, რაც ჯაჭვის გარეთ არსებული წარმოდგენილი აქტივი მიწოდებულია, მოხმარებულია, ხმარებიდან ამოღებულია ან მიმოქცევიდან სხვაგვარად გავიდა. ის გაგზავნილ რაოდენობას ლოტს სამუდამოდ აკლებს. ლოტს `redeem_enabled` უნდა ჰქონდეს. ხელმომწერი მფლობელი ან კონტროლერი უნდა იყოს.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### გაყინვა შესაბამისობის შემოწმებისას {#freeze-during-compliance-review}

`FreezeRwa` გააგზავნეთ, როცა ჯაჭვის გარეთ მიმდინარე შემოწმების გამო მფლობელის ჩვეულებრივი ოპერაციები უნდა დაიბლოკოს. ხელმომწერი კონტროლერი უნდა იყოს. ლოტს `freeze_enabled` უნდა ჰქონდეს.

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

შემოწმების წარმატებით დასრულების შემდეგ გააგზავნეთ `UnfreezeRwa`:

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

### ინვოისით მისაღები თანხა {#invoice-receivable}

ინვოისი RWA ლოტად წარმოადგინეთ: ინვოისის ნომერი `primary_reference`-სა და მეტამონაცემებში შეინახეთ. რეგისტრაციის შემდეგ გადაცემისა და გამოსყიდვისთვის გენერირებული ID გამოიყენეთ.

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

როცა მოთხოვნა დაფინანსდება ან გადახდილი იქნება, გამოიყენეთ ინვოისის ლოტის გენერირებული ID:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

ჯაჭვის გარეთ ანგარიშსწორების შემდეგ გამოისყიდეთ წარმოდგენილი ოდენობა:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### ნახშირბადის კრედიტის ხმარებიდან ამოღება {#carbon-credit-retirement}

გააგზავნეთ `RedeemRwa`, რომ გამოყენებული ნახშირბადის კრედიტები მიმოქცევიდან ამოიღოთ. ჯაჭვის გარეთ არსებული სერტიფიკატი ან რეგისტრის დამადასტურებელი საბუთი მეტამონაცემებში შეინახეთ:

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

### ორი ლოტის გაერთიანება {#merge-two-lots}

გააერთიანეთ ლოტები, როცა ჯაჭვის გარეთ ორი პოზიცია ერთიანდება. საწყისი ლოტები ერთსა და იმავე დომენში უნდა იყოს და რაოდენობის ერთი და იგივე სპეციფიკაცია უნდა ჰქონდეს. შვილობილი ლოტის ID-ს შესრულების გარემო აგენერირებს.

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

Python ტრანზაქციის სრული მაგალითი იხილეთ გვერდზე [რეალური აქტივები](/ka/guide/tutorials/python.md#real-world-assets).

## დაკავშირებული დოკუმენტები {#related-docs}

- [აქტივები](/ka/blockchain/assets.md)
- [მეტამონაცემები](/ka/blockchain/metadata.md)
- [Iroha-ს სპეციალური ინსტრუქციები](/ka/blockchain/instructions.md)
- [მოთხოვნები](/ka/reference/queries.md#assets-nfts-and-rwas)
- [Torii-ს ენდპოინტები](/ka/reference/torii-endpoints.md#app-and-sora-route-families)
