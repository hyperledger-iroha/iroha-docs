---
translation_locale: am
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የገሃዱ ዓለም ንብረቶች {#real-world-assets}

የገሃዱ ዓለም ንብረቶች (RWA) ከሰንሰለቱ ውጭ ያሉ ንብረቶችን ይወክላሉ። የእነዚህን ንብረቶች ባለቤትነት ወይም ቁጥጥር በሰንሰለቱ ላይ ይከታተላሉ። በIroha ውስጥ RWA በመዝገቡ ላይ የተመዘገበ ጥቅል ነው። ሥርዓቱ ያመነጨለት መታወቂያ፣ የባለቤት መለያ፣ መጠን፣ የንግድ ሜታዳታና የአመጣጥ ታሪክ አሉት። እንደ አስፈላጊነቱ የሕይወት ዑደቱ መቆጣጠሪያዎችም ሊኖሩት ይችላሉ።

::: warning

ነባሪው አስፈጻሚ በጀነሲስ ብሎክ ውስጥም ጭምር ሁሉንም የRWA ትእዛዞች ውድቅ ያደርጋል። ይህን አስፈጻሚ በሚጠቀም መረብ ላይ የRWA ውሂብ ማንበብ ይችላሉ፣ ግን ማንም ጥቅል መመዝገብ ስለማይችል የንባብ ጥያቄዎቹ ምንም አይመልሱም። RWA ለመጠቀም አውታረ መረቡ `RwaInstructionBox`ን የሚቀበል [አስፈጻሚ](/am/blockchain/permissions.md#runtime-validators) መጫን አለበት። ቀሪው የገጹ ክፍል ትእዛዞቹ በእንዲህ ያለ መረብ ላይ የሚፈጽሙትን ይገልጻል።

:::

ነባሪውን አስፈጻሚ በሚጠቀም መረብ ላይ ከሰንሰለቱ ውጭ ያለን ንብረት ለመወከል፣ ሊከፋፈል ለሚችል መጠን [በቁጥር የሚለካ ንብረት](/am/blockchain/assets.md)፣ ለአንድ ነጠላ ንጥል [NFT](/am/blockchain/nfts.md)፣ ለዕዳ ደግሞ [ቦንድ](/am/blockchain/financial-instruments.md#bonds) ይጠቀሙ።

RWA በቁጥር ከሚገለጹ የንብረት ቀሪ ሒሳቦች ይለያሉ፦

- በቁጥር የሚገለጽ ንብረት በአንድ መለያ የተያዙ እርስ በርስ የሚተካኩ ዩኒቶች ቀሪ ሒሳብ ነው
- NFT አንድ ባለቤት ብቻ ያለውና በሰንሰለቱ ላይ የሚገኝ ልዩ የመዝገብ ግቤት ነው
- RWA የንግድ ሜታዳታ፣ መጠን፣ ተይዘው የቆዩ መጠኖች፣ እገዳዎች፣ የመዋጀት ሁኔታ፣ የአመጣጥ ታሪክና የተቆጣጣሪ ፖሊሲ ሊኖሩት የሚችል ጥቅል ነው

መዝገቡ እርስ በርስ የሚተካኩ ዩኒቶችን ቀሪ ሒሳብ ብቻ ከማሳየት ባለፈ ከሰንሰለቱ ውጭ ያለን የተወሰነ ጥቅል መወከል ሲኖርበት RWA ይጠቀሙ።

## የRWA ጥቅል {#rwa-lot}

የRWA ጥቅል የሚከተሉትን ይይዛል፦

- `id`፦ ሥርዓቱ ያመነጨው መደበኛ የRWA መታወቂያ። በ`<hash>$<domain>` ቅርጽ ይታያል
- `owned_by`፦ በአሁኑ ጊዜ የጥቅሉ ባለቤት የሆነው መለያ
- `quantity`፦ ጥቅሉ ከሚወክለው መጠን ውስጥ ገና በስርጭት ላይ ያለው
- `spec`፦ የመጠን አገላለጽ ዝርዝር፣ ለምሳሌ ከአሥርዮሽ ነጥቡ በኋላ የሚመጡ አኃዞች ብዛት
- `primary_reference`፦ ከሰንሰለቱ ውጭ ያለውን ደረሰኝ፣ የምስክር ወረቀት፣ የክፍያ መጠየቂያ ወይም መዝገብ የሚጠቁም ዋና ማጣቀሻ
- `status`፦ የንግድ ሁኔታውን የሚገልጽ አማራጭ ጽሑፍ
- `metadata`፦ የንግድ አውዱን ለማሳየትና መረጃ ጠቋሚ ለማዘጋጀት የሚያገለግሉ አጭር የJSON መስኮች
- `parents`፦ ይህ ጥቅል የተፈጠረባቸው መነሻ ጥቅሎች
- `controls`፦ የተቆጣጣሪ መለያዎች፣ የተቆጣጣሪ ሚናዎችና ለተቆጣጣሪዎች የነቁ ክዋኔዎች
- `is_frozen` እና `held_quantity`፦ ራንታይሙ የሚያስከብረው የሕይወት ዑደት ሁኔታ

በሰንሰለቱ ላይ የሚቀመጠውን ይዘት መጠን አነስተኛ ያድርጉ። ትልልቅ የሕግ ሰነዶችን፣ የቁጥጥር ሪፖርቶችንና የኦዲት ሰነዶች ጥቅሎችን ከWSV ውጭ ያከማቹ። ከዚያ የሃሽ ውጤት፣ URI፣ የSoraFS ዱካ ወይም የገላጭ ፋይል ማጣቀሻ በRWA ሜታዳታ ውስጥ ያስገቡ።

## መታወቂያዎች {#identifiers}

`RegisterRwa` ጠሪው የመረጠውን `id` አይቀበልም፣ የ`owner` መስክም አይቀበልም። ለግብይቱ ኃላፊነት ያለበት መለያ የመጀመሪያው የ`owned_by` መለያ ይሆናል። ራንታይሙም `RwaId`ን በታለመው ጎራ ውስጥ ያመነጫል።

የRWA ID በጽሑፍ ሲገለጽ የሚከተለውን ቅርጽ ይይዛል፦

```text
<generated-hash>$<domain>
```

ለምሳሌ፦

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

መተግበሪያዎች የንግድ መታወቂያቸውን በ`primary_reference` ወይም በ`metadata` ውስጥ ማስቀመጥ ይገባቸዋል። ግብይቱ ከጸደቀ በኋላ ሥርዓቱ ያመነጨውን `RwaId` ከ`RwaEvent::Created`፣ ከ`FindRwas`፣ ከ`/v1/rwas` ወይም ከመዝገብ አሳሹ የመዳረሻ መስመሮች ስብስብ ማግኘት ይገባቸዋል።

## የሕይወት ዑደት {#lifecycle}

ከተለመዱት የRWA የሥራ ሂደቶች መካከል የሚከተሉት ይገኙበታል፦

| ክዋኔ | አሠራር |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | በአንድ ጎራ ውስጥ ሥርዓቱ ID የሚያመነጭለት ጥቅል ይፈጥራል። ለግብይቱ ኃላፊነት ያለበት መለያ `owned_by` ይሆናል። |
| `TransferRwa` | መጠንን ወደ ሌላ መለያ ያስተላልፋል። ሙሉውን ማስተላለፍ `owned_by`ን ሊቀይር ይችላል። በከፊል ሲተላለፍ ሥርዓቱ ID የሚያመነጭለት የተለየ ንዑስ ጥቅል ይፈጠራል። |
| `HoldRwa` | የተወሰነ መጠን ይዞ ያቆያል። በውቅሩ የተመደበ ተቆጣጣሪና `hold_enabled` ያስፈልጋሉ። |
| `ReleaseRwa` | ተይዞ የቆየውን መጠን ይለቃል። በውቅሩ የተመደበ ተቆጣጣሪና `hold_enabled` ያስፈልጋሉ። |
| `FreezeRwa` | የባለቤቱን መደበኛ ክዋኔዎች ያግዳል። በውቅሩ የተመደበ ተቆጣጣሪና `freeze_enabled` ያስፈልጋሉ። |
| `UnfreezeRwa` | የባለቤቱን መደበኛ ክዋኔዎች እንደገና ያነቃል። በውቅሩ የተመደበ ተቆጣጣሪና `freeze_enabled` ያስፈልጋሉ። |
| `RedeemRwa` | የተወሰነ መጠን በቋሚነት ከስርጭት ያስወጣል። የ`redeem_enabled` እሴት እውነት ሲሆን ባለቤቱ ወይም ተቆጣጣሪ ሊያስገባው ይችላል። |
| `MergeRwas` | ጎራቸውና ዝርዝር መግለጫቸው አንድ የሆነ የመነሻ ጥቅሎችን መጠን በአንድ አዲስ ተዋጽኦ ጥቅል ውስጥ ያጣምራል። አዲሱ ጥቅል የቁጥጥር ዘዴዎች የሉትም። |
| `ForceTransferRwa` | በተቆጣጣሪው የሥራ ሂደት በኩል መጠንን ያስተላልፋል። በውቅሩ የተመደበ ተቆጣጣሪና `force_transfer_enabled` ያስፈልጋሉ። |
| `SetRwaControls` | የጥቅሉን የቁጥጥር ፖሊሲ በአዲስ ይተካል። ይህን ማድረግ የሚችለው ባለቤቱ ወይም ተቆጣጣሪ ነው። |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | የጥቅሉን ሜታዳታ ያዘምናል። ይህን ማድረግ የሚችለው ባለቤቱ ወይም ተቆጣጣሪ ነው። ጥቅሉ ከታገደ ግን ተቆጣጣሪ ብቻ ነው ማዘመን የሚችለው። |

ለብቻው ተይዞ የቆየን መጠን ማስተላለፍ፣ ማዋሃድ፣ መዋጀት ወይም በግድ ማስተላለፍ አይቻልም። አንድ ጥቅል እንዳይንቀሳቀስ ታግዶ ሳለ ሊያስተላልፈው፣ ሊያዋህደው ወይም ሊዋጀው የሚችለው ተቆጣጣሪ ብቻ ነው።

`UnregisterRwa` የሚባል ትእዛዝ የለም። የተወከለው መጠን ለተቀባዩ ሲሰጥ፣ ፍጆታ ላይ ሲውል፣ ሒሳቡ ሲወራረድ ወይም በሌላ መንገድ ከስርጭት ሲወጣ ከሰንሰለቱ ውጭ ያለውን ጥቅል በ`RedeemRwa` ከአገልግሎት ያውጡ።

## ሜታዳታና መቆጣጠሪያዎች {#metadata-and-controls}

መተግበሪያዎች ጥቅሉን ለይተው እንዲያውቁና እንዲያረጋግጡ የሚረዱ አጫጭር መረጃዎችን በሜታዳታ ውስጥ ያስቀምጡ፦

- የንብረት ምድብ፣ አውጪ፣ በአደራ የሚጠብቅ አካል ወይም የመዝገብ ማጣቀሻ
- የመጋዘን፣ የካዝና፣ የISIN፣ የክፍያ መጠየቂያ ወይም የምስክር ወረቀት መታወቂያዎች
- የምስክርነቶችና የሕግ ሰነዶች ይዘት ሃሾች
- ለትልልቅ የማስረጃ ጥቅሎች የSoraFS ዱካዎች ወይም የገላጭ ፋይል ማጣቀሻዎች
- ከሰንሰለቱ ውጭ ያሉ አገልግሎቶች የሚጠቀሙባቸው የክፍያ ጊዜ መድረሻ፣ የሕግ ሥልጣን ክልል ወይም የደንብ ተገዢነት መለያ ምልክቶች

`RwaControlPolicy` የሚከተሉት መስኮች አሉት፦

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

ተቆጣጣሪ መለያዎችና ሚናዎች ሊፈጽሙ የሚችሉት በየተጓዳኙ የቡሊያን ማብሪያና ማጥፊያ የነቁ ክዋኔዎችን ብቻ ነው። ፖሊሲው ዝውውር የተፈቀደላቸውን አካላት ዝርዝር አይይዝም።

## የንባብ ጥያቄዎች፣ ክስተቶችና API {#queries-events-and-apis}

የተመዘገቡትን የRWA ጥቅሎች ለመዘርዘር [`FindRwas`](/am/reference/queries.md#assets-nfts-and-rwas) ይጠቀሙ። ለውጦች ወዲያውኑ እንዲደርሷቸው የሚፈልጉ መተግበሪያዎች የ[`Rwa` ውሂብ ክስተቶች](/am/blockchain/filters.md#data-event-filters) እንዲደርሷቸው ሊመዘገቡ ይችላሉ። እነዚህም ጥቅል ሲፈጠር፣ ባለቤቱ ሲቀየር፣ ሲከፈል፣ ሲዋሃድ፣ ሲዋጅ፣ ሲታገድ፣ እገዳው ሲነሳ፣ መጠን ተይዞ ሲቆይና ሲለቀቅ፣ ጥቅሉ በግዳጅ ሲተላለፍ ወይም መቆጣጠሪያዎቹ ሲቀየሩ የሚፈጠሩ ክስተቶችንና የሜታዳታ ክስተቶችን ያካትታሉ።

Torii እንደ `/v1/rwas` እና `/v1/rwas/query` ያሉ የሰንሰለቱን ሁኔታ የሚያሳዩ የመዳረሻ መስመሮችን ያቀርባል። የመዝገብ አሳሹ የመዳረሻ መስመሮች ቡድን ከነቃ እንደ `/v1/explorer/rwas` እና `/v1/explorer/rwas/{rwa_id}` ያሉትንም ያቀርባል። በራስ ሰር የተፈጠሩ ደንበኞች አንድ ኖድ የሚመልሰውን ምላሽ ትክክለኛ መዋቅር ለማወቅ ኖዱ በቀጥታ ለሚያቀርበው [`/openapi.json`](/am/reference/torii-endpoints.md#common-endpoints) ሰነድ ቅድሚያ መስጠት ይገባቸዋል።

### በTaira ላይ ይሞክሩት {#try-it-on-taira}

በይፋዊው Taira ላይ በአሁኑ ጊዜ የተመዘገቡ የRWA ጥቅሎች መኖራቸውን ይፈትሹ፦

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Taira በቀጥታ የሚያቀርበው የOpenAPI ሰነድ የሚያሳያቸውን የRWA መዳረሻ መስመሮች ይዘርዝሩ፦

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

በአውታረ መረቡ ላይ ጥቅሎች ከሌሉ የ`items` ውጤት ባዶ መሆኑ የሚጠበቅ ነው። ምዝገባ፣ ማስተላለፍ፣ መጠን ይዞ ማቆየት፣ ጥቅልን ማገድና መዋጀት የተፈረሙ ግብይቶች ናቸው።

## ይሞክሩት {#try-it}

የሚከተሉት ምሳሌዎች በ[ጋራ ቅንብር](/am/guide/tutorials/python.md#shared-setup) የተገለጹትን የPython SDK በይነገጾች ይጠቀማሉ። ግብይት ከማስገባትዎ በፊት የመለያ ID፣ የግል ቁልፎችንና የመነጩትን የጥቅል ID በራስዎ አውታረ መረብ እሴቶች ይተኩ። መዝገቡን የሚቀይሩ ምሳሌዎች የሚሠሩት አስፈጻሚው የRWA ትእዛዞችን በሚቀበል አውታረ መረብ ላይ ብቻ ነው።

ምሳሌዎቹ ሁለት አጋዥ ክፍሎችን በጋራ ይጠቀማሉ። `NETWORK_ID` እና `CHAIN_DISCRIMINANT` አውታረ መረብዎን ይለያሉ፣ `authority_fee_payment` ደግሞ የሚፈርመው መለያ የአገልግሎት ክፍያውን እንዲከፍል ያደርጋል፦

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

### የRWA API መስመሮችን ማግኘት {#discover-rwa-api-routes}

ይህ ለንባብ ብቻ የሚያገለግል ምሳሌ በሥራ ላይ ያለን የTorii ኖድ ለመተግበሪያዎች ከተዘጋጁት የRWA መዳረሻ መስመሮች የትኞቹ እንደነቁ ይጠይቃል፦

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

ዝርዝሩ ባዶ ከሆነ ኖዱ አማራጭ የሆነውን የJSON መዳረሻ መስመሮች ቡድን እያቀረበ አይደለም። ይሁን እንጂ በሌሎች የTorii API በኩል የRWA ትእዛዞችንና የንባብ ጥያቄዎችን ሊደግፍ ይችላል።

### የመጋዘን ደረሰኝ መመዝገብ {#register-a-warehouse-receipt}

አንድ የንግድ ተግባር በአንድ የተፈረመ ግብይት መፈጸም ሲኖርበት ረቂቅ ይጠቀሙ። የንግድ ደረሰኙን ቁጥር በ`primary_reference` ውስጥ ያስገቡ። የመዝገቡ ID የሚመነጨው ግብይቱ ከጸደቀ በኋላ ነው።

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

ግብይቱ ከጸደቀ በኋላ የመነጨውን የRWA ID ለማግኘት መለያው ባለቤት የሆነባቸውን ጥቅሎች ይዘርዝሩ፦

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

የመዝገብ አሳሹን መስመሮች ያነቁ ኖዶች የንግድ ማጣቀሻውንም ሊመልሱ ይችላሉ፦

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### የምርመራ ውጤቱን ማረጋገጥና ክፍያን ማከፋፈል {#verify-an-inspection-and-split-fees}

አዲስ ደረሰኝና ማሰሻው የነቃበትን የአውታረ መረብ ነጥብ ይጠቀሙ። በአንድ ግብይት Alice ለፈጣሪው ሁለት ለደላላው ደግሞ አንድ የ`ROSE_ASSET` አሃድ ትከፍላለች። ከዚያም የእቃውን 100 አሃዶች በሙሉ ወደ Bob ታስተላልፋለች። ለአውታረ መረብ ክፍያ የተለየ ገንዘብ ያዘጋጁ።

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

ይህ ምሳሌ የተቆጣጣሪውን ሚና ያሳያል። በእውነተኛ ርክክብ ጊዜ ሪፖርቱንና የተፈረመውን መግለጫ ከሰንሰለቱ ውጭ ያስቀምጡ፤ የተቆጣጣሪውን ይፋዊ ቁልፍ ከገለልተኛ ምንጭ ያግኙ። ደንበኛው ፊርማውን ያረጋግጣል። መዝገቡ የመግለጫውን ሃሽ ይይዛል።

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

ከ`Applied` በኋላ ባለቤቱን፣ ሃሹንና ሁለቱን የገቢ ክፍያዎች ከግብይቱ ጋር ያረጋግጡ። ጊዜው ካለፈ እንደገና ከመሞከርዎ በፊት በታየው ሃሽ ይፈልጉ።

### ለጊዜው ከተያዘ መጠን ጋር ማስተላለፍ {#transfer-with-a-temporary-hold}

ሰንሰለቱ አመንጭቶ የመለሰውን የRWA ID ይጠቀሙ። ይህ ምሳሌ `alice` ባለቤት እንደሆነችና በውቅሩ ውስጥ `hold_enabled` ያላት ተቆጣጣሪ ሆናም እንደተመደበች ይወስዳል።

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

ከሰንሰለቱ ውጭ የሚከናወነው ሂደት ከተሳካ በኋላ `ReleaseRwa`ን ያስገቡ፦

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### መቆጣጠሪያዎችንና የኦዲት ሜታዳታን ማከል {#add-controls-and-audit-metadata}

መቆጣጠሪያዎችና ሜታዳታ የተለያዩ ናቸው። ለተቆጣጣሪ ፖሊሲ መቆጣጠሪያዎችን፣ መተግበሪያዎች ወይም ኦዲተሮች ማሳየት ለሚኖርባቸው መረጃዎች ደግሞ ሜታዳታን ይጠቀሙ፦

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

### መጠንን ማስመለስ ወይም ከአገልግሎት ማስወጣት {#redeem-or-retire-quantity}

ጥቅሉ የሚወክለው ከሰንሰለቱ ውጭ ያለው ንብረት ለተቀባዩ ከደረሰ፣ ጥቅም ላይ ውሎ ካለቀ፣ ከአገልግሎት ከወጣ ወይም በሌላ መንገድ ከስርጭት ከወጣ በኋላ `RedeemRwa`ን ያስገቡ። ይህ ትእዛዝ ያስገቡትን መጠን ከጥቅሉ ላይ በቋሚነት ይቀንሳል። ለጥቅሉ `redeem_enabled` መንቃት አለበት። ፈራሚው ባለቤቱ ወይም ተቆጣጣሪ መሆን አለበት።

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### የደንብ ተገዢነት ግምገማ በሚካሄድበት ጊዜ ማገድ {#freeze-during-compliance-review}

ከሰንሰለቱ ውጭ በሚደረግ ግምገማ ምክንያት የባለቤቱ መደበኛ ክዋኔዎች መታገድ ሲኖርባቸው `FreezeRwa`ን ያስገቡ። ፈራሚው ተቆጣጣሪ መሆን አለበት። ለጥቅሉ `freeze_enabled` መንቃት አለበት።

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

ጥቅሉ ግምገማውን ካለፈ በኋላ `UnfreezeRwa`ን ያስገቡ፦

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

### በክፍያ መጠየቂያ የሚሰበሰብ ገንዘብ {#invoice-receivable}

የክፍያ መጠየቂያን በRWA ጥቅል ለመወከል የመጠየቂያውን ቁጥር በ`primary_reference` እና በሜታዳታ ውስጥ ያስቀምጡ። ከምዝገባ በኋላ ለማስተላለፍና ለመዋጀት ሥርዓቱ ያመነጨውን ID ይጠቀሙ።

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

ሊሰበሰብ ባለው ሒሳብ ላይ ተመሥርቶ ፋይናንስ ሲሰጥ ወይም ሒሳቡ ሲከፈል ሥርዓቱ ለክፍያ መጠየቂያው ጥቅል ያመነጨውን ID ይጠቀሙ፦

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

ከሰንሰለቱ ውጭ ሒሳብ ከተወራረደ በኋላ ጥቅሉ የሚወክለውን መጠን ይዋጁ፦

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### የካርቦን ክሬዲትን ከአገልግሎት ማስወጣት {#carbon-credit-retirement}

ጥቅም ላይ የዋሉ የካርቦን ክሬዲቶችን ከስርጭት ለማስወጣት `RedeemRwa`ን ያስገቡ። ከሰንሰለቱ ውጭ ያለውን የምስክር ወረቀት ወይም የመዝገብ ማስረጃ በሜታዳታ ውስጥ ያስቀምጡ፦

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

### ሁለት ጥቅሎችን ማዋሃድ {#merge-two-lots}

ከሰንሰለቱ ውጭ በተናጠል የተያዙ ሁለት የንብረት ድርሻዎች ሲጠቃለሉ ጥቅሎቹን ያዋህዱ። መነሻ ጥቅሎቹ በአንድ ጎራ ውስጥ መገኘትና መጠኑን በአንድ ዓይነት ደንብ መግለጽ አለባቸው። የንዑስ ጥቅሉን ID የሚያመነጨው ራንታይሙ ነው።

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

ሙሉውን የPython ግብይት ምሳሌ ለማየት [የገሃዱ ዓለም ንብረቶች](/am/guide/tutorials/python.md#real-world-assets) የሚለውን ገጽ ይመልከቱ።

## ተዛማጅ ሰነዶች {#related-docs}

- [ንብረቶች](/am/blockchain/assets.md)
- [ሜታዳታ](/am/blockchain/metadata.md)
- [የIroha ልዩ ትእዛዞች](/am/blockchain/instructions.md)
- [የንባብ ጥያቄዎች](/am/reference/queries.md#assets-nfts-and-rwas)
- [የTorii የግንኙነት ነጥቦች](/am/reference/torii-endpoints.md#app-and-sora-route-families)
