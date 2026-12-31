---
translation_locale: hy
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# SDK-ի ձեռնարկներ {#sdk-tutorials}

Այս էջերում ամփոփված են հիմնական աշխատանքային տարածքից մատակարարվող Iroha 3 կլիենտային մուտքի կետերը՝ փաթեթների կանոնիկ անունները, տեղադրման ուղիները և նվազագույն մեկնարկային օրինակները։

## Առաջարկվող հերթականություն {#recommended-order}

1. [Iroha 3-ի տեղադրում](/hy/get-started/install-iroha.md)
2. [Iroha 3-ի գործարկում](/hy/get-started/launch-iroha.md)
3. Ընտրեք SDK՝
   - [Rust](/hy/guide/tutorials/rust.md)
   - [Python](/hy/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/hy/guide/tutorials/javascript.md)
   - [Kotlin, Android և Java](/hy/guide/tutorials/kotlin-java.md)
   - [Swift և iOS](/hy/guide/tutorials/swift.md)
   - [C# և .NET](/hy/guide/tutorials/csharp.md)
4. Ամբողջական կլիենտային հավելվածի օրինակի համար ուսումնասիրեք [հավելվածների նմուշները](/hy/guide/tutorials/sample-apps.md)։
5. [Kaigi-ի լիազորումն](/hy/guide/tutorials/kaigi.md) օգտագործեք հանդիպման կենսացիկլի՝ ապացույցին կապված գործողությունները մատյանի նույնականացված վիճակի հետ ինտեգրելու համար։
6. Պայմանագրեր գրելու համար սկսեք [Kotodama լեզվի ակնարկը](/hy/guide/tutorials/kotodama.md), ապա վերաօգտագործելի Kotodama սկզբնական կոդի գրադարանների համար օգտագործեք [Musubi փաթեթները](/hy/guide/tutorials/musubi.md)՝ շղթայի ռեեստրից ամրագրված կախվածություններով։

## SDK-ի ընտրություն {#choose-an-sdk}

Յուրաքանչյուր SDK կառուցեք սկզբնական կոդի նույն վերանայումից, ինչ այն հանգույցը, որին միանում եք։

| SDK | Փաթեթ | Ինչ է անհրաժեշտ | Ստորագրման բանալիների ալգորիթմներ |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | բոլորը, որոնք միացված են `iroha`-ի կառուցման մեջ |
| Python | `iroha-python` | Python 3.10 կամ ավելի նոր | Ed25519՝ հաշվարկված միջնորդավճարով գործարքների համար, մյուս ալգորիթմները՝ կրիպտոգրաֆիկ օժանդակ մեթոդներով |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | Լռելյայն ML-DSA-65, նաև Ed25519 և այլն |
| Kotlin և Java | `core-jvm`, `client-android` | Java 8-ի API մակարդակ կամ Android API 24 | ML-DSA-65, Ed25519 և այլն |
| Swift | `IrohaSwift` | iOS 15 կամ macOS 12, Swift-ի գործիքներ 5.9 | Լռելյայն ML-DSA-65, նաև Ed25519 և այլն |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Միայն Ed25519 |

Բացի Rust-ի crate-ից, յուրաքանչյուր SDK հաշիվների, կոդավորման և ստորագրման իր ամբողջ աշխատանքի կամ դրա մի մասի համար օգտագործում է Iroha-ի սկզբնական կոդից կառուցված նատիվ գրադարան։ Յուրաքանչյուր էջում նշված է, թե ինչի համար է այն պետք։

## Ընդհանուր օրինակ {#the-shared-example}

SDK-ի բոլոր էջերն օգտագործում են նույն փոքր ծրագիրը՝

1. Միացեք Torii-ի մեկ վերջնակետի։
2. Կարդացեք հանգույցի կարգավիճակը և հաշվի մնացորդները։
3. Փոխանցեք ակտիվի մեկ միավոր։
4. Սպասեք, մինչև գործարքը դառնա `Applied`։
5. Ստուգեք, որ նոր ստացողի մնացորդը `1 XOR` է։

Գործարքը նշում է, թե որ ցանցի համար է, ուստի, բացի վերջնակետից, կլիենտին անհրաժեշտ է երեք արժեք՝ ցանցի ID-ն, գաղտնի բանալին և այդ բանալիով վերահսկվող հաշիվը։ Ցանցի ID-ն ցանցի գենեզիսի բլոկի հեշն է։ Այն կլիենտի կազմաձևման `chain` UUID-ն չէ։

### Կատարել փոխանցումը {#run-the-transfer}

Նախ կառուցեք SDK-ն։ JavaScript-ի համար օգտագործեք շտեմարանի մաքուր պատճենը, որպեսզի բնիկ բաղադրիչի կառուցման ժամանակ գրանցվի սկզբնական կոդի անփոփոխ վիճակը։ Եթե օգտվում եք CLI-ից, բաց թողեք SDK-ի կառուցումը։

Գործարկեք [ստեղծված ցանցը](/hy/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)։ Պահեք արխիվը Iroha-ի շտեմարանի արմատային պանակում։

[Ներբեռնել նախագծերը ելակոդով](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Գործարկեք մեկ ներդիրի հրամանները Python 3.11 կամ ավելի նոր տարբերակով։ Ամեն գործարկման ժամանակ `1 XOR` է փոխանցվում նոր ստացողի։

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

Ստուգեք վերջին երկու տողերը։ Մնացորդն առանձին ստուգելու համար `<RECIPIENT>`-ը փոխարինեք ցուցադրված հասցեով։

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

### Տեղային ցանցի նախապատրաստում {#prepare-a-local-network}

Հետևյալ կարգավորումը պետք է միայն կոդի առանձին հատվածներ գործարկելու համար։

[Գեներացրեք և գործարկեք տեղային ցանց](/hy/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network), ապա ստեղծեք ստացողի բանալի և արտահանեք այն արժեքները, որոնք կարդում են օրինակները։ Գեներացված կլիենտն ունի Ed25519 բանալի և XOR-ի համալրված մնացորդ՝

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

Կազմաձևման մեջ `802620`-ը նշում է Ed25519 գաղտնի բանալի, իսկ `ed0120`-ը՝ Ed25519 հանրային բանալի։ Յուրաքանչյուր նախածանցին հաջորդող 64 տասնվեցական նիշը չմշակված բանալին է, որն ընդունում են SDK-ները։ Ակտիվը XOR-ն է, որով այս ցանցում վճարվում է նաև ցանցի միջնորդավճարը։ Հաշիվների լռելյայն քաղաքականության դեպքում փոխանցումն ստեղծում է ստացողի հաշիվը։

::: warning
Միջավայրի փոփոխականներում օգտագործեք միայն ժամանակավոր բանալիներ։ Արտադրական հավելվածն իր բանալին բեռնում է բանալիների պահոցից կամ գաղտնի տվյալների կառավարիչից։
:::

### Ինչ է նշանակում «ավարտված» {#what-done-means}

Ընդունված HTTP հարցումն ավարտված գործարք չէ։ Բոլոր SDK-ները հաջողության մասին հայտնում են միայն այն բանից հետո, երբ հանգույցի գլոբալ վիճակը ցույց է տալիս, որ գործարքը բլոկում `Applied` է։ `Rejected`-ը և `Expired`-ը վերջնական ձախողումներ են։

Եթե ուղարկելուց հետո կապն ընդհատվում է, արդյունքն անհայտ է։ Պահեք գործարքի հեշը և հարցրեք դրա կարգավիճակը։ Մի կառուցեք և մի ուղարկեք երկրորդ գործարք. կարող են կիրառվել երկուսն էլ։

## Նմուշներ {#samples}

Հիմնական աշխատանքային տարածքը պարունակում է JavaScript-ի օրինակներ, Swift/iOS և Android նախագծերի նմուշներ և C#-ի կոնսոլային ծրագրերի նմուշներ։

- [Հավելվածների նմուշների ակնարկ](/hy/guide/tutorials/sample-apps.md)
- [Kaigi-ի լիազորում JavaScript հավելվածում](/hy/guide/tutorials/kaigi.md)
- [Դետերմինիզմ և պատահականություն Kotodama-ում](/hy/guide/tutorials/randomness.md)

## Հավաստի աղբյուր {#source-of-truth}

SDK-ի այստեղ ներկայացված բոլոր էջերը հիմնված են հիմնական պահոցի ընթացիկ աշխատանքային տարածքի վրա՝

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (Kotlin-ի վրա կենտրոնացած Android ինտերֆեյսի Java համարժեքը)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

Կասկածի դեպքում առաջնորդվեք այդ գրացուցակների README-ով և փաթեթների մետատվյալներով. դրանք նկարագրում են սկզբնական կոդի հենց այն վերանայումը, որը կառուցում եք։
