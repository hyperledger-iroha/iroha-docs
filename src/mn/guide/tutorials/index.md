---
translation_locale: mn
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# SDK хичээлүүд {#sdk-tutorials}

Эдгээр хуудас Iroha 3-ын үндсэн нэгдсэн төсөлд (workspace) багтсан клиентийн эхлэх цэгүүдийг багцын каноник нэр, суулгах зам, хамгийн энгийн эхлэлийн жишээний хамт товч танилцуулна.

## Зөвлөмж болгох дараалал {#recommended-order}

1. [Iroha 3 суулгах](/mn/get-started/install-iroha.md)
2. [Iroha 3-ыг эхлүүлэх](/mn/get-started/launch-iroha.md)
3. SDK сонгоно уу:
   - [Rust](/mn/guide/tutorials/rust.md)
   - [Python](/mn/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/mn/guide/tutorials/javascript.md)
   - [Kotlin, Android ба Java](/mn/guide/tutorials/kotlin-java.md)
   - [Swift ба iOS](/mn/guide/tutorials/swift.md)
   - [C# ба .NET](/mn/guide/tutorials/csharp.md)
4. Бүрэн клиент аппликейшний лавлагаа хэрэгтэй бол [жишээ аппликейшнүүд](/mn/guide/tutorials/sample-apps.md)-ийг үзнэ үү.
5. Нотолгоотой холбосон хурлын амьдралын мөчлөгийн үйлдлийг бүртгэлийн баталгаажсан төлөвтэй нэгтгэхдээ [Kaigi-ийн эрх олголт](/mn/guide/tutorials/kaigi.md)-ыг ашиглана уу.
6. Гэрээ бичихийн тулд [Kotodama хэлтэй танилцах аялал](/mn/guide/tutorials/kotodama.md)-аас эхэлж, дараа нь блокчэйн дээрх бүртгэлд бэхэлсэн хамааралтай, дахин ашиглах боломжтой Kotodama эх кодын сангуудад [Musubi багцууд](/mn/guide/tutorials/musubi.md)-ыг ашиглана.

## SDK сонгох {#choose-an-sdk}

SDK бүрийг холбогдох зангилаатайгаа ижил эх кодын хувилбараас бүтээнэ үү.

| SDK | Багц | Шаардлага | Гарын үсгийн түлхүүрийн алгоритм |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | `iroha` билдэд идэвхжүүлсэн бүх алгоритм |
| Python | `iroha-python` | Python 3.10 ба түүнээс хойш | Урьдчилан тооцоолсон гүйлгээнд Ed25519; бусад алгоритм криптограф туслах функцээр |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | Анхдагчаар ML-DSA-65; Ed25519 болон бусад |
| Kotlin ба Java | `core-jvm`, `client-android` | Java 8 API түвшин эсвэл Android API 24 | ML-DSA-65, Ed25519 болон бусад |
| Swift | `IrohaSwift` | iOS 15 эсвэл macOS 12, Swift tools 5.9 | Анхдагчаар ML-DSA-65; Ed25519 болон бусад |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Зөвхөн Ed25519 |

Rust крейтээс бусад SDK бүр данс, кодчилол, гарын үсгийн ажлынхаа зарим эсвэл бүх хэсэгт Iroha-ийн эх кодоос бүтээсэн нэйтив сан ашигладаг. Хуудас бүр юунд хэрэгтэйг жагсаасан.

## Нийтлэг жишээ {#the-shared-example}

SDK-ийн хуудас бүр ижил жижиг программыг ашигладаг:

1. Torii-ийн нэг төгсгөлийн цэгт холбогдоно.
2. Зангилааны статус болон дансны үлдэгдлийг уншина.
3. Хөрөнгийн нэг нэгжийг шилжүүлнэ.
4. Гүйлгээ `Applied` болтол хүлээнэ.
5. Шинэ хүлээн авагчийн үлдэгдэл `1 XOR` болохыг шалгана уу.

Гүйлгээ аль сүлжээнд зориулагдсанаа заадаг тул клиентэд төгсгөлийн цэгээс гадна гурван утга хэрэгтэй: сүлжээний ID, хувийн түлхүүр, тэр түлхүүрийн удирддаг данс. Сүлжээний ID нь сүлжээний генезис блокийн хэш юм. Энэ нь клиентийн тохиргоон дахь `chain` UUID биш.

### Шилжүүлгийг гүйцэтгэх {#run-the-transfer}

Эхлээд SDK-гаа бүтээнэ үү. JavaScript-ийн хувьд төрөлх бүрэлдэхүүнийг бүтээх үед эх кодын өөрчлөгдөөгүй төлөвийг бүртгэхийн тулд сангийн цэвэр хуулбарыг ашиглана уу. CLI ашиглах бол SDK бүтээх алхмыг алгасна уу.

[Үүсгэсэн сүлжээгээ](/mn/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network) ажиллуулна уу. Архивыг Iroha сангийн үндсэн хавтсанд хадгална уу.

[Төслүүдийг эх кодтой нь татах](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Python 3.11 эсвэл түүнээс шинэ хувилбараар нэг табын командуудыг ажиллуулна уу. Ажиллуулах бүрд шинэ хүлээн авагчид `1 XOR` илгээнэ.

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

Сүүлийн хоёр мөрийг шалгана уу. Үлдэгдлийг тусад нь шалгахын тулд `<RECIPIENT>`-ийг хэвлэсэн хаягаар солино уу.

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

### Дотоод сүлжээ бэлтгэх {#prepare-a-local-network}

Дараах тохиргоо зөвхөн кодын хэсгүүдийг тусад нь ажиллуулахад хэрэгтэй.

[Дотоод сүлжээ үүсгэж эхлүүлээд](/mn/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network), хүлээн авагчийн түлхүүр үүсгэж, жишээнүүдийн унших утгуудыг экспортолно уу. Үүсгэсэн клиент Ed25519 түлхүүр болон санхүүжүүлсэн XOR үлдэгдэлтэй:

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

`802620` нь тохиргоон дахь Ed25519 хувийн түлхүүрийг, `ed0120` нь Ed25519 нийтийн түлхүүрийг тэмдэглэнэ. Угтвар бүрийн дараах арван зургаатын 64 орон нь SDK-ийн хүлээн авдаг түүхий түлхүүр юм. Хөрөнгө нь XOR бөгөөд энэ сүлжээнд сүлжээний хураамжийг мөн түүгээр төлдөг. Дансны анхдагч бодлогын үед шилжүүлэг хүлээн авагчийн дансыг үүсгэнэ.

::: warning
Орчны хувьсагчид зөвхөн түр зуурын түлхүүр ашиглана уу. Бодит ашиглалтын аппликейшн түлхүүрээ түлхүүрийн сан эсвэл нууц утгын менежерээс ачаалдаг.
:::

### “Дууссан” гэдэг нь юу гэсэн үг вэ {#what-done-means}

Хүлээн авсан HTTP хүсэлт нь дууссан гүйлгээ биш. Зангилааны глобал төлөв гүйлгээг блок дотор `Applied` гэж харуулсны дараа л бүх SDK амжилтыг мэдээлнэ. `Rejected` ба `Expired` нь эцсийн бүтэлгүйтэл юм.

Илгээсний дараа холболт тасарвал үр дүн тодорхойгүй. Гүйлгээний хэшийг хадгалж, статусыг нь асууна уу. Хоёр дахь гүйлгээ бүтээж бүү илгээ: хоёулаа хэрэгжиж болзошгүй.

## Жишээнүүд {#samples}

Эх нэгдсэн төсөлд (workspace) JavaScript жорууд, Swift/iOS ба Android жишээ төслүүд, C# консолын жишээнүүд бий.

- [Жишээ аппликейшнүүдийн тойм](/mn/guide/tutorials/sample-apps.md)
- [JavaScript аппликейшн дахь Kaigi-ийн эрх олголт](/mn/guide/tutorials/kaigi.md)
- [Kotodama дахь детерминизм ба санамсаргүй байдал](/mn/guide/tutorials/randomness.md)

## Албан ёсны эх сурвалж {#source-of-truth}

Эндхийн SDK-ийн бүх хуудас одоогийн эх нэгдсэн төслөөс гаралтай:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (юуны өмнө Kotlin-д зориулсан Android интерфейсийн Java хувилбар)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

Эргэлзвэл тэдгээр хавтас дахь README болон багцын метадатаг илүүд үзнэ үү; тэдгээр нь таны бүтээж буй эх кодын хувилбарыг тайлбарладаг.
