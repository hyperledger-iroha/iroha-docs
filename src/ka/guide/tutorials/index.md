---
translation_locale: ka
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# SDK-ის პრაქტიკული გაკვეთილები {#sdk-tutorials}

ეს გვერდები აჯამებს ძირითადი სამუშაო სივრცით მოწოდებულ Iroha 3 კლიენტებს: პაკეტების კანონიკურ სახელებს, ინსტალაციის გზებსა და მინიმალურ საწყის მაგალითებს.

## რეკომენდებული თანმიმდევრობა {#recommended-order}

1. [Iroha 3-ის ინსტალაცია](/ka/get-started/install-iroha.md)
2. [Iroha 3-ის გაშვება](/ka/get-started/launch-iroha.md)
3. აირჩიეთ SDK:
   - [Rust](/ka/guide/tutorials/rust.md)
   - [Python](/ka/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/ka/guide/tutorials/javascript.md)
   - [Kotlin, Android და Java](/ka/guide/tutorials/kotlin-java.md)
   - [Swift და iOS](/ka/guide/tutorials/swift.md)
   - [C# და .NET](/ka/guide/tutorials/csharp.md)
4. თუ კლიენტის სრული აპლიკაციის ნიმუში გჭირდებათ, დაათვალიერეთ [სანიმუშო აპლიკაციები](/ka/guide/tutorials/sample-apps.md).
5. გამოიყენეთ [Kaigi-ს ავტორიზაცია](/ka/guide/tutorials/kaigi.md), რათა შეხვედრის სასიცოცხლო ციკლის მოქმედებები, რომლებიც მტკიცებულებასთანაა დაკავშირებული, რეესტრის ავთენტიფიცირებულ მდგომარეობასთან გააერთიანოთ.
6. ხელშეკრულებების დასაწერად დაიწყეთ [Kotodama-ს ენის ტური](/ka/guide/tutorials/kotodama.md), შემდეგ კი ხელახლა გამოსაყენებელი Kotodama-ს წყარო კოდის ბიბლიოთეკებისთვის, რომლებსაც ჯაჭვზე არსებული რეესტრის დამაგრებული დამოკიდებულებები აქვს, გამოიყენეთ [Musubi-ის პაკეტები](/ka/guide/tutorials/musubi.md).

## SDK-ის არჩევა {#choose-an-sdk}

თითოეული SDK იმავე საწყისი რევიზიიდან ააწყვეთ, რომლიდანაც კვანძი, რომელსაც უკავშირდებით.

| SDK | პაკეტი | საჭიროა | ხელმოწერის გასაღებების ალგორითმები |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | ყველა, რომელსაც `iroha`-ს აწყობა რთავს |
| Python | `iroha-python` | Python 3.10 ან უფრო ახალი | Ed25519 შეფასებული საკომისიოს მქონე ტრანზაქციებისთვის; სხვა ალგორითმები კრიპტოგრაფიული დამხმარე ფუნქციებით |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | ნაგულისხმევად ML-DSA-65, ასევე Ed25519 და სხვა |
| Kotlin და Java | `core-jvm`, `client-android` | Java 8 API დონე ან Android API 24 | ML-DSA-65, Ed25519 და სხვა |
| Swift | `IrohaSwift` | iOS 15 ან macOS 12, Swift tools 5.9 | ნაგულისხმევად ML-DSA-65, ასევე Ed25519 და სხვა |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | მხოლოდ Ed25519 |

Rust კრეიტის გარდა, ყოველი SDK ანგარიშების, კოდირებისა და ხელმოწერის სამუშაოს ნაწილისთვის ან მთლიანად Iroha-ს საწყისი კოდიდან აწყობილ ნატიურ ბიბლიოთეკას იყენებს. თითოეულ გვერდზე ჩამოთვლილია, რას სჭირდება ის.

## საერთო მაგალითი {#the-shared-example}

ყოველი SDK-ის გვერდი ერთსა და იმავე მცირე პროგრამას იყენებს:

1. დაუკავშირდით Torii-ს ერთ ენდპოინტს.
2. წაიკითხეთ კვანძის სტატუსი და ანგარიშის ბალანსები.
3. გადარიცხეთ აქტივის ერთი ერთეული.
4. დაელოდეთ, სანამ ტრანზაქცია `Applied` გახდება.
5. შეამოწმეთ, რომ ახალი მიმღების ბალანსი არის `1 XOR`.

ტრანზაქცია ასახელებს ქსელს, რომლისთვისაც ის განკუთვნილია, ამიტომ კლიენტს ენდპოინტის გარდა სამი მნიშვნელობა სჭირდება: ქსელის ID, პირადი გასაღები და ანგარიში, რომელსაც ეს გასაღები აკონტროლებს. ქსელის ID ქსელის გენეზისის ბლოკის ჰეშია. ის კლიენტის კონფიგურაციის `chain` UUID არ არის.

### გადარიცხვის შესრულება {#run-the-transfer}

ჯერ ააგეთ SDK. JavaScript-ისთვის გამოიყენეთ საცავის სუფთა ასლი, რათა მშობლიური კომპონენტის აგებისას დაფიქსირდეს საწყისი კოდის უცვლელი მდგომარეობა. თუ CLI-ს იყენებთ, გამოტოვეთ SDK-ის აგება.

გაუშვით [შექმნილი ქსელი](/ka/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network). შეინახეთ არქივი Iroha-ს საცავის ძირეულ საქაღალდეში.

[პროექტების ჩამოტვირთვა საწყისი კოდით](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

გაუშვით ერთი ჩანართის ბრძანებები Python 3.11-ით ან უფრო ახალი ვერსიით. ყოველი გაშვება ახალ მიმღებს უგზავნის `1 XOR`-ს.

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

შეამოწმეთ ბოლო ორი ხაზი. ბალანსის ცალკე შესამოწმებლად ჩაანაცვლეთ `<RECIPIENT>` გამოტანილი მისამართით.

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

### ლოკალური ქსელის მომზადება {#prepare-a-local-network}

შემდეგი გამართვა საჭიროა მხოლოდ კოდის ცალკეული ფრაგმენტების გასაშვებად.

[შექმენით და გაუშვით ლოკალური ქსელი](/ka/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network), შემდეგ შექმენით მიმღების გასაღები და გაიტანეთ მნიშვნელობები, რომლებსაც მაგალითები კითხულობს. გენერირებულ კლიენტს Ed25519 გასაღები და შევსებული XOR ბალანსი აქვს:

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

`802620` კონფიგურაციაში Ed25519-ის პირად გასაღებს აღნიშნავს, `ed0120` კი — Ed25519-ის საჯარო გასაღებს. თითოეული პრეფიქსის შემდეგ მოცემული 64 თექვსმეტობითი ციფრი დაუმუშავებელი გასაღებია, რომელსაც SDK იღებს. აქტივი XOR-ია, რომლითაც ამ ქსელში საკომისიოც იხდება. ნაგულისხმევი ანგარიშის პოლიტიკით გადარიცხვა მიმღების ანგარიშს ქმნის.

::: warning
გარემოს ცვლადებში მხოლოდ ერთჯერადი გასაღებები გამოიყენეთ. საწარმოო აპლიკაცია თავის გასაღებს გასაღებების საცავიდან ან საიდუმლოების მართვის სისტემიდან ტვირთავს.
:::

### რას ნიშნავს „დასრულებულია“ {#what-done-means}

მიღებული HTTP მოთხოვნა დასრულებული ტრანზაქცია არ არის. ყველა SDK წარმატებას მხოლოდ მას შემდეგ ატყობინებს, რაც კვანძის გლობალური მდგომარეობა ტრანზაქციას ბლოკში `Applied` სტატუსით აჩვენებს. `Rejected` და `Expired` საბოლოო წარუმატებლობაა.

თუ გაგზავნის შემდეგ კავშირი წყდება, შედეგი უცნობია. შეინახეთ ტრანზაქციის ჰეში და მისი სტატუსი მოითხოვეთ. ნუ ააგებთ და გააგზავნით მეორე ტრანზაქციას: ორივე შეიძლება შესრულდეს.

## ნიმუშები {#samples}

საწყისი სამუშაო სივრცე JavaScript-ის მაგალითებს, Swift/iOS-ისა და Android-ის ნიმუშ პროექტებსა და C# კონსოლის ნიმუშებს შეიცავს.

- [სანიმუშო აპლიკაციების მიმოხილვა](/ka/guide/tutorials/sample-apps.md)
- [Kaigi-ს ავტორიზაცია JavaScript აპლიკაციაში](/ka/guide/tutorials/kaigi.md)
- [დეტერმინიზმი და შემთხვევითობა Kotodama-ში](/ka/guide/tutorials/randomness.md)

## სანდო პირველწყარო {#source-of-truth}

აქ მოცემული SDK-ის ყველა გვერდი მიმდინარე საწყის სამუშაო სივრცეს ეფუძნება:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (Android-ის ძირითადად Kotlin-ზე დაფუძნებული ინტერფეისის ანალოგი Java-სთვის)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

ეჭვის შემთხვევაში ამ დირექტორიების README-სა და პაკეტის მეტამონაცემებს მიანიჭეთ უპირატესობა: ისინი აღწერს საწყისი კოდის იმ რევიზიას, რომელსაც ააწყობთ.
