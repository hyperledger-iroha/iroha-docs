---
translation_locale: kk
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Рұқсаттар мен рөлдер {#permissions-and-roles}

## Нәтиже {#outcome}

Екінші аккаунтқа сіздің аккаунтыңыздың метадеректерін ғана жаңартуға мүмкіндік беріңіз, басқа ештеңеге рұқсат бермеңіз. Ауқымы шектеулі бір рұқсатты тікелей бересіз, өкілдік берілген жазуды тексересіз және рұқсатты қайтарып аласыз. Содан кейін дәл сол рұқсатты қайта пайдалануға болатын рөлге қосасыз.

## Алғышарттар {#prerequisites}

- [Iroha желісін іске қосу](/kk/get-started/launch-iroha.md) бетінен алынған, `./localnet/client.toml` файлы бар жасалған жергілікті желі, сондай-ақ `iroha` және `kagami` екілік файлдары.
- `jq`.
- Рөлге қатысты қадамдар үшін `CanManageRoles` рұқсатын ұстайтын қол қоюшы. Бұл рұқсатты генезис береді; жасалған жергілікті желіге ол енгізілмеген. [Генезис конфигурациясы](/kk/guide/configure/genesis.md) бетін қараңыз.

Сіз ортақ пайдалануға беретін аккаунт — желінің клиент аккаунты. Өкіл аккаунтты жасап, оған комиссияларға арналған біраз XOR жіберіңіз. Аударым сонымен бірге аккаунтты тіркейді:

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

## Қадамдар {#steps}

### 1. Ауқымы бір аккаунтпен шектелген рұқсатты беру {#_1-grant-a-permission-scoped-to-one-account}

Рұқсат токендері — типтелген JSON нысандары. Аккаунтты `payload` ішінде I105 ID түрінде ұстаңыз; бұл қатаң өрісте бүркеншік ат жарамсыз.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

Аккаунт өз метадеректерін өзі басқарады, сондықтан ол бұл рұқсатты басқа аккаунтқа ешбір әкімшісіз бере алады.

### 2. Өкілдік берілген рұқсатты пайдалану {#_2-exercise-the-delegated-permission}

Жазу үшін өкіл аккаунттың қол қоюшысын және комиссия балансын пайдаланыңыз. JSON мәндері стандартты кірістен оқылады.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. Рұқсатты рөлге қосу {#_3-put-the-permission-in-a-role}

Рөл — рұқсаттардың атауы бар жиыны. Оны бірнеше аккаунтқа бірдей қол жеткізу рұқсаты қажет болғанда пайдаланыңыз. Қол қоюшыға `CanManageRoles` қажет. `ledger role register` бос рөл жасап, оны қол қоюшыға тағайындайды; келесі пәрмендер рұқсатты қосып, рөлді өкіл аккаунтқа тағайындайды:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Rust клиенттері де дәл осы модельді пайдалана алады. Мұнда `client` — `registrar_account` ретінде қол қоятын `iroha::blocking::Client`; ол аккаунт CLI қадамдарындағыдай рөлдің бастапқы иесі болады. Үш аккаунт айнымалысының бәрі — алдын ала талданған `AccountId` мәндері:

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

### 4. Қол жеткізу рұқсатын қайтарып алу {#_4-revoke-the-access}

Рұқсаттар мен рөлдердің мерзімі өтпейді. Қол жеткізу рұқсаты енді қажет болмағанда оларды қайтарып алыңыз:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Рөлді жасамаған болсаңыз, екінші пәрменді өткізіп жіберіңіз.

## Тексеру {#verify}

2-қадамнан кейін рұқсатты және өкіл аккаунт жазған нақты мәнді оқыңыз:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

Рұқсаттар тізімінде ауқымы `TARGET_ACCOUNT` аккаунтымен шектелген `CanModifyAccountMetadata` болуы, ал метадеректі оқу `"delegated"` қайтаруы тиіс.

3-қадамнан кейін тағайындаудың екі жағын да оқыңыз:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

4-қадамнан кейін 2-қадамдағы жазуды қайталаңыз. Желі оны қабылдамауы тиіс.

## Ақауларды жою {#troubleshooting}

- `Can't register role` қол қоюшыда `CanManageRoles` жоқ екенін білдіреді. Ауқымы шектеулі рұқсатты кеңірегімен алмастырмаңыз; рұқсатты желі операторынан сұраңыз.
- Рұқсат беріп жатқанда сол рұқсатты атайтын қате шықса, қол қоюшы рұқсат мазмұнындағы нысанды басқармайды. Рұқсатты тек нысаналы аккаунт немесе оны ұстап тұрған аккаунт бере алады.
- Мазмұнды талдау қатесі әдетте `account` мәні `payload` ішіне емес, жанына қойылғанын, I105 ID орнына бүркеншік ат берілгенін немесе JSON мәні екі рет тырнақшаға алынғанын білдіреді.
- Комиссияға байланысты бас тарту сол қадамды жіберген қол қоюшыға қатысты. Басқарушы мен өкіл аккаунтты бөлек-бөлек қаржыландырыңыз.
- Басқа аккаунттың рөлдерін немесе рұқсаттарын оқу үшін сол аккаунтқа арналған `CanReadAccountData` немесе `CanReadAllLedgerData` қажет.
- Тазалау үшін `account role revoke`, содан кейін `ledger role permission revoke` және соңында `ledger role unregister` орындаңыз; әрқайсысы бөлек жазу операциясы және `--fee-payer authority` қамтуы керек.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі рөлдердің интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [Бекітілген коммиттегі рұқсаттардың интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [Бекітілген коммиттегі кіріктірілген рұқсаттардың деректер моделі](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [Рұқсаттар мен рөлдер](/kk/blockchain/permissions.md)
- [Рұқсат токендерінің анықтамасы](/kk/reference/permissions.md)
- [Метадеректер](./metadata.md)
