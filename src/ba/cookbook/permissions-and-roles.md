---
translation_locale: ba
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+claude-opus-5-5
---

# Рөхсәттәр һәм ролдәр {#permissions-and-roles}

## Һөҙөмтә {#outcome}

Икенсе аккаунтҡа үҙ аккаунтығыҙҙың метамәғлүмәттәрен яңыртырға ғына рөхсәт итегеҙ. Һеҙ ҡулланыу даирәһе сикләнгән бер рөхсәтте туранан-тура бирерһегеҙ, тапшырылған вәкәләт буйынса яҙыу мөмкинлеген иҫбатларһығыҙ һәм рөхсәтте кире алырһығыҙ. Шунан шул уҡ рөхсәтте күп тапҡыр ҡулланып булған ролгә индерерһегеҙ.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- [Iroha-ны эшләтеп ебәреү](/ba/get-started/launch-iroha.md) бүлеге буйынса булдырылған локаль селтәр, уның `./localnet/client.toml` файлы, шулай уҡ `iroha` һәм `kagami` башҡарылма файлдары.
- `jq`.
- Ролдәр менән эшләү аҙымдары өсөн `CanManageRoles` рөхсәтенә эйә булған ҡул ҡуйыусы кәрәк. Был рөхсәт генезис блогында бирелә. Автоматик рәүештә булдырылған локаль селтәрҙә ул бирелмәй. [Генезис блогының конфигурацияһы](/ba/guide/configure/genesis.md) бүлеген ҡарағыҙ.

Һеҙ башҡаға файҙаланырға рөхсәт иткән аккаунт — селтәрҙең клиент аккаунты. Вәкил өсөн аккаунт булдырығыҙ һәм уға комиссиялар өсөн бер аҙ XOR ебәрегеҙ. Күсереү барышында аккаунт та теркәлә:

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

## Аҙымдар {#steps}

### 1. Бер аккаунт менән сикләнгән рөхсәт биреү {#_1-grant-a-permission-scoped-to-one-account}

Рөхсәт токендары — типтары билдәләнгән JSON объекттары. `payload` эсендә аккаунтты I105 ID-һы рәүешендә күрһәтегеҙ. Форматҡа ҡәтғи талап ҡуйылған был ҡырҙа псевдоним ҡулланып булмай.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

Аккаунт үҙенең метамәғлүмәттәре менән үҙе идара итә, шуға күрә был рөхсәтте администратор ҡатнашлығынһыҙ икенсе аккаунтҡа бирә ала.

### 2. Вәкилгә бирелгән рөхсәтте ҡулланыу {#_2-exercise-the-delegated-permission}

Яҙыу өсөн вәкилдең ҡул ҡуйыусыһын һәм комиссия түләү балансын ҡулланығыҙ. JSON ҡиммәттәре стандарт инеү ағымынан уҡыла.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. Рөхсәтте ролгә индереү {#_3-put-the-permission-in-a-role}

Роль — исеме булған рөхсәттәр йыйылмаһы. Бер нисә аккаунтҡа бер үк хоҡуҡтар кәрәк булғанда роль ҡулланығыҙ. Ҡул ҡуйыусыға `CanManageRoles` рөхсәте кәрәк. `ledger role register` буш роль булдыра һәм уны ҡул ҡуйыусыға тәғәйенләй. Киләһе командалар рөхсәтте өҫтәй һәм ролде вәкилгә тәғәйенләй:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Rust клиенттарында ла шул уҡ моделде ҡулланырға мөмкин. Бында `client` — `registrar_account` исеменән ҡул ҡуйған `iroha::blocking::Client`. CLI аша эшләгәндәге кеүек үк, был аккаунт ролдең тәүге хужаһы булып китә. Өс аккаунт үҙгәреүсеһенең дә ҡиммәттәре алдан уҡ уҡылып, `AccountId` тибына килтерелгән:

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

### 4. Файҙаланыу хоҡуғын кире алыу {#_4-revoke-the-access}

Рөхсәттәрҙең һәм ролдәрҙең ғәмәлдә булыу мөҙҙәте сикләнмәгән. Файҙаланыу хоҡуғы кәрәкмәй башлағас, уларҙы кире алығыҙ:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Роль булдырмаһағыҙ, икенсе команданы төшөрөп ҡалдырығыҙ.

## Тикшереү {#verify}

2-се аҙымдан һуң рөхсәтте һәм вәкил яҙған теүәл ҡиммәтте уҡығыҙ:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

Рөхсәттәр исемлегендә `TARGET_ACCOUNT` менән сикләнгән `CanModifyAccountMetadata` булырға, ә метамәғлүмәттәрҙе уҡығанда `"delegated"` ҡиммәте ҡайтарылырға тейеш.

3-сө аҙымдан һуң ролде тәғәйенләү тураһындағы мәғлүмәтте ике яҡтан да уҡығыҙ:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

4-се аҙымдан һуң 2-се аҙымдағы яҙыу ғәмәлен ҡабатлағыҙ. Селтәр уны кире ҡағырға тейеш.

## Проблемаларҙы хәл итеү {#troubleshooting}

- `Can't register role` хатаһы ҡул ҡуйыусының `CanManageRoles` рөхсәте булмауын аңлата. Сикләнгән рөхсәтте киңерәк рөхсәткә алмаштырмағыҙ. Кәрәкле рөхсәтте селтәр операторынан һорағыҙ.
- Рөхсәт биргәндә хата хәбәрендә шул рөхсәттең исеме күрһәтелһә, ҡул ҡуйыусы уның файҙалы мәғлүмәттәрендә күрһәтелгән объект менән идара итмәй. Рөхсәтте ул ҡағылған аккаунт йәки ошо рөхсәткә эйә булған аккаунт ҡына башҡаларға бирә ала.
- Файҙалы мәғлүмәттәрҙе анализлау хатаһы ғәҙәттә `account` ҡырының `payload` ҡыры менән бер кимәлгә ҡуйылыуын, I105 ID-һы урынына псевдоним бирелеүен йәки JSON ҡиммәтенең ике тапҡыр тырнаҡ эсенә алыныуын аңлата.
- Комиссияға бәйле кире ҡағыу шул аҙымда транзакция ебәргән ҡул ҡуйыусыға ҡағыла. Идара итеүсенең һәм вәкилдең баланстарын айырым-айырым тулыландырығыҙ.
- Икенсе аккаунттың ролдәрен йәки рөхсәттәрен уҡыу өсөн шул аккаунтҡа ҡарата `CanReadAccountData` йәки `CanReadAllLedgerData` рөхсәте кәрәк.
- Таҙартыу өсөн `account role revoke`, һуңынан `ledger role permission revoke`, ә аҙаҡтан `ledger role unregister` командаларын эшләтегеҙ; һәр береһе айырым яҙыу булып тора һәм `--fee-payer authority` үҙ эсенә алырға тейеш.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммитта ролдәр өсөн интеграция һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [Беркетелгән коммитта рөхсәттәр өсөн интеграция һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [Беркетелгән коммитта системаға индерелгән рөхсәттәрҙең мәғлүмәттәр моделе](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [Рөхсәттәр һәм ролдәр](/ba/blockchain/permissions.md)
- [Рөхсәт токендары буйынса белешмә](/ba/reference/permissions.md)
- [Метамәғлүмәттәр](./metadata.md)
