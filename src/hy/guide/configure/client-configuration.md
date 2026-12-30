---
translation_locale: hy
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Կլիենտի կազմաձևում {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/hy/reference/binaries.md)

Iroha CLI-ն և SDK կլիենտներն օգտագործում են TOML կազմաձևում։ Պահոցը ներկայիս լռելյայն տարբերակը տրամադրում է `defaults/client.toml`-ում. գեներացված տեղային ցանցերը համապատասխան `client.toml` են գրում նաև իրենց ելքային գրացուցակում։

::: details Կլիենտի կազմաձևման ձևանմուշ

<<< @/snippets/client.template.toml

:::

## Կառուցեք հաճախորդի կոնֆիգուրացիա {#build-a-client-configuration}

Ընտրեք ցանց և ներբեռնեք մեկնարկային ձևանմուշ: Փոխարինեք տեղապահները ձեր սեփական մեքենայի վրա: Ստուգեք շղթայի և ցանցի նույնացուցիչները օպերատորի հետ: Անձնական բանալին պահեք առանձին ֆայլում:

<ClientTemplate />

## Հիմնական դաշտեր {#core-fields}

Կլիենտի կազմաձևումը նվազագույնը նշում է շղթան, ցանցը, Torii-ի վերջնակետը և ստորագրող հաշիվը՝

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain`-ն ընտրում է այն շղթան, որին պատկանում են ուղարկված գործարքները։
- `network_id_file`-ը նշում է `genesis.expected_hash` ֆայլը, որը Kagami-ն գրում է ստորագրված գենեզիսի կողքին։ Արժեքը հենց այս ֆայլում գրելու համար օգտագործեք `network_id = "hash:..."`։ Սահմանեք երկուսից միայն մեկը։ Ցանցի ID-ն ստացվում է գենեզիսի բլոկից, ուստի այն տարբերում է շղթայի նույն ID-ն ունեցող երկու ցանցերը։
- `network_id`-ը ծագման վիճակից ստացված ցանցային նույնությունն է, որին կապվում է յուրաքանչյուր ստորագրված հարցում։ Կարգավորեք ճշգրիտ մեկը՝ `network_id` կամ `network_id_file`․ հանգույցը արժեքը հրապարակում է `GET /v1/accounts/capabilities`-ում։
- `torii_url`-ը մատնանշում է հանգույցի Torii HTTP API-ն։
- `[account].chain_discriminant`-ն ընտրում է [I105 հաշվի հասցեների](/hy/reference/i105.md) ցանցային նախածանցը։ SORA հանրային ցանցի համար դրա փոխարեն կարող եք գրել `profile = "taira"` կամ `profile = "minamoto"`։
- `[account].public_key`-ը և դրա գաղտնի բանալին ստորագրում են գործարքները։ Սահմանեք `private_key_file`-ից և `private_key`-ից միայն մեկը։ Բանալու ֆայլը պետք է լինի սովորական ֆայլ, որը կարող է կարդալ միայն դրա սեփականատերը։

Անհայտ բանալիները մերժվում են։ Հաշվի ID-ն դոմեն չի պարունակում, ուստի `[account]`-ը չունի `domain` դաշտ։

Հաշիվն արդեն պետք է գոյություն ունենա շղթայում։ Լռելյայն տեղային ցանցի համար դա ապահովում է ներառված գենեզիսի մանիֆեստը։

## Հիմնական նույնականացում {#basic-authentication}

Ոչ պարտադիր `[basic_auth]` բաժինը կլիենտի հարցումներին ավելացնում է HTTP `Authorization` վերնագիր։ Iroha-ի հանգույցներն այս մուտքի տվյալներն ուղղակիորեն չեն մեկնաբանում. օգտագործեք դրանք, երբ Torii-ն հակադարձ պրոքսիի հետևում է, օրինակ՝ Nginx-ի։

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## Գործարքների կարգավորումներ {#transaction-settings}

Գործարքների վարքագիծը կազմաձևվում է `[transaction]` բաժնում՝

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms`-ը գործարքի գործողության ժամկետն է միլիվայրկյաններով։
- `status_timeout_ms`-ը սահմանում է, թե որքան է կլիենտն սպասում գործարքի կարգավիճակին։
- `nonce = true`-ն կլիենտին հանձնարարում է ներառել նոնս, որպեսզի կրկնվող գործարքները տարբեր հեշեր ունենան։

Ցուցադրված արժեքները լռելյայն արժեքներն են։ `time_to_live_ms`-ը պետք է լինի առնվազն 1000, իսկ `status_timeout_ms`-ը չի կարող գերազանցել `time_to_live_ms`-ը։

Կազմաձևումը չի նշում, թե ով է վճարում գործարքների միջնորդավճարները։ CLI-ն օգտագործելիս վճարողին ընտրեք գործարք ուղարկող յուրաքանչյուր հրամանում, օրինակ՝ `--fee-payer authority`։

## Վերասահմանում միջավայրի փոփոխականներով {#environment-overrides}

SDK-ն և CLI-ն կարդում են այս փոփոխականները։ Սահմանված փոփոխականը գերակա է ֆայլի նկատմամբ՝

| Փոփոխական | Դաշտ |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect-ի հերթի կարգավորումներ {#connect-queue-settings}

`iroha` CLI-ն կարդում է նաև ոչ պարտադիր `[connect]` բաժինը՝ հերթի տեղային վիճակի համար՝

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI-ն այս գրացուցակն օգտագործում է [Iroha Connect](/hy/cookbook/wallet-connect.md)-ի հերթի ախտորոշիչ տվյալները զննելու և արտահանելու համար։ Լռելյայն արժեքը `~/.iroha/connect`-ն է։ Այս բաժինը վերաբերում է միայն CLI-ին. նույն ֆայլը Rust SDK-ով բեռնող ծրագիրը նախ պետք է հեռացնի այն։

## Կազմաձևման ֆայլերի գեներացում {#generating-configurations}

Ժամանակավոր տեղային ցանցերի համար նախընտրեք Kagami-ն, քանի որ այն գրում է Iroha 3-ի համապատասխան կազմաձևման ֆայլեր, գենեզիս, սկրիպտներ և README՝

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Հանգույցները գործարկեք `bash ./localnet/start.sh` հրամանով, ապա CLI-ի հետ օգտագործեք գեներացված `./localnet/client.toml`-ը՝

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Առանձին մեքենաներից կազմված ցանցի համար `kagami network create`-ը գրում է `client.toml` օպերատորի հաշվի համար։ Տե՛ս [Ցանցի տեղակայման բանալիներ](/hy/guide/configure/keys-for-network-deployment.md)։
