---
translation_locale: hy
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# Թույլտվություններ և դերեր {#permissions-and-roles}

## Արդյունք {#outcome}

Թույլ տվեք երկրորդ հաշվին թարմացնել ձեր հաշվի մետատվյալները և ուրիշ ոչինչ։ Ուղղակիորեն կտրամադրեք սահմանափակ շրջանակով մեկ թույլտվություն, կհամոզվեք, որ պատվիրակված գրելու գործողությունն աշխատում է, և հետ կկանչեք թույլտվությունը։ Այնուհետև նույն թույլտվությունը կներառեք բազմակի օգտագործման դերում։

## Նախապայմաններ {#prerequisites}

- Գեներացված տեղային ցանց [Iroha-ի գործարկում](/hy/get-started/launch-iroha.md) էջից՝ `./localnet/client.toml`-ով, ինչպես նաև `iroha` և `kagami` երկուական ֆայլերը։
- `jq`.
- Դերի քայլերի համար՝ ստորագրող, որն ունի `CanManageRoles`։ Այս թույլտվությունը տրամադրում է գենեզիսը. գեներացված տեղային ցանցն այն չի ներառում։ Տե՛ս [Գենեզիսի կազմաձևում](/hy/guide/configure/genesis.md)։

Ձեր տրամադրած հասանելիությունը վերաբերում է ցանցի կլիենտի հաշվին։ Ստեղծեք լիազորված հաշիվը և միջնորդավճարների համար դրան որոշակի XOR ուղարկեք։ Փոխանցումը նաև գրանցում է հաշիվը՝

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

## Քայլեր {#steps}

### 1. Մեկ հաշվով սահմանափակված թույլտվության տրամադրում {#_1-grant-a-permission-scoped-to-one-account}

Թույլտվության թոքենները տիպավորված JSON օբյեկտներ են։ Հաշիվը `payload`-ի ներսում պահեք որպես I105 ID. այս խիստ դաշտում այլանունը վավեր չէ։

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

Հաշիվը վերահսկում է իր սեփական մետատվյալները, ուստի կարող է այս թույլտվությունը տալ այլ հաշվի՝ առանց որևէ ադմինիստրատորի։

### 2. Պատվիրակված թույլտվության օգտագործում {#_2-exercise-the-delegated-permission}

Գրելու գործողության համար օգտագործեք լիազորված ներկայացուցչի ստորագրողին և միջնորդավճարի մնացորդը։ JSON արժեքները կարդացվում են ստանդարտ մուտքից։

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. Թույլտվության ներառում դերում {#_3-put-the-permission-in-a-role}

Դերը թույլտվությունների անվանված հավաքածու է։ Օգտագործեք այն, երբ մի քանի հաշվի նույն հասանելիությունն է անհրաժեշտ։ Ստորագրողին անհրաժեշտ է `CanManageRoles`։ `ledger role register`-ը ստեղծում է դատարկ դեր և այն հատկացնում ստորագրողին, իսկ հաջորդ հրամաններն ավելացնում են թույլտվությունը և դերը հատկացնում լիազորված հաշվին՝

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Նույն մոդելը հասանելի է Rust կլիենտներին։ Այստեղ `client`-ը `iroha::blocking::Client` է, որը ստորագրում է որպես `registrar_account`. այդ հաշիվը դառնում է դերի սկզբնական սեփականատերը, ինչպես CLI-ի դեպքում։ Հաշիվների երեք փոփոխականներն էլ արդեն վերլուծված `AccountId` արժեքներ են՝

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

### 4. Հասանելիության հետկանչ {#_4-revoke-the-access}

Թույլտվությունները և դերերը ժամկետ չունեն։ Հետ կանչեք դրանք, երբ հասանելիությունն այլևս անհրաժեշտ չէ՝

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Բաց թողեք երկրորդ հրամանը, եթե դերը չեք ստեղծել։

## Ստուգում {#verify}

2-րդ քայլից հետո կարդացեք թույլտվությունը և լիազորված հաշվի գրած ճշգրիտ արժեքը՝

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

Թույլտվությունների ցանկը պետք է պարունակի `TARGET_ACCOUNT`-ով սահմանափակված `CanModifyAccountMetadata`, իսկ մետատվյալների ընթերցումը պետք է վերադարձնի `"delegated"`։

3-րդ քայլից հետո կարդացեք հատկացման երկու կողմերը՝

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

4-րդ քայլից հետո կրկնեք 2-րդ քայլի գրելու գործողությունը։ Ցանցը պետք է մերժի այն։

## Խնդիրների լուծում {#troubleshooting}

- `Can't register role` նշանակում է, որ ստորագրողը չունի `CanManageRoles`։ Սահմանափակ շրջանակով թույլտվությունը մի փոխարինեք ավելի լայնով. խնդրեք ցանցի օպերատորին տրամադրել այն։
- Եթե թույլտվությունը տրամադրելիս ստանում եք դրա անունը պարունակող սխալ, ուրեմն ստորագրողը չի վերահսկում թույլտվության բովանդակության մեջ նշված օբյեկտը։ Այն կարող է փոխանցել միայն թիրախային հաշիվը կամ այդ թույլտվությունն արդեն ունեցող հաշիվը։
- Բովանդակության վերլուծության սխալը սովորաբար նշանակում է, որ `account`-ը դրվել է `payload`-ի կողքին, I105 ID-ի փոխարեն տրվել է այլանուն կամ JSON արժեքը երկու անգամ է չակերտվել։
- Միջնորդավճարի պատճառով մերժումը վերաբերում է տվյալ քայլն ուղարկող ստորագրողին։ Կառավարողի և լիազորված հաշվի միջոցները համալրեք առանձին-առանձին։
- Այլ հաշվի դերերը կամ թույլտվությունները կարդալու համար անհրաժեշտ է այդ հաշվի `CanReadAccountData` կամ `CanReadAllLedgerData`։
- Մաքրելու համար գործարկեք `account role revoke`, ապա `ledger role permission revoke` և վերջում `ledger role unregister`; յուրաքանչյուրը առանձին գրառում է և պետք է ներառի `--fee-payer authority`։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Դերերի ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [Թույլտվությունների ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [Ներկառուցված թույլտվությունների տվյալների մոդելը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [Թույլտվություններ և դերեր](/hy/blockchain/permissions.md)
- [Թույլտվության թոքենների տեղեկատու](/hy/reference/permissions.md)
- [Մետատվյալներ](./metadata.md)
