---
translation_locale: ba
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-6
---

# SDK буйынса аҙымлап өйрәнеү ҡулланмалары {#sdk-tutorials}

Был биттәрҙә төп эш киңлегенән таратылған Iroha 3 клиенттары менән эш башлау юлдары ҡыҫҡаса тасуирлана. Унда пакеттарҙың каноник исемдәре, урынлаштырыу юлдары һәм эш башлау өсөн иң ябай миҫалдар бирелгән.

## Тәҡдим ителгән тәртип {#recommended-order}

1. [Iroha 3-тө урынлаштырыу](/ba/get-started/install-iroha.md)
2. [Iroha 3-тө эшләтеп ебәреү](/ba/get-started/launch-iroha.md)
3. SDK һайлағыҙ:
   - [Rust](/ba/guide/tutorials/rust.md)
   - [Python](/ba/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/ba/guide/tutorials/javascript.md)
   - [Kotlin, Android һәм Java](/ba/guide/tutorials/kotlin-java.md)
   - [Swift һәм iOS](/ba/guide/tutorials/swift.md)
   - [C# һәм .NET](/ba/guide/tutorials/csharp.md)
4. Клиент ҡушымтаһының тулы өлгөһө кәрәк булһа, [ҡушымта миҫалдарын](/ba/guide/tutorials/sample-apps.md) ҡарағыҙ.
5. Осрашыуҙың йәшәү циклындағы иҫбатлауға бәйләнгән ғәмәлдәрҙе реестрҙың ысынлығы раҫланған торошо менән берләштереү өсөн [Kaigi авторизацияһы](/ba/guide/tutorials/kaigi.md) механизмын ҡулланығыҙ.
6. Контракттар яҙыу өсөн [Kotodama теле буйынса күҙәтеүҙән](/ba/guide/tutorials/kotodama.md) башлағыҙ, һуңынан сылбырҙағы реестрҙа беркетелгән бәйлелектәре булған, ҡабаттан ҡулланыла торған Kotodama сығанаҡ код китапханалары өсөн [Musubi пакеттарын](/ba/guide/tutorials/musubi.md) ҡулланығыҙ.

## SDK һайлау {#choose-an-sdk}

Һәр SDK-ны үҙегеҙ тоташҡан төйөн менән бер үк сығанаҡ код редакцияһынан йыйығыҙ.

| SDK | Пакет | Талаптар | Ҡул ҡуйыу өсөн асҡыс алгоритмдары |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | `iroha` йыйылмаһында ҡабыҙылған бөтә алгоритмдар |
| Python | `iroha-python` | Python 3.10 йәки яңыраҡ версия | комиссияһы алдан иҫәпләнгән транзакциялар өсөн Ed25519, башҡа алгоритмдар өсөн криптографик ярҙамсы функциялар |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | айырым күрһәтелмәһә, ML-DSA-65, шулай уҡ Ed25519 һәм башҡалар |
| Kotlin һәм Java | `core-jvm`, `client-android` | Java 8 API кимәле йәки Android API 24 | ML-DSA-65, Ed25519 һәм башҡалар |
| Swift | `IrohaSwift` | iOS 15 йәки macOS 12, Swift ҡоралдары 5.9 | айырым күрһәтелмәһә, ML-DSA-65, шулай уҡ Ed25519 һәм башҡалар |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Ed25519 ғына |

Rust крейтынан тыш һәр SDK аккаунттар менән эшләү, кодлау һәм ҡул ҡуйыу ғәмәлдәренең ҡайһы берҙәре йәки бөтәһе өсөн дә Iroha сығанаҡ кодынан йыйылған, платформаға хас китапхананы ҡуллана. Һәр биттә уның ниндәй ғәмәлдәргә кәрәклеге күрһәтелә.

## Уртаҡ миҫал {#the-shared-example}

Һәр SDK битендә бер үк бәләкәй программа ҡулланыла:

1. Бер Torii мөрәжәғәт нөктәһенә тоташығыҙ.
2. Төйөн статусын һәм аккаунттың баланстарын уҡығыҙ.
3. Бер актив берәмеген күсерегеҙ.
4. Транзакцияның `Applied` статусын алыуын көтөгөҙ.
5. Яңы алыусының балансында `1 XOR` булыуын тикшерегеҙ.

Транзакцияла уның ҡайһы селтәр өсөн тәғәйенләнеүе күрһәтелә, шуға күрә клиентҡа мөрәжәғәт нөктәһенән тыш өс ҡиммәт кәрәк. Улар — селтәр ID-һы, йәшерен асҡыс һәм шул асҡыс менән идара ителгән аккаунт. Селтәр ID-һы — селтәрҙең генезис блогы хешы. Ул клиент конфигурацияһындағы `chain` UUID-һы түгел.

### Күсермәне башҡарыу {#run-the-transfer}

Тәүҙә SDK-ны йыйығыҙ. JavaScript өсөн репозиторийҙың таҙа күсермәһен ҡулланығыҙ, сөнки натив компонентты йыйғанда сығанаҡ кодтың торошо теркәлә. CLI ҡулланһағыҙ, SDK йыйыу аҙымын үткәреп ебәрегеҙ.

[Булдырылған селтәрҙе](/ba/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network) эшләтеп ебәрегеҙ. Архивты Iroha репозиторийының төп каталогына һаҡлағыҙ.

[Проекттарҙы сығанаҡ коды менән күсереп алыу](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Бер бүлкәттәге командаларҙы Python 3.11 йәки яңыраҡ версия менән башҡарығыҙ. Һәр эшләтеп ебәргәндә яңы алыусыға `1 XOR` ебәрелә.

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

Һуңғы ике юлды тикшерегеҙ. Балансты айырым тикшереү өсөн `<RECIPIENT>` урынына күрһәтелгән адресты ҡуйығыҙ.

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

### Локаль селтәр әҙерләү {#prepare-a-local-network}

Артабанғы көйләү код өҙөктәрен айырым эшләтеп ебәреү өсөн генә кәрәк.

[Локаль селтәр булдырып, эшләтеп ебәрегеҙ](/ba/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network), шунан алыусы өсөн асҡыс булдырығыҙ һәм миҫалдар уҡыған ҡиммәттәрҙе экспортлағыҙ. Булдырылған клиенттың Ed25519 асҡысы һәм аҡса һалынған XOR балансы бар:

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

Конфигурацияла `802620` Ed25519 йәшерен асҡысын, ә `ed0120` Ed25519 асыҡ асҡысын билдәләй. Һәр префикстан һуңғы ун алтылы иҫәп системаһында яҙылған 64 цифр — SDK ҡабул иткән эшкәртелмәгән асҡыс. Актив — XOR, был селтәрҙә селтәр комиссияһы ла шул актив менән түләнә. Аккаунттар өсөн ғәҙәттәге сәйәсәт ҡулланылһа, күсереү барышында алыусының аккаунты булдырыла.

::: warning
Мөхит үҙгәреүсәндәрендә бер тапҡыр ҡулланыла торған асҡыстарҙы ғына ҡулланығыҙ. Эш мөхитендәге ҡушымта асҡысын асҡыстар һаҡлағысынан йәки серҙәр менән идара итеү системаһынан тейәй.
:::

### «Тамамланды» нимәне аңлата {#what-done-means}

HTTP һорауының ҡабул ителеүе транзакцияның тамамланыуын аңлатмай. Төйөндөң глобаль торошонда транзакция блокта `Applied` тип күрһәтелгәс кенә бөтә SDK уңыш тураһында хәбәр итә. `Rejected` һәм `Expired` — транзакцияның уңышһыҙ тамамланыуын белдергән һуңғы статустар.

Ебәргәндән һуң тоташыу өҙөлһә, һөҙөмтә билдәһеҙ ҡала. Транзакция хешын һаҡлағыҙ һәм уның статусын һорағыҙ. Икенсе транзакция төҙөп ебәрмәгеҙ, сөнки икеһе лә ҡулланылыуы мөмкин.

## Миҫалдар {#samples}

Төп проекттың эш киңлегендә JavaScript практик миҫалдары, Swift/iOS һәм Android өсөн өлгө проекттар, шулай уҡ C# өсөн консоль миҫалдары бар.

- [Ҡушымта миҫалдарына күҙәтеү](/ba/guide/tutorials/sample-apps.md)
- [JavaScript ҡушымтаһында Kaigi авторизацияһы](/ba/guide/tutorials/kaigi.md)
- [Kotodama телендә детерминизм һәм осраҡлылыҡ](/ba/guide/tutorials/randomness.md)

## Төп мәғлүмәт сығанағы {#source-of-truth}

Бындағы бөтә SDK биттәре төп проекттың эш киңлегендәге ғәмәлдәге сығанаҡтарға нигеҙләнгән:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (тәү сиратта Kotlin өсөн эшләнгән Android интерфейсының Java варианты)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

Шик тыуһа, ошо каталогтарҙағы README файлына һәм пакет метамәғлүмәттәренә таянығыҙ. Улар һеҙ йыйған сығанаҡ код редакцияһын тасуирлай.
