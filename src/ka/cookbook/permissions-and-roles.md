---
translation_locale: ka
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# უფლებები და როლები {#permissions-and-roles}

## შედეგი {#outcome}

მეორე ანგარიშს თქვენი ანგარიშის მეტამონაცემების განახლების საშუალება მიეცით და სხვა არაფრის. ერთ შეზღუდული მოქმედების უფლებას პირდაპირ მიანიჭებთ, დელეგირებულ ჩაწერას შეამოწმებთ და უფლებას ჩამოართმევთ. შემდეგ იმავე უფლებას მრავალჯერად როლში მოათავსებთ.

## წინაპირობები {#prerequisites}

- გენერირებული ლოკალური ქსელი გვერდიდან [Iroha-ს გაშვება](/ka/get-started/launch-iroha.md) ფაილით `./localnet/client.toml` და ბინარული ფაილები `iroha` და `kagami`.
- `jq`.
- როლის ნაბიჯებისთვის: ხელმომწერი, რომელსაც `CanManageRoles` აქვს. ამ უფლებას გენეზისი ანიჭებს; გენერირებულ ლოკალურ ქსელში ის მინიჭებული არ არის. იხილეთ [გენეზისის კონფიგურაცია](/ka/guide/configure/genesis.md).

ანგარიში, რომელზეც წვდომას გასცემთ, ქსელის კლიენტის ანგარიშია. შექმენით დელეგატი და საკომისიოებისთვის ცოტა XOR გაუგზავნეთ. გადარიცხვა ანგარიშს არეგისტრირებს კიდეც:

```bash
CONFIG=./localnet/client.toml
TARGET_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")"
TARGET_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$TARGET_KEY")"

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir ./localnet/permission-accounts --names delegate
DELEGATE_CONFIG=./localnet/permission-accounts/delegate.toml
DELEGATE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$DELEGATE_CONFIG")"
DELEGATE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$DELEGATE_KEY")"

iroha --config "$CONFIG" --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$TARGET_ACCOUNT" --to "$DELEGATE_ACCOUNT" --quantity 100
```

## ნაბიჯები {#steps}

### 1. ერთ ანგარიშზე შეზღუდული უფლების მინიჭება {#_1-grant-a-permission-scoped-to-one-account}

უფლების ტოკენები ტიპიზებული JSON ობიექტებია. ანგარიში `payload`-ში I105 ID-ის სახით დატოვეთ; ამ მკაცრ ველში ფსევდონიმი დასაშვები არ არის.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

ანგარიში საკუთარ მეტამონაცემებს თავად აკონტროლებს, ამიტომ ამ უფლების სხვა ანგარიშისთვის მინიჭება ადმინისტრატორის გარეშე შეუძლია.

### 2. დელეგირებული უფლების გამოყენება {#_2-exercise-the-delegated-permission}

ჩაწერისთვის დელეგირებული ანგარიშის ხელმომწერი და საკომისიოს ბალანსი გამოიყენეთ. JSON მნიშვნელობები სტანდარტული შესავლიდან იკითხება.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. უფლების როლში მოთავსება {#_3-put-the-permission-in-a-role}

როლი უფლებების დასახელებული ნაკრებია. გამოიყენეთ ის, როცა რამდენიმე ანგარიშს ერთნაირი წვდომა სჭირდება. ხელმომწერს `CanManageRoles` სჭირდება. `ledger role register` ცარიელ როლს ქმნის და ხელმომწერს ანიჭებს; შემდეგი ბრძანებები უფლებას ამატებს და როლს დელეგატს ანიჭებს:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

იგივე მოდელი Rust კლიენტებისთვისაც ხელმისაწვდომია. აქ `client` არის `iroha::blocking::Client`, რომელიც ხელს აწერს როგორც `registrar_account`; ეს ანგარიში, ისევე როგორც CLI-ს შემთხვევაში, როლის თავდაპირველი მფლობელი ხდება. ანგარიშის სამივე ცვლადი უკვე გაანალიზებული `AccountId` მნიშვნელობაა:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_executor_data_model::permission::account::CanModifyAccountMetadata;

let role_id: RoleId = "cookbook_metadata_editors".parse()?;
let role = Role::new(role_id.clone(), registrar_account).add_permission(
    CanModifyAccountMetadata {
        account: target_account.clone(),
    },
);

client.submit_all::<InstructionBox>(
    [
        Register::role(role).into(),
        Grant::account_role(role_id, delegate_account).into(),
    ],
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### 4. წვდომის ჩამორთმევა {#_4-revoke-the-access}

უფლებებსა და როლებს ვადა არ გასდის. ჩამოართვით ისინი, როცა წვდომა საჭირო აღარ არის:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

თუ როლი არ შეგიქმნიათ, მეორე ბრძანება გამოტოვეთ.

## შემოწმება {#verify}

მე-2 ნაბიჯის შემდეგ წაიკითხეთ უფლება და დელეგატის ჩაწერილი ზუსტი მნიშვნელობა:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

უფლებების სია უნდა შეიცავდეს `CanModifyAccountMetadata`-ს, რომელიც `TARGET_ACCOUNT`-ზეა შეზღუდული, მეტამონაცემების წაკითხვამ კი `"delegated"` უნდა დააბრუნოს.

მე-3 ნაბიჯის შემდეგ მინიჭების ორივე მხარე წაიკითხეთ:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

მე-4 ნაბიჯის შემდეგ მე-2 ნაბიჯის ჩაწერა გაიმეორეთ. ქსელმა ის უნდა უარყოს.

## პრობლემების აღმოფხვრა {#troubleshooting}

- `Can't register role` ნიშნავს, რომ ხელმომწერს `CanManageRoles` არ აქვს. შეზღუდული უფლება უფრო ფართოთი ნუ შეცვლით; მინიჭება ქსელის ოპერატორს სთხოვეთ.
- თუ მინიჭებისას შეცდომა უფლებას ასახელებს, ეს ნიშნავს, რომ ხელმომწერი მის შიგთავსში მითითებულ ობიექტს არ აკონტროლებს. მისი გადაცემა მხოლოდ სამიზნე ანგარიშს შეუძლია ან ანგარიშს, რომელსაც ეს უფლება უკვე აქვს.
- შიგთავსის გარჩევის შეცდომა ჩვეულებრივ ნიშნავს, რომ `account` `payload`-ის გვერდით მოათავსეთ, I105 ID-ის ნაცვლად ფსევდონიმი მიუთითეთ ან JSON მნიშვნელობა ბრჭყალებში ორჯერ ჩასვით.
- საკომისიოს გამო უარყოფა იმ ხელმომწერს ეხება, რომელიც ამ ნაბიჯს აგზავნის. მმართველი და დელეგატი ცალ-ცალკე დააფინანსეთ.
- სხვა ანგარიშის როლების ან უფლებების წასაკითხად საჭიროა `CanReadAccountData` ამ ანგარიშისთვის ან `CanReadAllLedgerData`.
- გასასუფთავებლად გაუშვით `account role revoke`, შემდეგ `ledger role permission revoke` და ბოლოს `ledger role unregister`; თითოეული ცალკე ჩაწერაა და უნდა შეიცავდეს `--fee-payer authority`-ს.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [როლების ინტეგრაციული ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [უფლებების ინტეგრაციული ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [ჩაშენებული უფლებების მონაცემთა მოდელი დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [უფლებები და როლები](/ka/blockchain/permissions.md)
- [უფლებების ტოკენების ცნობარი](/ka/reference/permissions.md)
- [მეტამონაცემები](./metadata.md)
