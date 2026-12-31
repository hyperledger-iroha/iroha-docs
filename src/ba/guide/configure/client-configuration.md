---
translation_locale: ba
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# Клиент конфигурацияһы {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/ba/reference/binaries.md)

Iroha CLI һәм SDK клиенттары TOML конфигурацияһын ҡуллана. Репозиторийҙа ғәҙәттәге конфигурацияның хәҙерге версияһы `defaults/client.toml` файлында бирелә. Локаль селтәрҙәрҙе булдырғанда ла һөҙөмтәләр каталогына уға тап килгән `client.toml` файлы яҙыла.

::: details Клиент конфигурацияһы ҡалыбы

<<< @/snippets/client.template.toml

:::

## Клиент конфигурацияһын төҙөү {#build-a-client-configuration}

Селтәрҙе һайлағыҙ һәм башланғыс ҡалыпты скачать итегеҙ. Үҙ машинағыҙҙа урын билдәләүселәрҙе алмаштырығыҙ. Оператор менән сылбыр һәм селтәр идентификаторҙарын тикшерергә. Шәхси асҡысты айырым файлда һаҡлағыҙ.

<ClientTemplate />

## Төп ҡырҙар {#core-fields}

Клиент конфигурацияһында кәмендә сылбыр, селтәр, Torii мөрәжәғәт нөктәһе һәм ҡул ҡуйыусы аккаунт күрһәтелергә тейеш:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` ебәрелгән транзакциялар ҡараған сылбырҙы һайлай.
- `network_id_file` параметрында Kagami ҡултамғалы генезис блогы эргәһенә яҙған `genesis.expected_hash` файлы күрһәтелә. Ҡиммәтте конфигурация файлының үҙенә яҙыу өсөн `network_id = "hash:..."` ҡулланығыҙ. Ике параметрҙың береһен генә мотлаҡ билдәләгеҙ. Селтәр ID-һы генезис блогынан алына, шуға күрә уның ярҙамында сылбыр ID-һы бер үк булған ике селтәрҙе айырып була.
- `network_id` — genesis-тан алынған һәм һәр ҡул ҡуйылған һорау бәйләнгән селтәр идентификаторы. `network_id` йәки `network_id_file`-дың теүәл береһен генә көйләгеҙ; төйөн был ҡиммәтте `GET /v1/accounts/capabilities` нөктәһендә иғлан итә.
- `torii_url` селтәр төйөнөнөң Torii HTTP API адресын күрһәтә.
- `[account].chain_discriminant` [аккаунттарҙың I105 адрестары](/ba/reference/i105.md) өсөн селтәр префиксын һайлай. Асыҡ SORA селтәре өсөн уның урынына `profile = "taira"` йәки `profile = "minamoto"` тип яҙа алаһығыҙ.
- Транзакцияларға ҡул ҡуйыу өсөн `[account].public_key` һәм уға пар булған йәшерен асҡыс ҡулланыла. `private_key_file` һәм `private_key` параметрҙарының береһен генә мотлаҡ билдәләгеҙ. Асҡыс файлы хужаһы ғына уҡый алған ғәҙәти файл булырға тейеш.

Билдәһеҙ асҡыстар кире ҡағыла. Аккаунт ID-һында домен юҡ, шуға күрә `[account]` бүлегендә `domain` ҡыры юҡ.

Аккаунт блокчейнда алдан уҡ булырға тейеш. Ғәҙәттәге локаль селтәрҙә уны тупланмаға ингән генезис блогы манифесы теркәй.

## Төп аутентификация {#basic-authentication}

Мотлаҡ булмаған `[basic_auth]` бүлеге клиент һорауҙарына HTTP протоколының `Authorization` башлығын өҫтәй. Iroha төйөндәре был таныу мәғлүмәттәрен туранан-тура эшкәртмәй. Уларҙы Torii-ға Nginx кеүек кире прокси аша мөрәжәғәт иткәндә ҡулланығыҙ.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## Транзакция көйләүҙәре {#transaction-settings}

Транзакцияларҙы эшкәртеү тәртибе `[transaction]` бүлегендә көйләнә:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` — транзакцияның ғәмәлдә булыу ваҡыты, миллисекундтарҙа.
- `status_timeout_ms` клиенттың транзакция статусын күпме көтөүен билдәләй.
- `nonce = true` клиентҡа, ҡабатланған транзакцияларҙың хештары төрлө булһын өсөн, бер тапҡыр ҡулланыла торған һан өҫтәргә ҡуша.

Бында ғәҙәттәге ҡиммәттәр күрһәтелгән. `time_to_live_ms` кәмендә 1000 булырға тейеш, ә `status_timeout_ms` оҙайлығы `time_to_live_ms` ҡиммәтенән арта алмай.

Конфигурацияла транзакция комиссияларын кем түләүе күрһәтелмәй. CLI ҡулланғанда транзакция ебәргән һәр командала түләүсене һайлағыҙ, мәҫәлән, `--fee-payer authority` тип күрһәтегеҙ.

## Мөхит үҙгәреүсәндәре аша ҡиммәттәрҙе алмаштырыу {#environment-overrides}

SDK һәм CLI түбәндәге үҙгәреүсәндәрҙе уҡый. Үҙгәреүсәнгә ҡиммәт бирелһә, ул файлдағы ҡиммәттән өҫтөнөрәк була:

| Үҙгәреүсән | Ҡыр |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect сираты көйләүҙәре {#connect-queue-settings}

`iroha` CLI-ы шулай уҡ локаль сират торошо өсөн мотлаҡ булмаған `[connect]` бүлеген уҡый:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI был каталогты [Iroha Connect](/ba/cookbook/wallet-connect.md) сиратының диагностика мәғлүмәттәрен ҡарау һәм экспортлау өсөн ҡуллана. Ғәҙәттәге ҡиммәт — `~/.iroha/connect`. Был бүлек CLI өсөн тәғәйенләнгән. Шул уҡ файлды Rust SDK ярҙамында тейәгән программа тәүҙә бүлекте алып ташларға тейеш.

## Конфигурациялар булдырыу {#generating-configurations}

Бер тапҡыр ҡулланырлыҡ локаль селтәрҙәр өсөн Kagami-ҙы һайлағыҙ. Ул Iroha 3 өсөн бер-береһенә тап килгән конфигурацияларҙы, генезис блогын, скрипттарҙы һәм README файлын яҙа:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Төйөндәрҙе `bash ./localnet/start.sh` ярҙамында эшләтеп ебәрегеҙ, шунан булдырылған `./localnet/client.toml` файлын CLI менән ҡулланығыҙ:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Айырым компьютерҙарҙан торған селтәр өсөн `kagami network create` командаһы оператор аккаунтына тәғәйенләнгән `client.toml` файлын яҙа. [Селтәрҙе йәйелдереү өсөн асҡыстар](/ba/guide/configure/keys-for-network-deployment.md) бүлеген ҡарағыҙ.
