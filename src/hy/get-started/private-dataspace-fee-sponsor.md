---
translation_locale: hy
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: ee1e6a7908ff1ef0de0a53f50039055b91b370a2664beca00af54094e5ae2141
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Տվյալների մասնավոր տարածքի միջնորդավճարների հովանավորում {#sponsor-fees-for-a-private-dataspace}

Միջնորդավճարների հովանավորությունը թույլ է տալիս օգտատերերին գործարքներ ուղարկել առանց XOR ունենալու։ Գործարքը շարունակում է ստորագրել օգտատերը։ Միջնորդավճարի ստորագրված բաժնում նշվում է հովանավորի ծրագիրը, և մատյանը միջնորդավճարը գանձում է այն մնացորդից, որը հովանավորը ներդրել է այդ ծրագրում։

Հովանավորի ծրագիրը շղթայում պահվող գրառում է, որը պատկանում է մեկ հաշվի։ Այն ունի՝

1. վերանայում, այսինքն՝ կանոնների և ծախսման սահմանաչափերի ֆիքսված հավաքածու
2. ֆոնդ, այսինքն՝ միայն այս ծրագրի համար առանձնացված մնացորդ
3. ընդգրկված օգտատերեր, որոնց միջնորդավճարները կարող են գանձվել ծրագրից

Կլիենտն ընտրում է մեկ կոնկրետ ծրագիր և վերանայում՝

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

Եթե հովանավորը չի կարող վճարել, գործարքը մերժվում է։ Մատյանը երբեք գումարը դրա փոխարեն չի գանձում օգտատիրոջից։

Այս էջը ներկայացնում է երկու տարածված սխեմա՝

- **Օգտատերերի համար անվճար գրառումներ**. հովանավորը վճարում է XOR-ով, իսկ օգտատերը ոչինչ չի վճարում։
- **Միջնորդավճարներ տեղային թոքենով**. օգտատերը հովանավորին վճարում է հավելվածի թոքենով, իսկ հովանավորը ցանցին վճարում է XOR-ով։

::: warning Հովանավորությունը գործում է միայն գլոբալ մատյանում
Այս ուղեցույցն օգտագործեք, երբ ձեր տվյալների տարածքը հանրային ցանցի գոտի է, օրինակ՝ `restricted` գոտի Taira-ում։ Դրա գործարքների միջնորդավճարները վճարվում են ցանցի XOR-ով։

Մատյանի սեփական արմատն աշխատեցնող տվյալների մասնավոր տարածքն ինքն է սահմանում միջնորդավճարի իր արժույթը, որը գոյություն ունի միայն այդ տվյալների տարածքում, և մերժում է հովանավորների ծրագրերը։ Դրա օգտատերերը պետք է ունենան այդ արժույթից։
:::

Նախ օգտագործեք Taira-ն կամ մասնավոր փորձարկման ցանց։ Տվյալների նոր մասնավոր տարածքն օպերատորի և կառավարման փոփոխություն է. կլիենտի կազմաձևումն այն չի ստեղծում։

## Արժեքների օրինակներ {#example-values}

Ստորև բերված հրամաններն օգտագործում են հետևյալ տեղապահները՝

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

Օգտագործեք հաշիվների կանոնիկ I105 ID-ներ, եթե ձեր տեղակայման մեջ նույն հաշիվների համար ակտիվ այլանուններ չկան։

## 1. Տվյալների տարածքի նախապատրաստում {#_1-prepare-the-dataspace}

Սկսեք տվյալների մասնավոր տարածքի գրացանկի և երթուղավորման աշխատանքից, որը նկարագրված է [Միացում SORA Nexus-ի տվյալների տարածքներին](/hy/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace) էջում։ Օպերատորի համար նախատեսված հատվածն այսպիսի տեսք ունի՝

```toml
[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

Գոտին լինում է `public` կամ `restricted`։ Տվյալների տարածքի ID-ն ածանցվում է `manifest_hash`-ից։ Երթուղավորման կանոնը համապատասխանում է մեկ կոնկրետ հաշվի, հրահանգի անվան կամ երկուսին միասին։

Նախքան օգտատերերի գործարքներին անցնելը ստուգեք, որ՝

- մասնավոր գոտին երևում է հանգույցի `/status` պատասխանում
- օգտատերերի հաշիվներն ընդունվում են սկզբնական միացման ձեր մասնավոր գործընթացով
- հովանավորի հաշիվը գոյություն ունի
- ցանցի միջնորդավճարների քաղաքականության մեջ նշված է հովանավորների պահառության հաշիվ (քայլ 5)

## 2. Ակտիվների գրանցում տվյալների տարածքում {#_2-register-assets-in-the-dataspace}

Գրանցեք ակտիվների այն սահմանումները, որոնք օգտատերերը կունենան տվյալների մասնավոր տարածքում, նախքան դրանք հավելվածի տրամաբանության մեջ օգտագործելը։ Տեղային թոքենով միջնորդավճարի սխեմայի համար ձեռնարկն օգտագործում է `usage#billing.team`-ը՝

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

Նախ կարգավորեք դոմենը և SNS վարձակալությունը, որոնց պատկանում է ակտիվի անվանատարածքը։ `$BILLING_DOMAIN`-ի համար ստեղծեք գաղտնի տվյալներ չպարունակող `AliasSetupPlanRequestV1` մտադրություն, որը ներառում է `team` տվյալների տարածքի թվային ID-ն, կանոնիկ սեփականատիրոջը, վարձակալության ժամկետը և գնահատման ընթացիկ պահապան արժեքը՝

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

Ապա գրանցեք ակտիվի սահմանումը։ Կանոնիկ `--id`-ն ակտիվի սահմանման ID-ն է ցանցի մակարդակում։ Այլանունն այն է, ինչ մշակողներն ու վերջնական օգտատերերը պետք է օգտագործեն տվյալների տարածքի կոդում՝

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

Սկզբնական միացման ընթացքում տեղային թոքեն թողարկեք օգտատիրոջ համար կամ փոխանցեք նրան՝

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

Ստուգեք օգտատիրոջ մնացորդը՝

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

Նույն սխեման օգտագործեք տվյալների տարածքի հավելվածային ակտիվների համար։ Յուրաքանչյուր թոքենի համար գրանցեք ակտիվի մեկ սահմանում, յուրաքանչյուրին տվեք տվյալների տարածքի այլանուն և SDK-ի կոդում հղում կատարեք այլանունին՝ ակտիվների սահմանումների կանոնիկ ID-ները կոդում կոշտ գրելու փոխարեն։

## 3. Օգտատերերի այլանունների գրանցում {#_3-register-user-aliases}

Հաշիվները շարունակում են լինել կանոնիկ I105 հաշվի ID-ներ։ Օգտատերերին տեսանելի անունները հաշիվների այլանուններն են, և այլանունները պետք է լինեն զգայուն տվյալներ չպարունակող հանրային անուններ, օրինակ՝ `alice@team` կամ `alice@members.team`։ Որպես այլանուն մի օգտագործեք հեռախոսահամարներ կամ էլ. փոստի հասցեներ։ Դրանց տեղը հաջորդ բաժնում նկարագրված մասնավոր նույնացուցիչների գործընթացն է։

Այլանունի կարգավորումն օգտագործում է նույն դեկլարատիվ պլանավորողը, ինչ դոմենի կարգավորումը։ Թող SDK-ն կամ սկզբնական միացման ծառայությունը ստեղծի գաղտնի տվյալներ չպարունակող `AliasSetupPlanRequestV1` մտադրություն, որի հաշվի այլանունի գրառումը վերաբերում է `$USER`-ին, ընտրում է հիմնական դերը, ամրակայում է տվյալների տարածքի թվային ID-ն և պարունակում վարձավճարի գնահատման ընթացիկ պահապան արժեքը։ Ապա պլանավորեք և կիրառեք այն որպես մեկ ատոմար գործարք՝

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

Եթե օգտատերը չպետք է վճարի XOR, կարգավորման գործարքը կազմելու և ուղարկելու համար օգտագործեք հաստատված սկզբնական միացման ծառայությունը, որն աջակցում է հովանավորությանը։ Վարձակալության ձեռքբերումը և այլանունի կապակցումը մի բաժանեք հավելվածի անկախ գործարքների։

Երբ այլանունը կապակցված է, ստուգեք այն CLI-ից՝

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

Նոր հաշիվներ ստեղծելու համար նախընտրեք սկզբնական միացման ծառայություն, որը կազմում է `NewAccount`՝ կայուն `uaid`-ով և, անհրաժեշտության դեպքում, սկզբնական `label`-ով։ `account register --id` պարզ հրամանը գրանցում է միայն հաշվի կանոնիկ ID-ն։

## 4. Հեռախոսահամարների և էլ. փոստի հասցեների գաղտնիության պահպանում {#_4-keep-phone-numbers-and-email-addresses-private}

Հաշվի այլանունը հանրային անուն է և չպետք է պարունակի անձնական հեռախոսահամար կամ էլ. փոստի հասցե։ Անձնական կոնտակտային տվյալները մի ներառեք գործարքների մետատվյալներում, լոգերում և գլոբալ վիճակում։

Եթե օգտատերերին պետք է հնարավոր լինի գտնել հեռախոսահամարով կամ էլ. փոստի հասցեով, օգտագործեք [RAM-LFE նույնացուցչի հայտ](/hy/blockchain/ram-lfe.md#claim-an-identifier)։ Այն մատյանում պահում է միայն անթափանց նույնացուցիչ, սակայն քաղաքականության սեփականատերը և սպասարկող հանգույցը տեսնում են սկզբնական արժեքը։ Գաղտնագրված մուտքային տվյալներով հայտերը հասանելի չեն։ Միջնորդավճարների հովանավորությունը կախված չէ այս քայլից։

## 5. Միջնորդավճարների քաղաքականության ստուգում {#_5-check-the-fee-policy}

Միջնորդավճարները շղթայի վիճակի մաս են, ոչ թե հանգույցի կազմաձևման։ Գենեզիսը սահմանում է `root_fees_v1` անունով մեկ հատուկ պարամետր՝

| Դաշտ | Նշանակություն |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | Միջնորդավճարի արժույթը. գլոբալ մատյանում դա ցանցի XOR-ն է |
| `fee_sink_account_id` | Հաշիվը, որն ստանում է ոչ թե ոչնչացվող, այլ փոխանցվող միջնորդավճարները |
| `sponsor_vault_custody_account_id` | Հաշիվը, որը պահում է հովանավորների բոլոր ծրագրերի մնացորդները |
| `successful_claim_fee_exempt_authorities` | Հաշիվներ, որոնք հանրային XOR-ի հաջող ստացման համար միջնորդավճար չեն վճարում |
| `base_fee` | Գանձում յուրաքանչյուր սովորական գործարքի համար |
| `per_byte_fee` | Գանձում ստորագրված գործարքի յուրաքանչյուր բայթի համար |
| `per_instruction_fee` | Գանձում յուրաքանչյուր ներկառուցված հրահանգի համար |
| `per_gas_unit_fee` | Գանձում կատարման չափված գազի յուրաքանչյուր միավորի համար |

Nexus-ի գենեզիսի ձևանմուշում `per_instruction_fee`-ն `0.001` է, `per_gas_unit_fee`-ն՝ `0.00005`, իսկ մյուս երկու դրույքաչափերը՝ `0`։ Կառավարումը կարող է փոխել դրույքաչափերը և ստացող հաշիվը. փոփոխությունը գործում է հաջորդ բլոկից։ Արժույթը և հովանավորների պահառության հաշիվը գենեզիսից հետո փոխել հնարավոր չէ։

Ցանցի միջնորդավճարը ոչնչացվում է։ Հաջող գործարքը վճարում է կատարած աշխատանքի համար և երբեք չի գերազանցում իր ստորագրած սահմանաչափը։ Կատարման ընթացքում մերժված գործարքը նույնպես վճարում է իր աշխատանքի համար։ Ընդունման փուլում մերժված գործարքը ոչինչ չի վճարում։

## 6. Հովանավորի ստեղծում և ֆինանսավորում {#_6-create-and-fund-the-sponsor}

Անհրաժեշտության դեպքում գեներացրեք հովանավորի բանալիների զույգ՝

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

Հանրային բանալին փոխակերպեք ձեր ցանցի հաշվի ձևաչափին՝

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

Հովանավորի հաշիվը գրանցեք սկզբնական միացման ձեր մասնավոր գործընթացով՝

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

Հովանավորին XOR ուղարկեք գանձարանից, ստացման հաշվից կամ մեկ այլ ֆինանսավորված հաշվից՝

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

Taira-ում փորձարկումների համար օգտագործեք հանրային ֆոսեթը, ինչպես ցույց է տրված [Փորձարկման XOR-ի ստացում Taira-ում](/hy/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) էջում։

### Վերանայման կազմում {#write-the-revision}

Կանոններն ու սահմանաչափերը պահպանեք `revision.json`-ում։ Այս վերանայումը վճարում է հավելվածի թոքենի փոխանցումների և լոգի հաղորդագրությունների համար, այն էլ միայն ընդգրկված օգտատերերի փոխարեն՝

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- Կանոնը թվարկում է կոնկրետ գործողություններ։ Ընդհանրացնող նշան չկա, և համապատասխանող արգելող կանոնը գերակա է թույլատրողի նկատմամբ։ Սելեկտորները կարող են նշել նաև տեղակայված պայմանագիր՝ իր կոդի հեշով ու մուտքի կետերով, IVM ծրագրի կոնկրետ հեշ կամ բազմաստորագրային գործողություններ։
- `per_transaction`-ը մեկ գործարքի առավելագույն արժեքն է։ Մյուս սահմանաչափերը վերաբերում են բլոկին, ամբողջ ծրագրին և մեկ օգտատիրոջը `epoch_length_blocks` երկարությամբ էպոխայում։ Չորսն էլ պետք է զրոյից մեծ լինեն։
- `reserve_floor`-ը այն մնացորդն է, որը հովանավորությունը չի կարող օգտագործել։
- Վերանայումը հնարավոր չէ խմբագրել։ Կանոնը կամ սահմանաչափը փոխելու համար նախապատրաստեք 2-րդ վերանայումը։

### Ծրագրի ստեղծում, ֆինանսավորում և ակտիվացում {#create-fund-and-activate-the-program}

Հովանավորը ստորագրում է այս հինգ հրահանգները՝ այս հերթականությամբ։ CLI-ն դրանց համար առանձին հրաման չունի, ուստի այս օրինակում օգտագործվում է Python SDK-ն՝

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id`-ն միակ հաշիվն է, որը կարող է ստանալ ֆոնդից դուրս բերվող գումարը։ Այն պետք է գրանցված լինի, և հետագայում այն փոխել հնարավոր չէ։ `activate_at_height`-ը ամենավաղ բլոկն է, որից վերանայումը կարող է ուժի մեջ մտնել։ Ակտիվացումը մերժվում է, եթե ծրագիրը չունի առնվազն մեկ ընդգրկված օգտատեր և տվյալների տարածքի լռելյայն ծրագիր չէ կամ եթե դրա ֆոնդում չկա առնվազն `reserve_floor`-ի և `per_transaction`-ի գումարը։

Հովանավորը կարող է պատվիրակել այս աշխատանքը։ `CanManageFeeSponsorProgram`-ը թույլ է տալիս մեկ այլ հաշվի կառավարել մեկ հովանավորի բոլոր ծրագրերը։ `CanEnrollFeeSponsorProgram`-ը թույլ է տալիս հաշվին օգտատերեր ընդգրկել մեկ ծրագրում և հեռացնել նրանց։ Գումար դուրս բերել կարող է միայն հենց հովանավորը։

## 7. Օգտատիրոջ ընդգրկում {#_7-enroll-a-user}

Յուրաքանչյուր նոր օգտատիրոջ հաշիվ ընդգրկեք ծրագրում, օրինակ՝ ձեր սկզբնական միացման ծառայությունից՝

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

Հաշվի ID-ն կարող եք ընդգրկել նախքան հաշվի գոյությունը։ Այդ դեպքում դրա առաջին հովանավորվող գործարքը կարող է գրանցել հաշիվը, եթե որևէ կանոն թույլատրում է այդ հրահանգը։ Ընդգրկումը որևէ հրահանգ կատարելու թույլտվություն չի տալիս։

Բոլոր նրանց ընդգրկելու համար, ում գործարքներն ուղղորդվում են դեպի ձեր տվյալների տարածք, վերանայման իրավասության ռեժիմը սահմանեք `enrolled_or_route_default` և խնդրեք օպերատորներին նշել ծրագիրը տվյալների տարածքների գրացանկում՝

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

Սկզբնական միացման ծառայությունների համար լոգում գրանցեք՝

- օգտատիրոջ հաշիվը
- հովանավորի ծրագիրը և վերանայումը
- տվյալների տարածքը կամ հավելվածը
- հաստատման հայտը կամ կառավարման որոշումը

## 8. Հովանավորվող գործարքի ուղարկում {#_8-submit-a-sponsored-transaction}

Ծրագիրն ընտրեք միջնորդավճարի գլոբալ ընտրանքներով՝

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

Յուրաքանչյուր ուղարկում անցնում է նույն հաջորդականությամբ։ CLI-ն և SDK-ի օժանդակ ֆունկցիաները դա անում են ձեր փոխարեն՝

1. Ծրագրով և վերանայմամբ կազմեք ճշգրիտ չստորագրված գործարքը։
2. `POST /v1/fees/quote`-ը ստորագրեք օգտատիրոջ բանալիով։ Հանգույցը պատասխանում է գանձումներով, ծրագրի մնացած սահմանաչափով և յուրաքանչյուր գանձման առավելագույնով։
3. Այդ առավելագույնները նշեք գործարքում, ստորագրեք և ուղարկեք այն։

Գնահատումը գումար չի պահուստավորում։ Հանգույցը նորից է ստուգում, երբ ընդունում է գործարքը, և այդ ժամանակ պահուստավորում է ստորագրված առավելագույնը, մինչև բլոկը դառնա վերջնական։

| SDK | Հովանավորի ընտրություն | Գնահատում և ստորագրում | Ծրագրի ընթերցում |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

Միջնորդավճարի կարգավորումները մի դրեք գործարքի մետատվյալներում։ `fee_sponsor`, `gas_asset_id` և `gas_limit` բանալիները մերժվում են։

## Տարբերակ 1. օգտատերերը միջնորդավճար չեն վճարում {#pattern-1-users-pay-no-fees}

Օգտագործեք սա, երբ ցանցի բոլոր միջնորդավճարներն իր վրա է վերցնում հավելվածը կամ օպերատորը։

Մշակողի ստուգացանկ՝

1. Օգտատիրոջ սովորական գործարքի բովանդակությունը թողեք անփոփոխ։
2. Որպես միջնորդավճար վճարող ընտրեք հովանավորի ծրագիրը և վերանայումը։
3. Ստացեք գնահատումը, ապա ստորագրեք որպես օգտատեր։
4. Ուղարկեք տվյալների մասնավոր տարածքի երթուղով։

Օգտատիրոջ հաշվին XOR մնացորդ անհրաժեշտ չէ։ Ծրագրի ֆոնդում `reserve_floor`-ից վեր պետք է մնա բավարար XOR՝ միջնորդավճարները ծածկելու համար։

## Տարբերակ 2. օգտատերերը վճարում են տեղային թոքենով {#pattern-2-users-pay-a-local-token}

Օգտագործեք սա, երբ օգտատերերը XOR չպետք է ունենան, բայց տվյալների տարածքին այնուամենայնիվ անհրաժեշտ է հավելվածի ներքին միջնորդավճար, կրեդիտների ծախս կամ քվոտայի թոքեն։

Այս սխեմայում տեղային թոքենը հավելվածի վճարում է։ Այն ցանցի միջնորդավճարի ակտիվը չէ։ Ցանցի միջնորդավճարը շարունակում է XOR-ով վճարել հովանավորը։

Օրինակ՝ տվյալների մասնավոր տարածքում օգտագործեք տեղային թոքեն՝

```text
usage#billing.team
```

Օգտատերերին `usage#billing.team`-ով ապահովեք սկզբնական միացման, բաժանորդագրության երկարաձգման կամ քվոտայի հատկացման ժամանակ։ Ապա օգտատիրոջ գործարքը դարձրեք ատոմար՝

1. տեղային թոքենները փոխանցեք օգտատիրոջից հովանավորին
2. կատարեք հավելվածի պահանջված գործողությունը
3. ընտրեք հովանավորի ծրագիրը, որպեսզի XOR-ը վճարի հովանավորը

CLI-ով նվազագույն արագ ստուգումը պարզապես տեղային թոքենի փոխանցումն է՝ XOR-ով հովանավորված՝

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

Իրական հավելվածում տեղային թոքենով վճարումը մի ուղարկեք որպես առանձին, առանց երաշխիքի գործարք։ Կազմեք մեկ ստորագրված գործարք, որը պարունակում է և՛ վճարումը, և՛ գործարար հրահանգը, կամ տրամադրեք պայմանագրի մուտքի կետ, որը տեղային թոքենը գանձում է նախքան գործարար գործողությունը կիրառելը։

Փոխակերպման քաղաքականությունը պահեք ձեր հավելվածում կամ պայմանագրում՝

- որ գործողությունը տեղային թոքենի քանի միավոր արժե
- ինչպես է տեղային թոքենի մուտքը համապատասխանում հովանավորի XOR-ի համալրումներին
- ինչ է տեղի ունենում, երբ օգտատիրոջ մնացորդը չափազանց փոքր է
- ինչ է տեղի ունենում, երբ ծրագրի ֆոնդը կամ բյուջեն սպառվում է

Գործարքի յուրաքանչյուր հրահանգ, այդ թվում՝ թոքենի փոխանցումը, պետք է համապատասխանի ծրագրի վերանայման թույլատրող կանոններից մեկին։

## Ձախողված հովանավորվող գործարքների վրիպազերծում {#debug-failed-sponsored-transactions}

Մերժումը պարունակում է կայուն կոդ, նշում, թե արդյոք կրկնափորձը կարող է օգնել, մատյանի բարձրությունը, ինչպես նաև ծրագիրը և վերանայումը՝

| Կոդ | Ինչ ստուգել |
| --- | --- |
| `program_not_found`, `revision_not_found` | Հարցման մեջ նշված ծրագրի ID-ն կամ վերանայման համարը։ |
| `program_not_active`, `revision_not_active` | Ծրագիրը նախապատրաստված է, դադարեցված կամ փակման փուլում, կամ ակտիվ է մեկ այլ վերանայում։ |
| `beneficiary_not_eligible` | Օգտատերն ընդգրկված չէ, և երթուղին չունի համապատասխան լռելյայն ծրագիր։ |
| `operation_not_allowed`, `operation_denied` | Հրահանգին չի համապատասխանում ոչ մի թույլատրող կանոն, կամ համապատասխանում է արգելող կանոն։ |
| `fee_asset_not_covered` | Վերանայումը միջնորդավճարի արժույթի համար բյուջե չունի։ |
| `program_transaction_limit_exceeded` | Միջնորդավճարը գերազանցում է `per_transaction`-ը։ |
| `program_block_budget_exhausted` | Սպասեք հաջորդ բլոկին։ |
| `program_epoch_budget_exhausted`, `beneficiary_epoch_budget_exhausted` | Սպասեք հաջորդ էպոխային կամ ակտիվացրեք ավելի բարձր սահմանաչափով վերանայում։ |
| `vault_insufficient` | Ֆինանսավորեք ծրագիրը։ Մնացորդը պետք է մնա `reserve_floor`-ից բարձր։ |
| `signed_limit_exceeded` | Պահանջեք նոր գնահատում և նորից ստորագրեք։ |
| `invalid_program_configuration` | Տվյալների տարածքն աշխատեցնում է մատյանի սեփական արմատը, կամ ծրագրի գրառումն անվավեր է։ |

2-րդ սխեմայով աշխատելիս վրիպազերծման ժամանակ ստուգեք նաև հովանավորի ազատ XOR-ը, որով համալրում եք ֆոնդը, և օգտատիրոջ թոքենների մնացորդը՝

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## Հովանավորի շահագործում {#operate-the-sponsor}

Հովանավորին վերաբերվեք որպես գանձարանի հաշվի՝

- հովանավորի առանձին բանալիներ պահեք փորձարկման ցանցի, նախաարտադրական միջավայրի և հիմնական ցանցի համար
- ահազանգեք, նախքան ֆոնդի մնացորդը կհասնի `reserve_floor`-ին
- սահմանեք չափված տրաֆիկին համապատասխան սահմանաչափեր՝ ցածր `per_beneficiary_epoch`-ով
- սահմանափակեք հովանավորվող գրառումների հաճախականությունը ձեր հավելվածում կամ դարպասում
- հանեք օգտատերերին ծրագրից, երբ նրանք լքում են տվյալների տարածքը
- համադրեք օգտատերերի գործարքների հեշերը, տեղային թոքենով վճարումները և յուրաքանչյուր գործարքի արդյունքում եղած միջնորդավճարի անդորրագիրը

Մեկ օգտատիրոջ համար հովանավորությունը դադարեցրեք `UnenrollFeeSponsorBeneficiary`-ով։ Ամբողջ ծրագիրը դադարեցրեք `PauseFeeSponsorProgram`-ով՝

| Հրահանգ | Ազդեցություն |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | Մերժում է նոր հովանավորությունները։ Ֆոնդի գումարը կարելի է դուրս բերել |
| `BeginCloseFeeSponsorProgram` | Սկսում է դադարեցված ծրագրի փակումը |
| `WithdrawFeeSponsorProgram` | Դադարեցված կամ փակվող ծրագրի ֆոնդի մնացորդն ուղարկում է վճարումների հաշվին |
| `CloseFeeSponsorProgram` | Վերջնականապես փակում է ծրագիրը։ Դրա անունը հնարավոր չէ նորից օգտագործել |

Python SDK-ն դրանցից յուրաքանչյուրի համար ունի կառուցող մեթոդ, օրինակ՝ `Instruction.pause_fee_sponsor_program`։

## Հարակից էջեր {#related-pages}

- [Միացում SORA Nexus-ի տվյալների տարածքներին](/hy/get-started/sora-nexus-dataspaces.md)
- [Iroha 3-ի կառավարում CLI-ով](/hy/get-started/operate-iroha-via-cli.md)
- [Ակտիվներ](/hy/blockchain/assets.md)
- [Թույլտվություններ](/hy/blockchain/permissions.md)
- [Թույլտվության թոքեններ](/hy/reference/permissions.md)
