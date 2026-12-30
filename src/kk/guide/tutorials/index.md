---
translation_locale: kk
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# SDK практикалық сабақтары {#sdk-tutorials}

Бұл беттерде негізгі жұмыс кеңістігінен жеткізілетін Iroha 3 клиенттерінің бастау нүктелері қысқаша берілген: пакеттердің канондық атаулары, орнату жолдары және ең шағын бастапқы мысалдар.

## Ұсынылатын рет {#recommended-order}

1. [Iroha 3 орнату](/kk/get-started/install-iroha.md)
2. [Iroha 3 желісін іске қосу](/kk/get-started/launch-iroha.md)
3. SDK таңдаңыз:
   - [Rust](/kk/guide/tutorials/rust.md)
   - [Python](/kk/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/kk/guide/tutorials/javascript.md)
   - [Kotlin, Android және Java](/kk/guide/tutorials/kotlin-java.md)
   - [Swift және iOS](/kk/guide/tutorials/swift.md)
   - [C# және .NET](/kk/guide/tutorials/csharp.md)
4. Толық клиент қолданбасының үлгісі қажет болса, [үлгі қолданбаларды](/kk/guide/tutorials/sample-apps.md) қараңыз.
5. Кездесудің дәлелдемеге байланған өмірлік цикл әрекеттерін аутентификацияланған тізілім күйімен біріктіру үшін [Kaigi авторизациясын](/kk/guide/tutorials/kaigi.md) пайдаланыңыз.
6. Келісімшарттар жазу үшін [Kotodama тілі бойынша шолудан](/kk/guide/tutorials/kotodama.md) бастаңыз, содан кейін тізбектегі тізілімде бекітілген тәуелділіктері бар, қайта қолданылатын Kotodama бастапқы код кітапханалары үшін [Musubi пакеттерін](/kk/guide/tutorials/musubi.md) пайдаланыңыз.

## SDK таңдау {#choose-an-sdk}

Әр SDK-ді өзіңіз қосылатын түйінмен бірдей бастапқы код ревизиясынан құрастырыңыз.

| SDK | Пакет | Қажет нәрселер | Қол қоюға арналған кілт алгоритмдері |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | `iroha` құрастырылымы қосатын барлық алгоритм |
| Python | `iroha-python` | Python 3.10 немесе одан кейінгі нұсқа | Комиссиясы алдын ала есептелген транзакциялар үшін Ed25519; басқа алгоритмдер криптографиялық көмекші функциялар арқылы |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | Әдепкі бойынша ML-DSA-65, Ed25519 және басқалары |
| Kotlin және Java | `core-jvm`, `client-android` | Java 8 API деңгейі немесе Android API 24 | ML-DSA-65, Ed25519 және басқалары |
| Swift | `IrohaSwift` | iOS 15 немесе macOS 12, Swift құралдары 5.9 | Әдепкі бойынша ML-DSA-65, Ed25519 және басқалары |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Тек Ed25519 |

Rust крейтінен басқа әрбір SDK аккаунт, кодтау және қол қою жұмысының бір бөлігі немесе бәрі үшін Iroha бастапқы кодынан құрастырылған нативті кітапхананы пайдаланады. Оның не үшін қажет екені әр бетте көрсетілген.

## Ортақ мысал {#the-shared-example}

Әр SDK беті бірдей шағын бағдарламаны пайдаланады:

1. Бір Torii соңғы нүктесіне қосылу.
2. Түйін мәртебесін және аккаунт баланстарын оқу.
3. Активтің бір бірлігін аудару.
4. Транзакция `Applied` болғанша күту.
5. Жаңа алушының балансында `1 XOR` бар екенін тексеріңіз.

Транзакция өзі арналған желіні атап көрсетеді, сондықтан клиентке соңғы нүктеден бөлек үш мән қажет: желі ID-і, жеке кілт және сол кілт басқаратын аккаунт. Желі ID-і — желінің генезис блогының хэші. Ол клиент конфигурациясындағы `chain` UUID мәні емес.

### Аударымды орындау {#run-the-transfer}

Алдымен SDK жинаңыз. JavaScript үшін репозиторийдің таза көшірмесін пайдаланыңыз, себебі нативті компонентті жинау кезінде бастапқы кодтың күйі тіркеледі. CLI қолдансаңыз, SDK жинау қадамын өткізіп жіберіңіз.

[Жасалған желіні](/kk/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network) іске қосыңыз. Мұрағатты Iroha репозиторийінің түбірлік қалтасына сақтаңыз.

[Жобаларды бастапқы кодымен жүктеп алу](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Бір қойындыдағы пәрмендерді Python 3.11 немесе одан кейінгі нұсқамен орындаңыз. Әр іске қосқанда жаңа алушыға `1 XOR` жіберіледі.

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

Соңғы екі жолды тексеріңіз. Балансты бөлек тексеру үшін `<RECIPIENT>` орнына көрсетілген мекенжайды қойыңыз.

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### Жергілікті желіні дайындау {#prepare-a-local-network}

Келесі баптау код үзінділерін жеке іске қосу үшін ғана қажет.

[Жергілікті желіні жасап, іске қосыңыз](/kk/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network), содан кейін алушының кілтін жасап, мысалдар оқитын мәндерді экспорттаңыз. Жасалған клиентте Ed25519 кілті және қаржыландырылған XOR балансы бар:

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

Конфигурациядағы `802620` — Ed25519 жеке кілтінің, ал `ed0120` — Ed25519 ашық кілтінің белгісі. Әр префикстен кейінгі 64 он алтылық цифр — SDK қабылдайтын өңделмеген кілт. Актив — XOR, осы желіде желілік комиссия да сонымен төленеді. Әдепкі аккаунт саясатында аударым алушының аккаунтын жасайды.

::: warning
Орта айнымалыларында тек бір реттік кілттерді пайдаланыңыз. Өндірістік қолданба кілтін кілттер қоймасынан немесе құпия деректер менеджерінен жүктейді.
:::

### «Аяқталды» нені білдіреді {#what-done-means}

Қабылданған HTTP сұранысы аяқталған транзакцияны білдірмейді. Барлық SDK түйіннің жаһандық күйі транзакцияны блокта `Applied` деп көрсеткеннен кейін ғана сәтті аяқталғанын хабарлайды. `Rejected` және `Expired` — түпкілікті сәтсіздіктер.

Жібергеннен кейін қосылым үзілсе, нәтиже белгісіз болады. Транзакция хэшін сақтап, оның мәртебесін сұраңыз. Екінші транзакцияны құрастырып, жібермеңіз: екеуі де қолданылуы мүмкін.

## Үлгілер {#samples}

Негізгі жұмыс кеңістігінде JavaScript мысалдары, Swift/iOS және Android үлгі жобалары, сондай-ақ C# консольдік үлгілері бар.

- [Үлгі қолданбаларға шолу](/kk/guide/tutorials/sample-apps.md)
- [JavaScript қолданбасындағы Kaigi авторизациясы](/kk/guide/tutorials/kaigi.md)
- [Kotodama тіліндегі детерминизм және кездейсоқтық](/kk/guide/tutorials/randomness.md)

## Негізгі дереккөз {#source-of-truth}

Мұндағы барлық SDK беті ағымдағы негізгі жұмыс кеңістігі негізінде жазылған:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (алдымен Kotlin тіліне бейімделген Android интерфейсінің Java нұсқасы)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

Күмәніңіз болса, сол каталогтардағы README файлы мен пакет метадеректеріне сүйеніңіз; оларда сіз құрастырып жатқан бастапқы код ревизиясы сипатталған.
