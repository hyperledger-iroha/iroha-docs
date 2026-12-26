---
translation_locale: ka
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: ee1e6a7908ff1ef0de0a53f50039055b91b370a2664beca00af54094e5ae2141
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# საკომისიოების სპონსორობა კერძო მონაცემთა სივრცისთვის {#sponsor-fees-for-a-private-dataspace}

საკომისიოს სპონსორობა მომხმარებლებს ტრანზაქციების გაგზავნის საშუალებას აძლევს ისე, რომ XOR არ ჰქონდეთ. ტრანზაქციას ხელს კვლავ მომხმარებელი აწერს. საკომისიოს ხელმოწერილ ნაწილში სპონსორობის პროგრამაა დასახელებული და რეესტრი საკომისიოს იმ ბალანსიდან იღებს, რომელიც სპონსორმა ამ პროგრამაში შეიტანა.

სპონსორობის პროგრამა ჯაჭვზე შენახული ჩანაწერია, რომელსაც ერთი ანგარიში ფლობს. მას აქვს:

1. რევიზია — წესებისა და ხარჯვის ლიმიტების ფიქსირებული ნაკრები
2. საცავი — მხოლოდ ამ პროგრამისთვის გამოყოფილი ბალანსი
3. ჩარიცხული მომხმარებლები, რომლებსაც საკომისიოების მასზე გადატანა შეუძლიათ

კლიენტი ერთ კონკრეტულ პროგრამასა და რევიზიას ირჩევს:

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

თუ სპონსორს გადახდა არ შეუძლია, ტრანზაქცია უარიყოფა. რეესტრი სპონსორის ნაცვლად თანხას მომხმარებელს არასოდეს ჩამოაჭრის.

ეს გვერდი ორ გავრცელებულ სქემას აღწერს:

- **მომხმარებლის უფასო ჩაწერა**: სპონსორი იხდის XOR-ს, მომხმარებელი კი არაფერს.
- **საკომისიო ლოკალური ტოკენით**: მომხმარებელი სპონსორს აპლიკაციის ტოკენით უხდის, სპონსორი კი ქსელს XOR-ით.

::: warning სპონსორობა მხოლოდ გლობალურ რეესტრზე მუშაობს
გამოიყენეთ ეს სახელმძღვანელო, როცა თქვენი მონაცემთა სივრცე საჯარო ქსელის ზოლია, მაგალითად `restricted` ზოლი Taira-ზე. მისი ტრანზაქციები საკომისიოს ქსელის XOR-ით იხდის.

კერძო მონაცემთა სივრცე, რომელსაც რეესტრის საკუთარი ფესვი აქვს, საკომისიოს საკუთარ ვალუტას ადგენს, რომელიც მხოლოდ ამ მონაცემთა სივრცეში არსებობს, და სპონსორობის პროგრამებს უარყოფს. მის მომხმარებლებს ეს ვალუტა უნდა ჰქონდეთ.
:::

ჯერ Taira ან კერძო სატესტო ქსელი გამოიყენეთ. ახალი კერძო მონაცემთა სივრცე ოპერატორისა და მმართველობის დონის ცვლილებაა; ის კლიენტის კონფიგურაციით არ იქმნება.

## სამაგალითო მნიშვნელობები {#example-values}

ქვემოთ მოცემული ბრძანებები ამ ჩასანაცვლებელ მნიშვნელობებს იყენებს:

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

გამოიყენეთ ანგარიშების კანონიკური I105 ID-ები, თუ თქვენს განთავსებაში იმავე ანგარიშებს აქტიური ფსევდონიმები არ აქვს.

## 1. მონაცემთა სივრცის მომზადება {#_1-prepare-the-dataspace}

დაიწყეთ კერძო მონაცემთა სივრცის კატალოგისა და მარშრუტიზაციის მომზადებით, რომელიც აღწერილია გვერდზე [SORA Nexus-ის მონაცემთა სივრცეებთან დაკავშირება](/ka/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace). ოპერატორისთვის განკუთვნილი ფრაგმენტი ასე გამოიყურება:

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

ზოლი `public` ან `restricted` ტიპისაა. მონაცემთა სივრცის ID `manifest_hash`-დან გამოითვლება. მარშრუტიზაციის წესი ერთ კონკრეტულ ანგარიშს, ინსტრუქციის სახელს ან ორივეს ემთხვევა.

მომხმარებლის ტრანზაქციებზე გადასვლამდე შეამოწმეთ, რომ:

- კერძო ზოლი კვანძის `/status` პასუხში ჩანს
- მომხმარებლების ანგარიშებს თქვენი კერძო ჩართვის პროცესი უშვებს
- სპონსორის ანგარიში არსებობს
- ქსელის საკომისიოების პოლიტიკა ასახელებს სპონსორების თანხების შემნახველ ანგარიშს (ნაბიჯი 5)

## 2. აქტივების რეგისტრაცია მონაცემთა სივრცეში {#_2-register-assets-in-the-dataspace}

სანამ აქტივების განსაზღვრებებს აპლიკაციის ლოგიკას დაუკავშირებთ, დაარეგისტრირეთ ისინი: ეს აქტივები მომხმარებლებს კერძო მონაცემთა სივრცეში ექნებათ. ლოკალური ტოკენით საკომისიოს სქემისთვის ეს გაკვეთილი `usage#billing.team`-ს იყენებს:

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

ჯერ მოამზადეთ დომენი და SNS იჯარა, რომლებსაც აქტივის სახელთა სივრცე ეკუთვნის. `$BILLING_DOMAIN`-ისთვის შექმენით `AliasSetupPlanRequestV1` განზრახვა საიდუმლო მონაცემების გარეშე და მიუთითეთ მასში მონაცემთა სივრცის `team` რიცხვითი ID, კანონიკური მფლობელი, იჯარის ვადა და შეფასების მიმდინარე დამცავი მნიშვნელობა:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

შემდეგ დაარეგისტრირეთ აქტივის განსაზღვრება. კანონიკური `--id` აქტივის განსაზღვრების ID-ია მთელი ქსელის დონეზე. მონაცემთა სივრცის კოდში დეველოპერებმა და მომხმარებლებმა ფსევდონიმი უნდა გამოიყენონ:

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

ჩართვისას მომხმარებლისთვის ლოკალური ტოკენი გამოუშვით ან გადაურიცხეთ:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

შეამოწმეთ მომხმარებლის ბალანსი:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

მონაცემთა სივრცეში აპლიკაციის აქტივებისთვის იგივე სქემა გამოიყენეთ. თითოეული ტოკენისთვის დაარეგისტრირეთ აქტივის ერთი განსაზღვრება, მიანიჭეთ თითოეულს მონაცემთა სივრცის ფსევდონიმი და SDK-ის კოდში აქტივის განსაზღვრებების კანონიკური ID-ების უშუალოდ ჩაწერის ნაცვლად ფსევდონიმს მიმართეთ.

## 3. მომხმარებლების ფსევდონიმების რეგისტრაცია {#_3-register-user-aliases}

ანგარიშები კვლავ კანონიკური I105 ID-ებით აღინიშნება. მომხმარებლისთვის ხილული სახელები ანგარიშის ფსევდონიმებია და ისინი არასენსიტიური მიმთითებლები უნდა იყოს, მაგალითად `alice@team` ან `alice@members.team`. ფსევდონიმად ტელეფონის ნომრები და ელფოსტის მისამართები არ გამოიყენოთ. მათი ადგილი იდენტიფიკატორების კონფიდენციალურ პროცესშია, რომელიც შემდეგ სექციაშია აღწერილი.

ფსევდონიმის დაყენება იმავე დეკლარაციულ დამგეგმავს იყენებს, რასაც დომენის დაყენება. SDK-მ ან ჩართვის სერვისმა უნდა შექმნას `AliasSetupPlanRequestV1` განზრახვა ფარული მონაცემების გარეშე, რომლის ანგარიშის ფსევდონიმის ჩანაწერი `$USER`-ზე მიუთითებს, ძირითად როლს ირჩევს, მონაცემთა სივრცის რიცხვით ID-ს აფიქსირებს და იჯარის შეფასების მიმდინარე დამცავ მნიშვნელობას შეიცავს. შემდეგ დაგეგმეთ და შეასრულეთ ის, როგორც ერთი ატომური ტრანზაქცია:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

თუ მომხმარებელმა XOR არ უნდა გადაიხადოს, დაყენების ტრანზაქციის ასაგებად და გასაგზავნად გამოიყენეთ დამტკიცებული ჩართვის სერვისი, რომელსაც სპონსორობის მხარდაჭერა აქვს. იჯარის აღება და ფსევდონიმის მიბმა აპლიკაციის დამოუკიდებელ ტრანზაქციებად არ დაყოთ.

ფსევდონიმის მიბმის შემდეგ ის CLI-ით შეამოწმეთ:

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

ახალი ანგარიშების შესაქმნელად უმჯობესია ჩართვის სერვისი, რომელიც `NewAccount`-ს სტაბილური `uaid`-ით და, საჭიროების შემთხვევაში, საწყისი `label`-ით აგებს. მარტივი ბრძანება `account register --id` მხოლოდ ანგარიშის კანონიკურ ID-ს არეგისტრირებს.

## 4. ტელეფონის ნომრებისა და ელფოსტის მისამართების დაცვა {#_4-keep-phone-numbers-and-email-addresses-private}

ანგარიშის ფსევდონიმი საჯარო მიმთითებელია და არ უნდა შეიცავდეს პირად ტელეფონის ნომერს ან ელფოსტის მისამართს. პირადი საკონტაქტო მონაცემები არ უნდა მოხვდეს ტრანზაქციის მეტამონაცემებში, ჟურნალებსა და გლობალურ მდგომარეობაში.

თუ მომხმარებლების პოვნა ტელეფონის ნომრით ან ელფოსტის მისამართით უნდა შეიძლებოდეს, გამოიყენეთ [RAM-LFE იდენტიფიკატორის განაცხადი](/ka/blockchain/ram-lfe.md#claim-an-identifier). ის რეესტრში მხოლოდ გაუმჭვირვალე იდენტიფიკატორს ინახავს, მაგრამ პოლიტიკის მფლობელი და მომსახურე კვანძი საწყის მნიშვნელობას ხედავენ. დაშიფრული შემავალი მონაცემებით განაცხადის გაკეთება მიუწვდომელია. საკომისიოს სპონსორობა ამ ნაბიჯზე არ არის დამოკიდებული.

## 5. საკომისიოების პოლიტიკის შემოწმება {#_5-check-the-fee-policy}

საკომისიოები ჯაჭვის მდგომარეობის ნაწილია და არა კვანძის კონფიგურაციის. გენეზისი აყენებს ერთ მორგებულ პარამეტრს სახელად `root_fees_v1`:

| ველი | აღწერა |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | საკომისიოს ვალუტა. გლობალურ რეესტრზე ეს ქსელის XOR-ია |
| `fee_sink_account_id` | ანგარიში, რომელიც იღებს განადგურების ნაცვლად გადარიცხულ საკომისიოებს |
| `sponsor_vault_custody_account_id` | ანგარიში, რომელიც სპონსორობის ყველა პროგრამის ბალანსს ინახავს |
| `successful_claim_fee_exempt_authorities` | ანგარიშები, რომლებიც XOR-ის საჯარო მოთხოვნის წარმატებით შესრულებისას საკომისიოს არ იხდიან |
| `base_fee` | გადასახდელი ყოველი ჩვეულებრივი ტრანზაქციისთვის |
| `per_byte_fee` | გადასახდელი ხელმოწერილი ტრანზაქციის ყოველი ბაიტისთვის |
| `per_instruction_fee` | გადასახდელი ყოველი ნატიური ინსტრუქციისთვის |
| `per_gas_unit_fee` | გადასახდელი შესრულებისას გაზომილი გაზის ყოველი ერთეულისთვის |

Nexus-ის გენეზისის შაბლონი `per_instruction_fee`-ს აყენებს `0.001`-ზე, `per_gas_unit_fee`-ს — `0.00005`-ზე, დანარჩენ ორ განაკვეთს კი — `0`-ზე. მმართველობას შეუძლია განაკვეთებისა და საკომისიოს მიმღები ანგარიშის შეცვლა; ცვლილება მომდევნო ბლოკიდან მოქმედებს. ვალუტა და სპონსორების თანხების შემნახველი ანგარიში გენეზისის შემდეგ აღარ იცვლება.

ქსელის საკომისიო ნადგურდება. წარმატებული ტრანზაქცია შესრულებული სამუშაოს საფასურს იხდის, მაგრამ არასოდეს ხელმოწერილ ლიმიტზე მეტს. შესრულებისას უარყოფილი ტრანზაქციაც იხდის თავისი სამუშაოს საფასურს. ტრანზაქცია, რომელსაც ქსელი დაშვებისას უარყოფს, არაფერს იხდის.

## 6. სპონსორის შექმნა და დაფინანსება {#_6-create-and-fund-the-sponsor}

საჭიროების შემთხვევაში დააგენერირეთ სპონსორის გასაღებების წყვილი:

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

გარდაქმენით საჯარო გასაღები თქვენი ქსელის ანგარიშის ფორმატში:

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

დაარეგისტრირეთ სპონსორის ანგარიში თქვენი კერძო ჩართვის პროცესით:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

გაუგზავნეთ სპონსორს XOR ხაზინიდან, მოთხოვნის ანგარიშიდან ან სხვა დაფინანსებული ანგარიშიდან:

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

Taira-ზე რეპეტიციებისთვის გამოიყენეთ სატესტო მონეტების საჯარო გამცემი, როგორც აღწერილია გვერდზე [სატესტო XOR-ის მიღება Taira-ზე](/ka/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

### რევიზიის შედგენა {#write-the-revision}

შეინახეთ წესები და ლიმიტები ფაილში `revision.json`. ეს რევიზია იხდის აპლიკაციის ტოკენის გადარიცხვებისა და ჟურნალის შეტყობინებებისთვის, თანაც მხოლოდ ჩარიცხული მომხმარებლებისთვის:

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

- წესი ზუსტ ოპერაციებს ჩამოთვლის. ჩანაცვლების სიმბოლო არ არსებობს და აკრძალვის შესაბამისი წესი დაშვების წესზე მაღლა დგას. სელექტორებს შეუძლია ასევე დაასახელოს განთავსებული კონტრაქტი მისი კოდის ჰეშითა და შესვლის წერტილებით, IVM პროგრამის ზუსტი ჰეში ან მრავალხელმოწერიანი ოპერაციები.
- `per_transaction` ერთი ტრანზაქციის მაქსიმალური ღირებულებაა. დანარჩენი ლიმიტები ვრცელდება ბლოკზე, მთელ პროგრამაზე და ერთ მომხმარებელზე `epoch_length_blocks` სიგრძის ეპოქაში. ოთხივე ნულზე მეტი უნდა იყოს.
- `reserve_floor` არის ბალანსი, რომლის გამოყენებაც სპონსორობას არ შეუძლია.
- რევიზიის რედაქტირება შეუძლებელია. წესის ან ლიმიტის შესაცვლელად მოამზადეთ რევიზია 2.

### პროგრამის შექმნა, დაფინანსება და გააქტიურება {#create-fund-and-activate-the-program}

სპონსორი ხელს აწერს ამ ხუთ ინსტრუქციას ამავე თანმიმდევრობით. CLI-ს მათთვის ცალკე ბრძანება არ აქვს, ამიტომ მაგალითი Python SDK-ს იყენებს:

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

`payout_account_id` ერთადერთი ანგარიშია, რომელსაც საცავიდან გატანილი თანხის მიღება შეუძლია. ის რეგისტრირებული უნდა იყოს და მოგვიანებით არ იცვლება. `activate_at_height` ყველაზე ადრეული ბლოკია, რომელზეც რევიზია შეიძლება ამოქმედდეს. გააქტიურება უარიყოფა, თუ პროგრამას არც ერთი ჩარიცხული მომხმარებელი ჰყავს და არც მონაცემთა სივრცის ნაგულისხმევი პროგრამაა, ან თუ მის საცავში `reserve_floor`-ისა და `per_transaction`-ის ჯამზე ნაკლებია.

სპონსორს შეუძლია ეს სამუშაო სხვას მიანდოს. `CanManageFeeSponsorProgram` სხვა ანგარიშს ერთი სპონსორის ყველა პროგრამის მართვის საშუალებას აძლევს. `CanEnrollFeeSponsorProgram` ანგარიშს ერთ პროგრამაში მომხმარებლების ჩარიცხვისა და ამორიცხვის საშუალებას აძლევს. თანხის გატანა მხოლოდ თავად სპონსორს შეუძლია.

## 7. მომხმარებლის ჩარიცხვა {#_7-enroll-a-user}

ყოველი შემდეგი მომხმარებლის ანგარიში პროგრამაში ჩარიცხეთ, მაგალითად თქვენი ჩართვის სერვისიდან:

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

ანგარიშის ID-ის ჩარიცხვა ანგარიშის შექმნამდეც შეგიძლიათ. შემდეგ მის პირველ სპონსორირებულ ტრანზაქციას შეუძლია ის დაარეგისტრიროს, თუ წესი ამ ინსტრუქციას უშვებს. ჩარიცხვა არცერთი ინსტრუქციის შესრულების უფლებას არ ანიჭებს.

თუ გსურთ, დაფაროთ ყველა, ვისი ტრანზაქციებიც თქვენს მონაცემთა სივრცეში იგზავნება, რევიზიის დაშვების რეჟიმად დააყენეთ `enrolled_or_route_default` და სთხოვეთ ოპერატორებს, მიუთითონ პროგრამა მონაცემთა სივრცეების კატალოგში:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

ჩართვის სერვისებისთვის ჟურნალში ჩაწერეთ:

- მომხმარებლის ანგარიში
- სპონსორობის პროგრამა და რევიზია
- მონაცემთა სივრცე ან აპლიკაცია
- დამტკიცებული განაცხადი ან მმართველობის გადაწყვეტილება

## 8. სპონსორირებული ტრანზაქციის გაგზავნა {#_8-submit-a-sponsored-transaction}

აირჩიეთ პროგრამა საკომისიოს გლობალური პარამეტრებით:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

ყოველი გაგზავნა ერთსა და იმავე თანმიმდევრობას მიჰყვება. CLI და SDK-ის დამხმარე ფუნქციები ამას თქვენ ნაცვლად აკეთებს:

1. ააგეთ ზუსტი ხელმოუწერელი ტრანზაქცია პროგრამითა და რევიზიით.
2. ხელი მოაწერეთ `POST /v1/fees/quote`-ს მომხმარებლის გასაღებით. კვანძი აბრუნებს გადასახდელებს, პროგრამის დარჩენილ ტევადობასა და თითოეული გადასახდელის მაქსიმუმს.
3. ჩასვით ეს მაქსიმუმები ტრანზაქციაში, მოაწერეთ მას ხელი და გააგზავნეთ.

შეფასება თანხას არ აჯავშნის. კვანძი ტრანზაქციის დაშვებისას ხელახლა ამოწმებს მას, შემდეგ კი ხელმოწერილ მაქსიმუმს ჯავშნის, სანამ ბლოკი საბოლოო არ გახდება.

| SDK | სპონსორის არჩევა | შეფასება და ხელმოწერა | პროგრამის წაკითხვა |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

საკომისიოს პარამეტრები ტრანზაქციის მეტამონაცემებში ნუ ჩაწერთ. გასაღებები `fee_sponsor`, `gas_asset_id` და `gas_limit` უარიყოფა.

## სქემა 1: მომხმარებლები საკომისიოს არ იხდიან {#pattern-1-users-pay-no-fees}

გამოიყენეთ ეს, როცა ქსელის ყველა საკომისიოს აპლიკაცია ან ოპერატორი იღებს საკუთარ თავზე.

დეველოპერის საკონტროლო სია:

1. მომხმარებლის ტრანზაქციის ჩვეულებრივი შიგთავსი უცვლელად დატოვეთ.
2. საკომისიოს გადამხდელად სპონსორობის პროგრამა და რევიზია აირჩიეთ.
3. შეაფასეთ საკომისიო, შემდეგ კი მომხმარებლის სახელით მოაწერეთ ხელი.
4. გააგზავნეთ კერძო მონაცემთა სივრცის მარშრუტით.

მომხმარებლის ანგარიშს XOR ბალანსი არ სჭირდება. პროგრამის საცავში `reserve_floor`-ს ზემოთ საკომისიოების დასაფარად საკმარისი XOR უნდა რჩებოდეს.

## სქემა 2: მომხმარებლები ლოკალური ტოკენით იხდიან {#pattern-2-users-pay-a-local-token}

გამოიყენეთ ეს, როცა მომხმარებლებს XOR არ უნდა ჰქონდეთ, მაგრამ მონაცემთა სივრცეს მაინც სურს აპლიკაციის შიდა საკომისიო, კრედიტის ხარჯვა ან კვოტის ტოკენი.

ამ სქემაში ლოკალური ტოკენი აპლიკაციის გადახდაა. ის ქსელის საკომისიოს აქტივი არ არის. ქსელის საკომისიოს XOR-ით კვლავ სპონსორი იხდის.

მაგალითად, კერძო მონაცემთა სივრცეში ლოკალური ტოკენი გამოიყენეთ:

```text
usage#billing.team
```

მომხმარებლებს `usage#billing.team` ჩართვისას, გამოწერის განახლებისას ან კვოტის გამოყოფისას ჩაურიცხეთ. შემდეგ მომხმარებლის ტრანზაქცია ატომური გახადეთ:

1. გადარიცხეთ ლოკალური ტოკენები მომხმარებლისგან სპონსორთან
2. შეასრულეთ აპლიკაციის მოთხოვნილი ოპერაცია
3. აირჩიეთ სპონსორობის პროგრამა, რომ XOR სპონსორმა გადაიხადოს

უმარტივესი სწრაფი შემოწმება CLI-ით მხოლოდ ლოკალური ტოკენის გადარიცხვაა, რომლის საკომისიოსაც სპონსორი XOR-ით იხდის:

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

რეალურ აპლიკაციაში ლოკალური ტოკენით გადახდას ცალკე, შესრულების გარანტიის გარეშე ტრანზაქციად ნუ გააგზავნით. ააგეთ ერთი ხელმოწერილი ტრანზაქცია, რომელიც გადახდასაც შეიცავს და ბიზნესინსტრუქციასაც, ან გახსენით კონტრაქტის შესვლის წერტილი, რომელიც ბიზნესოპერაციის შესრულებამდე ლოკალურ ტოკენს იღებს.

კონვერტაციის პოლიტიკა თქვენს აპლიკაციაში ან კონტრაქტში შეინახეთ:

- ლოკალური ტოკენის რამდენი ერთეული ღირს თითოეული ოპერაცია
- როგორ უკავშირდება ლოკალური ტოკენის შემოსვლა სპონსორის XOR-ის შევსებას
- რა ხდება, როცა მომხმარებლის ბალანსი არასაკმარისია
- რა ხდება, როცა პროგრამის საცავი ან ბიუჯეტი ამოიწურება

ტრანზაქციის ყოველი ინსტრუქცია, მათ შორის ტოკენის გადარიცხვა, პროგრამის რევიზიის დაშვების რომელიმე წესს უნდა ემთხვეოდეს.

## წარუმატებელი სპონსორირებული ტრანზაქციების დიაგნოსტიკა {#debug-failed-sponsored-transactions}

უარი შეიცავს სტაბილურ კოდს, ინფორმაციას, უშველის თუ არა ხელახალი ცდა, რეესტრის სიმაღლეს, პროგრამასა და რევიზიას:

| კოდი | რა შეამოწმოთ |
| --- | --- |
| `program_not_found`, `revision_not_found` | პროგრამის ID ან რევიზიის ნომერი მოთხოვნაში. |
| `program_not_active`, `revision_not_active` | პროგრამა მომზადებულია, შეჩერებულია ან იხურება, ან სხვა რევიზიაა აქტიური. |
| `beneficiary_not_eligible` | მომხმარებელი ჩარიცხული არ არის და მარშრუტს შესაბამისი ნაგულისხმევი პროგრამა არ აქვს. |
| `operation_not_allowed`, `operation_denied` | ინსტრუქციას დაშვების არცერთი წესი არ ემთხვევა ან აკრძალვის წესი ემთხვევა. |
| `fee_asset_not_covered` | რევიზიას საკომისიოს ვალუტისთვის ბიუჯეტი არ აქვს. |
| `program_transaction_limit_exceeded` | საკომისიო `per_transaction`-ს აღემატება. |
| `program_block_budget_exhausted` | დაელოდეთ მომდევნო ბლოკს. |
| `program_epoch_budget_exhausted`, `beneficiary_epoch_budget_exhausted` | დაელოდეთ მომდევნო ეპოქას ან გაააქტიურეთ უფრო მაღალი ლიმიტის მქონე რევიზია. |
| `vault_insufficient` | დააფინანსეთ პროგრამა. ბალანსი `reserve_floor`-ს ზემოთ უნდა დარჩეს. |
| `signed_limit_exceeded` | მოითხოვეთ ახალი შეფასება და ხელახლა მოაწერეთ ხელი. |
| `invalid_program_configuration` | მონაცემთა სივრცეს რეესტრის საკუთარი ფესვი აქვს ან პროგრამის ჩანაწერი არასწორია. |

მე-2 სქემის გამართვისას შეამოწმეთ ასევე სპონსორის თავისუფალი XOR, რომლითაც საცავს ავსებთ, და მომხმარებლის ტოკენების ბალანსი:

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

## სპონსორის ექსპლუატაცია {#operate-the-sponsor}

სპონსორს ხაზინის ანგარიშივით მოეპყარით:

- სატესტო, წინასაწარმოო და ძირითადი ქსელებისთვის სპონსორის ცალ-ცალკე გასაღებები გქონდეთ
- მიიღეთ გაფრთხილება, სანამ საცავის ბალანსი `reserve_floor`-ს მიაღწევს
- დააყენეთ გაზომილი ტრაფიკის შესაბამისი ლიმიტები, `per_beneficiary_epoch`-ის დაბალი მნიშვნელობით
- შეზღუდეთ სპონსორირებული ჩაწერების სიხშირე თქვენს აპლიკაციაში ან კარიბჭეში
- ამორიცხეთ მომხმარებლები, როცა ისინი მონაცემთა სივრცეს ტოვებენ
- შეაჯერეთ მომხმარებლების ტრანზაქციების ჰეშები, ლოკალური ტოკენით გადახდები და საკომისიოს ქვითარი თითოეული ტრანზაქციის შედეგში

ერთი მომხმარებლის შესაჩერებლად გამოიყენეთ `UnenrollFeeSponsorBeneficiary`, მთელი პროგრამის შესაჩერებლად კი — `PauseFeeSponsorProgram`:

| ინსტრუქცია | შედეგი |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | უარყოფს ახალ სპონსორობას. საცავიდან თანხის გატანა შესაძლებელია |
| `BeginCloseFeeSponsorProgram` | იწყებს შეჩერებული პროგრამის დახურვას |
| `WithdrawFeeSponsorProgram` | საცავის ბალანსს შეჩერებული ან დახურვის პროცესში მყოფი პროგრამის გასატან ანგარიშზე აგზავნის |
| `CloseFeeSponsorProgram` | სამუდამოდ ხურავს პროგრამას. მისი სახელის ხელახლა გამოყენება შეუძლებელია |

Python SDK-ს თითოეული მათგანისთვის ამგები ფუნქცია აქვს, მაგალითად `Instruction.pause_fee_sponsor_program`.

## დაკავშირებული გვერდები {#related-pages}

- [SORA Nexus-ის მონაცემთა სივრცეებთან დაკავშირება](/ka/get-started/sora-nexus-dataspaces.md)
- [Iroha 3-ის მართვა CLI-ით](/ka/get-started/operate-iroha-via-cli.md)
- [აქტივები](/ka/blockchain/assets.md)
- [უფლებები](/ka/blockchain/permissions.md)
- [უფლებების ტოკენები](/ka/reference/permissions.md)
