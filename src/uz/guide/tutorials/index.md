---
translation_locale: uz
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# SDK o‘quv qo‘llanmalari {#sdk-tutorials}

Bu sahifalarda asosiy ish maydonidan yetkaziladigan Iroha 3 mijoz kirish nuqtalari qisqacha bayon qilingan: kanonik paket nomlari, o‘rnatish yo‘llari va eng sodda boshlang‘ich misollar.

## Tavsiya etilgan tartib {#recommended-order}

1. [Iroha 3 ni o‘rnatish](/uz/get-started/install-iroha.md)
2. [Iroha 3 ni ishga tushirish](/uz/get-started/launch-iroha.md)
3. SDK tanlang:
   - [Rust](/uz/guide/tutorials/rust.md)
   - [Python](/uz/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/uz/guide/tutorials/javascript.md)
   - [Kotlin, Android va Java](/uz/guide/tutorials/kotlin-java.md)
   - [Swift va iOS](/uz/guide/tutorials/swift.md)
   - [C# va .NET](/uz/guide/tutorials/csharp.md)
4. To‘liq mijoz ilovasi namunasi kerak bo‘lsa, [namuna ilovalarni](/uz/guide/tutorials/sample-apps.md) ko‘rib chiqing.
5. Isbotga bog‘langan uchrashuv hayot sikli amallarini autentifikatsiyalangan reyestr holati bilan birlashtirish uchun [Kaigi avtorizatsiyasidan](/uz/guide/tutorials/kaigi.md) foydalaning.
6. Shartnomalar yozish uchun [Kotodama tili bilan tanishuv](/uz/guide/tutorials/kotodama.md) dan boshlang, so‘ng zanjirdagi reyestrga mahkamlangan bog‘liqliklarga ega qayta ishlatiladigan Kotodama manba kutubxonalari uchun [Musubi paketlari](/uz/guide/tutorials/musubi.md) dan foydalaning.

## SDK tanlash {#choose-an-sdk}

Har bir SDK to‘plamini ulanadigan tuguningiz bilan bir xil manba kodi reviziyasidan yig‘ing.

| SDK | Paket | Talablar | Imzolash uchun kalit algoritmlari |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | `iroha` yig‘masida yoqilganlarning hammasi |
| Python | `iroha-python` | Python 3.10 yoki undan yangi | Smetasi olingan tranzaksiyalar uchun Ed25519; boshqa algoritmlar kriptografik yordamchi funksiyalar orqali |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | Standart holatda ML-DSA-65, shuningdek, Ed25519 va boshqalar |
| Kotlin va Java | `core-jvm`, `client-android` | Java 8 API darajasi yoki Android API 24 | ML-DSA-65, Ed25519 va boshqalar |
| Swift | `IrohaSwift` | iOS 15 yoki macOS 12, Swift vositalari 5.9 | Standart holatda ML-DSA-65, shuningdek, Ed25519 va boshqalar |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Faqat Ed25519 |

Rust kreytidan tashqari har bir SDK hisoblar, kodlash va imzolash ishlarining bir qismi yoki hammasi uchun Iroha manba kodidan yig‘ilgan nativ kutubxonadan foydalanadi. Har bir sahifada unga nimalar muhtojligi sanab o‘tilgan.

## Umumiy misol {#the-shared-example}

Har bir SDK sahifasida bir xil kichik dasturdan foydalaniladi:

1. Bitta Torii so‘nggi nuqtasiga ulaning.
2. Tugun holatini va hisob balanslarini o‘qing.
3. Aktivning bir birligini o‘tkazing.
4. Tranzaksiya `Applied` holatiga o‘tguncha kuting.
5. Yangi oluvchining balansida `1 XOR` borligini tekshiring.

Tranzaksiyada u qaysi tarmoq uchun ekani ko‘rsatiladi, shuning uchun mijozga so‘nggi nuqtadan tashqari uchta qiymat kerak: tarmoq identifikatori, maxfiy kalit va shu kalit boshqaradigan hisob. Tarmoq identifikatori — tarmoq genezis blokining xeshi. U mijoz konfiguratsiyasidagi `chain` UUID qiymati emas.

### O‘tkazmani bajarish {#run-the-transfer}

Avval SDK ni yig‘ing. JavaScript uchun repozitoriyning toza nusxasidan foydalaning, shunda mahalliy komponentni yig‘ishda manba kodining o‘zgartirilmagan holati qayd etiladi. CLI ishlatsangiz, SDK bosqichini o‘tkazib yuboring.

[Yaratilgan tarmoqni](/uz/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network) ishga tushiring. Arxivni Iroha repozitoriysining ildiz papkasiga saqlang.

[Loyihalarni manba kodi bilan yuklab olish](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Python 3.11 yoki undan yangi versiya bilan bitta varaqdagi buyruqlarni bajaring. Har safar yangi oluvchiga `1 XOR` yuboriladi.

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

Oxirgi ikki qatorni tekshiring. Balansni alohida tekshirish uchun `<RECIPIENT>` o‘rniga chiqarilgan manzilni qo‘ying.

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

### Mahalliy tarmoqni tayyorlash {#prepare-a-local-network}

Quyidagi sozlash faqat alohida kod parchalarini ishga tushirish uchun kerak.

[Mahalliy tarmoqni yarating va ishga tushiring](/uz/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network), so‘ngra oluvchi kalitini yarating va misollar o‘qiydigan qiymatlarni eksport qiling. Yaratilgan mijozda Ed25519 kaliti va mablag‘ kiritilgan XOR balansi bor:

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

`802620` konfiguratsiyada Ed25519 maxfiy kalitini, `ed0120` esa Ed25519 ochiq kalitini bildiradi. Har bir prefiksdan keyingi 64 ta o‘n oltilik raqam SDK to‘plamlari qabul qiladigan xom kalitdir. Aktiv sifatida XOR ishlatiladi, bu tarmoqda tarmoq komissiyasi ham u bilan to‘lanadi. Standart hisob siyosatida o‘tkazma oluvchi hisobni yaratadi.

::: warning
Muhit o‘zgaruvchilarida faqat vaqtinchalik kalitlardan foydalaning. Ishlab chiqarish muhitidagi ilova o‘z kalitini kalitlar omboridan yoki sirlar boshqaruvchisidan yuklaydi.
:::

### “Bajarildi” nimani anglatadi {#what-done-means}

Qabul qilingan HTTP so‘rovi hali tugallangan tranzaksiya emas. Barcha SDK to‘plamlari muvaffaqiyatni faqat tugunning global holati tranzaksiyani blokda `Applied` deb ko‘rsatgandan keyin bildiradi. `Rejected` va `Expired` — yakuniy muvaffaqiyatsizlik holatlari.

Yuborganingizdan keyin ulanish uzilsa, natija noma’lum bo‘ladi. Tranzaksiya xeshini saqlang va uning holatini so‘rang. Ikkinchi tranzaksiyani tuzib yubormang: ikkalasi ham qo‘llanishi mumkin.

## Namunalar {#samples}

Asosiy manba kodining ish maydonida JavaScript amaliy misollari, Swift/iOS va Android namunaviy loyihalari hamda C# konsol namunalari bor.

- [Namuna ilovalar sharhi](/uz/guide/tutorials/sample-apps.md)
- [JavaScript ilovasida Kaigi avtorizatsiyasi](/uz/guide/tutorials/kaigi.md)
- [Kotodama da determinizm va tasodifiylik](/uz/guide/tutorials/randomness.md)

## Ishonchli manba {#source-of-truth}

Bu yerdagi barcha SDK sahifalari joriy asosiy ish maydoni asosida tayyorlangan:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (birinchi navbatda Kotlin uchun mo‘ljallangan Android interfeysining Java tilidagi aksi)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

Ikkilansangiz, shu kataloglardagi README va paket metama’lumotlariga tayaning: ular siz yig‘ayotgan manba kodi reviziyasini tavsiflaydi.
