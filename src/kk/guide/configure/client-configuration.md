---
translation_locale: kk
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Клиент конфигурациясы {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/kk/reference/binaries.md)

Iroha CLI және SDK клиенттері TOML конфигурациясын пайдаланады. Репозиторийде ағымдағы әдепкі конфигурация `defaults/client.toml` файлында беріледі; жасалған жергілікті желілер де шығыс каталогына сәйкес `client.toml` файлын жазады.

::: details Клиент конфигурациясының үлгісі

<<< @/snippets/client.template.toml

:::

## Клиент конфигурациясын құрастырыңыз {#build-a-client-configuration}

Желіні таңдап, бастапқы үлгіні жүктеп алыңыз. Толтырғыштарды өз құрылғыңызда ауыстырыңыз. Оператормен тізбек пен желі идентификаторларын тексеріңіз. Жеке кілтті бөлек файлда сақтаңыз.

<ClientTemplate />

## Негізгі өрістер {#core-fields}

Клиент конфигурациясы кем дегенде тізбекті, желіні, Torii соңғы нүктесін және қол қоятын аккаунтты анықтайды:

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` жіберілетін транзакциялар тиесілі тізбекті таңдайды.
- `network_id_file` Kagami қол қойылған генезистің жанына жазатын `genesis.expected_hash` файлын атайды. Мәнді файлдың өзіне жазу үшін `network_id = "hash:..."` пайдаланыңыз. Екеуінің тек біреуін орнатыңыз. Желі ID-і генезис блогынан алынады, сондықтан ол тізбек ID-і бірдей екі желіні ажыратады.
- `network_id` — әр қол қойылған сұрау байланатын, генезистен туындайтын желілік сәйкестік. `network_id` не `network_id_file` параметрінің дәл біреуін баптаңыз; түйін мәнді `GET /v1/accounts/capabilities` арқылы жариялайды.
- `torii_url` түйіннің Torii HTTP API мекенжайын көрсетеді.
- `[account].chain_discriminant` [I105 аккаунт мекенжайларының](/kk/reference/i105.md) желілік префиксін таңдайды. Жалпыға ашық SORA желісі үшін оның орнына `profile = "taira"` немесе `profile = "minamoto"` деп жаза аласыз.
- `[account].public_key` және оның жеке кілті транзакцияларға қол қояды. `private_key_file` және `private_key` параметрлерінің тек біреуін орнатыңыз. Кілт файлы тек иесі оқи алатын кәдімгі файл болуы тиіс.

Белгісіз кілттер қабылданбайды. Аккаунт ID-інде домен болмайды, сондықтан `[account]` бөлімінде `domain` өрісі жоқ.

Аккаунт тізбекте бұрыннан болуы тиіс. Әдепкі жергілікті желіде мұны бірге берілген генезис манифесті қамтамасыз етеді.

## Базалық аутентификация {#basic-authentication}

Міндетті емес `[basic_auth]` бөлімі клиент сұраныстарына HTTP `Authorization` тақырыбын қосады. Iroha түйіндері бұл тіркелгі деректерін тікелей өңдемейді; оларды Torii Nginx сияқты кері проксидің артында болғанда пайдаланыңыз.

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## Транзакция параметрлері {#transaction-settings}

Транзакция әрекеті `[transaction]` бөлімінде конфигурацияланады:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` — транзакцияның миллисекундпен берілген жарамдылық мерзімі.
- `status_timeout_ms` клиенттің транзакция мәртебесін қанша уақыт күтетінін басқарады.
- `nonce = true` қайталанған транзакциялардың хэштері әртүрлі болуы үшін клиенттен нонс қосуды сұрайды.

Көрсетілген мәндер — әдепкі мәндер. `time_to_live_ms` кемінде 1000 болуы тиіс, ал `status_timeout_ms` мәні `time_to_live_ms` мәнінен ұзақ бола алмайды.

Конфигурацияда транзакция комиссиясын кім төлейтіні көрсетілмейді. CLI пайдаланғанда, төлеушіні транзакция жіберетін әр пәрменде таңдаңыз, мысалы, `--fee-payer authority`.

## Орта айнымалыларымен қайта анықтау {#environment-overrides}

SDK мен CLI мына айнымалыларды оқиды. Орнатылған айнымалы файлдағы мәннен басым болады:

| Айнымалы | Өріс |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect кезегінің параметрлері {#connect-queue-settings}

`iroha` CLI жергілікті кезек күйі үшін міндетті емес `[connect]` бөлімін де оқиды:

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI бұл каталогты [Iroha Connect](/kk/cookbook/wallet-connect.md) кезегінің диагностикасын қарап шығу және экспорттау үшін пайдаланады. Әдепкі мәні — `~/.iroha/connect`. Бұл бөлім CLI құралына тиесілі: дәл сол файлды Rust SDK арқылы жүктейтін бағдарлама алдымен оны алып тастауы тиіс.

## Конфигурациялар жасау {#generating-configurations}

Бір реттік жергілікті желілер үшін Kagami құралын таңдаған дұрыс, себебі ол өзара сәйкес Iroha 3 конфигурацияларын, генезисті, скрипттерді және README файлын жазады:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Түйіндерді `bash ./localnet/start.sh` арқылы іске қосып, содан кейін CLI құралымен бірге жасалған `./localnet/client.toml` файлын пайдаланыңыз:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Бөлек машиналардан тұратын желі үшін `kagami network create` оператор аккаунтына арналған `client.toml` файлын жазады. [Желіні орналастыруға арналған кілттер](/kk/guide/configure/keys-for-network-deployment.md) бетін қараңыз.
