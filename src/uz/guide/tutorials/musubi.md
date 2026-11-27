---
translation_locale: uz
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama Paketlar {#musubi-kotodama-packages}

Musubi — Kotodama manba paketlari uchun birinchi relizdagi paket menejeri. U zanjirdagi aniq bog‘liqliklar grafini aniqlaydi, SoraFS manba arxivlarini autentifikatsiya qiladi, tanlangan ish maydonini kompilyatsiya qiladi va sinovdan o‘tkazadi, kanonik CAR arxivlarini yaratadi hamda Iroha orqali o‘zgarmas relizlarni nashr etadi. U shuningdek shartnoma maqsadlarini joylashtiradi, ularni faollashtiradi va ularning kirish nuqtalarini chaqiradi. Tilning o‘zi haqida [Kotodama tili bilan tanishuv](/uz/guide/tutorials/kotodama.md) sahifasiga qarang.

Agar kerak bo'lsa, Musubi dan foydalaning:

- Kotodama shartnoma loyihasini yaratish, sinash, joylashtirish va chaqirish
- kompilyatsiya qilingan shartnoma uchun tiplashtirilgan TypeScript, Swift yoki Kotlin mijozlarini yaratish
- qayta ishlatiladigan Kotodama kutubxonalarini nashr etish
- to'g'ri o'tish grafikini `Musubi.lock` ga yoping
- yakuniylashtirilgan SoraFS arxiv majburiyatlaridan bog'liqlik manbaini rekonstruksiya qilish
- bitta paket yoki ko'p paketli ish maydonini qurish va sinovdan o'tkazish
- zaryaddagi reyestr orqali paketlarni tekshirish, nashr etish, olib tashlash, saqlash yoki boshqa nomlarga ega bo'lish

## Toʻplam nomlari {#package-names}

Canonical paketlarni tanlashda quyidagilar ishlatiladi:

```text
namespace/package
```

Toʻgʻri chiqarilish identifikatorlari versiyani qoʻshadi:

```text
namespace/package@version
```

Nomlar makonidan oldin `@` belgisi qo‘yilmaydi. Nomlar makoni yoki `universal` kabi ma’lumotlar makoni ildizi, yoki `dex.universal` kabi domen bilan aniqlangan nomlar makoni bo‘ladi. Paketga egalik da’vo qilinishidan oldin reyestr ushbu tuzilmaviy nomlar makonini bitta barqaror asosiy ma’lumotlar makoniga bog‘laydi.

## Manifest va qulflash fayli {#manifest-and-lockfile}

Bir paketda yopilgan birinchi nashrdan foydalaniladi . `Musubi.toml` sxema. Manifestoda deklaratsiya qilinishi kerak `manifest-version = 1`, Kotodama nashr `"1"`, va IVM ABI versiyasi `1`; o'zgaruvchan ma'lumotlar mavjud emas; yoki ABI yo'nalish.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

Tavakkalchiliklar to'g'ri versiyalardan, parvarishlash yoki tilde talablaridan foydalanishlari mumkin. `1.*`, va komma bilan ajratiladigan taqqoslash to'plamlari: `>=1.0.0,<2.0.0`. Tavakkalchilik jadvali kalitlari - mahalliy import nomli alias; `package` har doim kanonik reyestr tanlovi hisoblanadi.

`Musubi.lock` grafikni to'g'ri genesisdan kelib chiqqan `NetworkId` va yakuniy reyestr snapshotlariga bog'laydi. U tanlangan ish maydonining ildizlari va o'zgaruvchan bo'lmagan chiqarish nodlarini yozib oladi. maxfiylik, manba, interfeys, arxiv, ABI va to'g'ri bog'liqlik chegarasi majburiyatlari o'z ichiga oladi.

## Shartnoma loyihasini yaratish {#create-a-contract-project}

Shartnoma misollari bir xil Iroha versiyasidan yig‘ilgan `musubi`, `koto` va `iroha` bajariladigan fayllarini chaqiradi. `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` quyidagi paket misollaridagi kabi xuddi shu Musubi CLI ni istalgan katalogdan ishga tushiradi.

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

Sukut bo‘yicha shartnoma shabloni quyidagilarni yaratadi:

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

`Counter` seiyaku butun sonli hisoblagich, `hajimari` faollashtirish ilgagi, e’lon qilingan `Increment` ruxsati bilan himoyalangan `increment` kirish nuqtasi va ochiq `current` ko‘rish funksiyasiga ega. To‘rtta test faollashtirish, muvaffaqiyatli yangilanishlar, nominal shartnoma xatosi va ruxsatsiz chaqiruvchining rad etilishini qamrab oladi. Ularning fiksturasi nusxa ruxsatini va hayot davri ruxsatini aniq beradi, shuning uchun mahalliy testlarga hamyon, reyestr yoki ishlayotgan tarmoq kerak emas.

Mavjud katalog uchun `musubi init .` dan foydalaning; u mavjud manba fayllarini saqlab qoladi. `--name` katalogdan aniqlangan paket nomini almashtiradi. Yaratilgan manifest quyidagicha:

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Har bir shartnoma maqsadi bitta `.ko` manba faylini ko‘rsatadi va bitta artefakt hosil qiladi. Test maqsadi test faylini yoki test fayllari katalogini ko‘rsatadi. Karkasning test moduli o‘z shartnomasini `koto_test { target: "../contracts/counter.ko" }` bilan tanlaydi, uning chaqiruvlari esa `arguments: { step: 2 }` kabi tiplashtirilgan argument yozuvlarini uzatadi.

Mahalliy yig‘ishlar `dev` profilidan foydalanadi va artefaktni, uning manifestini hamda ochiq interfeysini `target/kotodama/local/counter/dev/` ostiga yozadi. `--profile NAME` boshqa chiqish katalogini tanlaydi; joylashtirish va chaqiruvlar `production` bilan yig‘iladi. `local` vaqtinchalik nomlar makoni mahalliy ish uchun: `[package] namespace` siz nashr etishga vakolatli bo‘lgan reyestr nomlar makonini ko‘rsatmaguncha `musubi publish` uni rad etadi.

## Tekshirish, sinash va ko‘zdan kechirish {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

Ish maydonida `--workspace` barcha a’zolarni, `-p namespace/package` esa bitta paketni tanlaydi. `--manifest-path PATH` yuqori kataloglardan qidirish o‘rniga aniq manifestni ko‘rsatadi. `--format json` bitta versiyalangan hujjat yozadi; `--format sarif` `check`, `build` va `test` ga qo‘llanadi va xuddi shu Kotodama diagnostikasini o‘z ichiga oladi.

Kotodama lint tekshiruvlari sukut bo‘yicha ogohlantirish beradi. `[lints]` jadvali har bir lint nomi uchun darajani belgilaydi:

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

O‘z jadvali bo‘lmagan paket o‘z ish maydoni ildizining jadvalidan foydalanadi. `musubi check`, `build` va `test` bitta ishga tushirish uchun `--deny-warnings` ni qabul qiladi. `koto explain --list` diagnostika kodlari va lintlarni sanab o‘tadi, `koto explain K5013` esa bittasini tushuntiradi; shuningdek [Kotodama diagnostikasi](/uz/reference/kotodama-diagnostics.md) ga qarang.

Til serverining protokoli bilan ishlaydigan muharrir uchun boshlang:

```bash
musubi lsp --manifest-path Musubi.toml
```

Server yig‘ishlar bilan bir xil paket va qulf ma’lumotlaridan foydalanadi. U shartnoma va kutubxona maqsadlari, saqlanmagan manba va manifest buferlari, diagnostika, navigatsiya va test linzalarini taqdim etadi. Agar umumiy manba bir nechta shartnomaga tegishli bo‘lsa, uning semantik maqsadini `--contract NAME` bilan tanlang. Qayta yuklashlar bog‘liqliklarni hech qachon o‘zgartirmaydi: muharrirni qayta yuklashdan oldin bog‘liqlik o‘zgarishlarini saqlang va `musubi check` ni ishga tushiring.

Mahalliy `check`, `build` va `test` sukut bo‘yicha `753` hisob manzili zanjir diskriminantidan foydalanadi. Ish maydonining tarmoq bog‘lamasi, `--network taira` kabi ichki profil, `--config` bilan berilgan mijoz sozlamasi yoki aniq `--chain-discriminant` boshqa qiymatni tanlashi mumkin. `--zk` tanlangan shartnomalar va testlar uchun Kotodama ZK imkoniyatlarini yoqadi; muharrir serveri ham xuddi shu parametrni qabul qiladi.

## Tiplashtirilgan mijozlarni yaratish {#generate-typed-clients}

`musubi build` dan keyin to‘liq artefaktdan mijoz yarating:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

Har bir faylni mos Iroha SDK bilan ishlating. Yaratish jarayoni artefaktni tekshiradi va uning autentifikatsiya qilingan argument va qaytariladigan qiymat sxemalarini o‘qiydi; alohida manifest qabul qilinmaydi. Turli paketlardagi nominal turlar bir-biridan farqli bo‘lib qoladi. Har bir yaratilgan quruvchi aniq kod xeshi, kirish nuqtasi va sxemalarni o‘z ichiga oladi hamda tekshirilgan natija dekoderiga ega alohida ko‘rish, chaqiruv, faollashtirish (`hajimari`) yoki yangilash (`kaizen`) so‘rovi turini qaytaradi.

Quruvchilar imzolamaydi, komissiyani tanlamaydi va joylashtirish manzilini belgilamaydi. Mos SDK amalini tanlang va maqsadning faol kod xeshi yaratilgan mijozga mos kelishini tekshiring. Kotodama `int`, o‘nli va miqdor qiymatlari SDKs ning aniqlik yo‘qotmaydigan sonli turlaridan foydalanadi; ularni suzuvchi nuqtali sonlarga aylantirmang. TypeScript JSON transporti `DataSpaceId` ni faqat JavaScript ning xavfsiz butun son oralig‘ida qabul qiladi, Swift va Kotlin esa to‘liq ishorasiz 64 bitli oraliqni saqlaydi.

Ochiq kirish nuqtalari `crypto::private_input` ga yeta oladigan shartnomaga xom maxfiy guvohlarni taqdim etadigan isbotlovchi yoki mahalliy test xosti kerak. Yig‘ishlar ta’sirlangan kirish nuqtalari bilan birga `W_PROVER_PRIVATE_INPUT` ni xabar qiladi va Musubi artefaktni joylashtirishni rad etadi, chunki ishlab chiqarishdagi konsensus xostlari bunday guvohlarni taqdim eta olmaydi. Faqat `--zk` ning o‘zi buni keltirib chiqarmaydi. Isbotlarni konsensus xostidan tashqarida yarating va ochiq isbotlarni tekshiradigan shartnomani joylashtiring. Deterministik muddatlar, ochiq davr urug‘lari va to‘liq majburiyat misoli uchun [Determinizm va tasodifiylik](/uz/guide/tutorials/randomness.md) ga qarang.

## Manba kutubxonalaridan qayta foydalanish {#reuse-source-libraries}

Shartnoma loyihasi yonida aniq ochiq interfeysga ega kutubxona yarating:

```bash
cd ..
musubi new arithmetic --template library --export twice
```

Kutubxona manifesti quyidagilarni o‘z ichiga oladi:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

`arithmetic/src/lib.ko` dagi yaratilgan TODO funksiyasini almashtiring:

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

Kutubxona — bu `module`. U funksiyalar, konstantalar, strukturalar, enumlar va xato enumlarini eksport qila oladi; boshqa e’lonlar xususiy bo‘lib qoladi. Modul va paket identifikatorlari nominal tur identifikatorining bir qismi bo‘lib qoladi. Doimiy holat va hayot davri ilgaklari `seiyaku` shartnoma maqsadiga tegishli.

Shartnoma loyihasiga qayting va mahalliy bog‘liqlikni qo‘shing:

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

Yo‘l bo‘yicha bog‘liqliklar bitta ish maydoni ildizi ostida qolishi kerak. Ikkita mustaqil qo‘shni paket uchun `--create-workspace` ikkalasini a’zo sifatida sanab o‘tadigan ota `Musubi.toml` ni yozadi. U allaqachon tarmoq bog‘lamalari, joylashtirish yoki chaqiruv jurnallari yoxud nashr holatiga ega paketlarni rad etadi va ish maydoni endi o‘qimaydigan har qanday a’zo `Musubi.lock` faylini sanab o‘tadi, shunda uni o‘chirishingiz mumkin. Agar ish maydoni allaqachon mavjud bo‘lsa, ikkala paketni uning `members` ro‘yxatiga kiriting va `--create-workspace` ni qo‘llamang.

Bog‘liqlik taxallusi eksport qilingan nomlarni shartnomaga ochadi, shuning uchun uning manba kodi `arithmetic::twice(3)` ni chaqira oladi. Eksport qilinmagan nomga chaqiruv rad etiladi. Reyestr bog‘liqliklari [Mahalliy ish oqimi](#local-workflow) bo‘limidagi kabi kanonik paket selektori va versiya talabidan foydalanadi.

Kompilyatsiya qilingan interfeys importi — `import seiyaku "./interfaces/pool.to" as Pool;` — import qilayotgan paketdan to‘liq `.to` artefaktini o‘qiydi. Musubi aynan shu baytlarni paketning manbalar ro‘yxati va majburiyatiga kiritadi; alohida JSON manifest artefakt o‘rnini bosmaydi. [Til bilan tanishuv](/uz/guide/tutorials/kotodama.md#typed-contract-calls-and-events) sahifasi import qilingan interfeyslar orqali tiplashtirilgan chaqiruvlarni ko‘rsatadi.

## Tarmoqni bog‘lash va joylashtirish {#bind-a-network-and-deploy}

Mijoz sozlamasi loyihadan tashqarida joylashgan, mablag‘ bilan ta’minlangan hisobdan va u boshqarishi mumkin bo‘lgan taxallusdan foydalaning. Ijrochi [Aqlli shartnomani yig‘ish va joylashtirish](/uz/cookbook/smart-contracts.md#prerequisites) bo‘limida tasvirlanganidek, aynan shu taxallus yoki uning ota doirasi uchun `CanManageAccountAlias` ni talab qiladi. Tarmoqni va shartnoma maqsadining taxallusini bog‘lang:

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

`counter::your-domain.universal` ni o‘zingizga tegishli domendagi taxallus bilan almashtiring (`name::domain.dataspace`). Bog‘lama tarmoq identifikatori, manzil profili, komissiya to‘lovchisi, mijoz sozlamasiga havola va maqsad taxallusini qayd etadi hamda ish maydonining standart sozlamasiga aylanadi. Paket nomlar makonlari va joylashtirish taxalluslari bir-biridan mustaqil tanlanadi.

Joylashtirish qulflangan manbani qayta yig‘adi, tiklanishi mumkin bo‘lgan imzolangan tranzaksiya rejasini saqlaydi va saqlangan artefakt hamda taxallusni tekshirgandan keyin shartnoma manzili ko‘rsatilgan kvitansiyani chiqaradi. Karkas `hajimari` ni e’lon qilgani uchun yangi nusxa faollashtirilguncha boshqa har qanday chaqiruv va ko‘rish funksiyasini rad etadi, joylashtirish natijasi esa faollashtirish buyrug‘ini chiqaradi; unga quyida ko‘rsatilgan komissiya chegarasi bayroqlarini qo‘shasiz.

`increment` ni chaqirishdan oldin chaqiruvchiga nusxa doirasidagi `Increment` ruxsatini bering. Ushbu JSON ni `increment-permission.json` sifatida saqlang va manzilni joylashtirish kvitansiyasidagi manzil bilan almashtiring:

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

Ichki `payload` obyektini ko‘rsatilganidek ixcham saqlang; CLI kanonik JSON shaklida bo‘lmagan ruxsat yuklamasini rad etadi.

Uni nusxaning joriy egasi bo‘lgan hisob yoki aynan shu ruxsatga allaqachon ega bo‘lgan hisob berishi mumkin; Parlament egaligi ruxsat berish vakolatini bermaydi. O‘sha ruxsat beruvchining mijoz sozlamasidan va chaqiruvchining kanonik hisob ID sidan foydalaning:

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

So‘ng shartnomani faollashtiring va undan foydalaning:

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

JSON `int` argumentlari kanonik o‘nli satrlardir, shuning uchun `step` qiymati `"1"`. `--args-file PATH` xuddi shu nomlangan argumentlar obyektini fayldan o‘qiydi. Sozlangan chaqiruvchida u hali bo‘lmasa, faollashtirish chaqiruvi avval `hajimari` uchun aynan `CanInvokeContractEntrypoint` ruxsatini o‘ziga berishni tayyorlaydi; chaqiruv ish jarayoni hech qachon `Increment` ni bermaydi. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` bitta buyruq bilan joylashtiradi va faollashtiradi. Ushbu karkas uchun `Increment` ruxsati faollashtirishdan keyin berilishi mumkin.

Holatni o‘zgartiruvchi chaqiruvlar cheklangan umumiy komissiya avtorizatsiyasini talab qiladi. Yuqoridagi tarmoq bog‘lamasi komissiya to‘lovchisini qayd etadi, ammo komissiya maksimumlarini qayd etmaydi, shuning uchun komissiya chegarasi bayroqlarini bering: `FEE_ASSET` ni undiriladigan aktiv ta’rifi ID siga, `MAX_FEE` ni esa chaqiruv va har qanday hayot davri ruxsatini o‘ziga berishni qoplaydigan musbat umumiy chegaraga o‘rnating. `musubi call` imzolashdan oldin joriy holatda simulyatsiya qiladi va gaz limitini simulyatsiya qilingan gazdan zaxira bilan hisoblaydi; `--gas-limit` uni aniq belgilaydi. Avval o‘zining hayot davri ruxsatini beradigan chaqiruvni oldindan simulyatsiya qilib bo‘lmaydi va `--gas-limit` berilmasa, 1,500,000 gaz ishlatadi.

Chaqiruvchi ruxsatlari va shartnomaning o‘z ta’sir ruxsatlari alohida. Chaqiruvchiga e’lon qilingan ruxsatni berish shartnoma hisobiga reyestr amallarini bajarish imkonini bermaydi; bu ta’sirlar uchun shartnomaning o‘zida bo‘lgan ruxsatlar kerak.

`--prepare` joylashtirish yoki chaqiruv rejasini yubormasdan saqlab qo‘yadi va uning jurnalini chiqaradi. `musubi deploy --resume JOURNAL` yoki `musubi call --resume JOURNAL` aynan o‘sha imzolangan tranzaksiyalarni qayta yig‘masdan yoki qayta imzolamasdan tiklaydi.

## Taira SoraFS olib kelishni sozlash {#configure-taira-sorafs-fetching}

Taira bu ish oqimi uchun ommaviy test tarmog'idir. Taira Xizmatchi konfiguratsiyasi bilan cheklangan zanjir va joriy to'g'rilashtirilgan genesisdan kelib chiqadigan tarmoq identifikatsiyasi; so'ngra pastki provayderga mos tasdiqlangan xarid bog'liqlarini qo'shing. A Taira Oʻrnatish oʻzgartirish mumkin `NetworkId`; uni mustahkam zanjirdan xulosa qilishning o'rniga imzolangan joylashtirish profilidan yangilash UUID. Hisobvaraq imzolash materiallari va provayder operator kalitlari faqat egalik qiluvchilarning ish vaqti fayllarida qolishi kerak.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Taira ning qabul qilingan provayderlarini ommaviy testnetda toping:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

Provayder katalogi provayder kimligini va reklama qilingan oxirgi nuqtalarni taqdim etadi. Tanlangan provayderdan moslashtirish operatorining ruxsatnomasini oling. Ish vaqti ushbu kalitdan cheklangan oqim tokenlarini so'rash uchun foydalanadi; tokenlar CLI argumentlari ham, qulf fayli tarkibi ham emas.

Foydalanish uchun Taira tasdiqlovchi pin URL koʻrsatilgan `url`. Checking-in tasdiqlovchilar o'rnatilgan SoraFS saqlashni o'chirib qo'ydi. `https://taira-validator-{1,2,3,4}.sora.org` oxirgi nuqtalar pin ro'yxatdan o'tishni qabul qilishadi, arxiv o'qishlari esa tanlangan qabul qilingan provayderning HTTPS kelib chiqishi.

## Mahalliy ish oqimi {#local-workflow}

Yuqoridagi Iroha ish maydonining ildizidan paketlar direktoriyasini yaratish yoki kiritish va Musubi ni Cargo orqali ishlatish:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` yakuniy reyestr grafikini hal qiladi, ruxsat etilgan taqdirda `Musubi.lock`-ni yangilaydi va o'zgaruvchan bo'lmagan mahalliy saqlanishni tasdiqlangan SoraFS joylardan to'ldiradi. `check`, `build`, `test` va `package` o'z ishlaridan oldin bir xil graf va saqlanishni tekshirishni amalga oshiradi.

`--locked` dan foydalanib, hech qanday qulf fayli o'zgarishini rad eting. `--offline`-dan faqat registry indekslari va barcha zarur arxivlar allaqachon saqlangan bo'lganda foydalaning. `--frozen` bu ikki cheklovni birlashtiradi. Offline cache muvaffaqiyatsizlikka uchraydi; Musubi hech qachon hal qilinmagan qulf faylini yozmaydi.

Bog‘liqlik manbalari `math::add()` kabi malakali chaqiruvlarni deterministik ichki Kotodama nomlariga qayta yozish orqali bog‘lanadi. Bog‘liqlikdagi eksport qilinmagan nomga chaqiruv rad etiladi. Import qilingan kutubxonalar faqat o‘zlarining e’lon qilingan eksportlarini ochadi; mahalliy `[[contract]]` va `[[test]]` maqsadlari aniq paket maqsadlari bo‘lib qoladi.

## Keshni tekshirish va ta'mirlash {#cache-verification-and-repair}

Umumiy kecha buyruqlari o'zgaruvchan, reyestr bilan bog'liq arxivlarda ishlaydi:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` karantinlar ishonchli avlodlarni buzuq qiladi va so'nggi provayder dalillari ruxsat berganida aniq arxivni qayta tiklaydi. Hayotsiz bo'sh mutatsiya uchun kesish niyat bilan yopiladi; `--dry-run` dan foydalanib, tasniflangan nomzodlarni tekshiradi.

## Qopish va nashr etish {#packaging-and-publishing}

Arxivni yozishdan oldin toza ijobiy fayl to'plamini tekshirib ko'ring, so'ngra kanonik paketni yaratish:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` `target/package/<namespace>-<name>-<version>.car` deb yozadi. CAR kanonik paket manifestini, semantik chiqarilish manifestini, aniq tekshiruv qulfini, manba daraxtini, interfeysni bog'laydi digest va SoraFS arxiv majburiyati. Birinchi nashrda `pack`, `--car-out`, `--sorafs-manifest-out` yoki `--source-plan-out` bo'yicha alohida buyruqlar yo'q CLI.

Joriy nashr imzolangan, qayta tiklanishi mumkin bo'lgan tarmoq ish oqimidir. Tanlangan `client.toml` tarkibida kerakli `[musubi.publication]` bog'lanishlari, shuningdek, hisob va Taira tarmoq konfiguratsiyasi bo'lishi kerak.

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

Foydalanish `--detach` Operatsiya jurnali va urug'lar kirish chegarasi uzoq muddatli bo'lganidan keyin qaytish uchun. `publish --resume <operation-id> --config client.toml`. Eng chiroyli `--recover <operation-id>` yo'nalish faqat yo'qolgan o'zgaruvchan bo'lmagan yordamchi yozuvlar uchun mukammal kirishdan oldin jurnal rekonstruksiya qiladi. `--dry-run` yoki umumiy ommaviy yuklash to'siqlari; ishga tushirish `package --list` va `package` mahalliy parvozdan oldin.

## Ro'yxatdan o'tish va hayot davri {#registry-queries-and-lifecycle}

O'sha Taira mijoz konfiguratsiyasi bo'yicha yakuniy reyestrni qidirib toping va tekshirish:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

Yanking yangi rezolyutsiyalardan o'zgarmas chiqarishni istamaydi, ammo mavjud aniq qulflar qayta tiklanishi mumkin. Avval joriy yank tekshiruvini o'qing, so'ngra solishtirish va qo'yish mutatsiyasini taqdim eting:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Ushbu holatni o'zgartirish uchun `unyank` ni bir xil paket, versiya va yangi o'qilgan qayta ko'rib chiqish bilan ishlatish. Global aliaslar o'zlarining narxli ro'yxatga olish, qayta maqsad qilish tarixi va solishtirish-va qo'yish o'zgarishlariga ega; ular paketlarga egalik qilish uchun qisqartma yo'llar emas.

## Iroha Yuzlar {#iroha-surfaces}

Musubi birinchi nashrdagi V1 ko'rsatmalar va so'rovlarni ishlatadi:

|Yer yuzi | Maqsad                                                        |
| ---------------------------------------------------- | -------------------------------------------------------------- |
|`RegisterMusubiNamespaceBindingV1` |Nomlar maydonini uning barqaror uy ma'lumot maydonlariga bog'lash. |
|`RegisterMusubiArchiveV1` |Oʻzgarmas autentifikatsiya qilingan manba arxivini roʻyxatga olish. |
|`AddMusubiArchiveLocationV1` |SoraFS arxivning tasdiqlangan joyini qo'shish yoki yangilash. |
|`PublishMusubiReleaseV1` |To'plamni talab qilish yoki yangilash va bitta o'zgaruvchan chiqarishni e'lon qilish. |
|`SetMusubiReleaseYankV1` |To'g'ri bo'shash holatini taqqoslash va o'rnatish. |
|`InviteMusubiPackageMaintainerV1` |Xususan paket roli takliflari oqimini boshlash. |
|`RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` |Boshqaruvli global aliasni ro'yxatdan o'tkazish yoki qayta maqsad qilish. |
|`AssertMusubiReleaseDigestV1` |To'g'ri o'zgaruvchan bo'lmagan chiqarib tashlashni tasdiqlang. |
|`FindMusubiExactPackageV1` |To'g'ri paket va uni qayta ko'rib chiqish. |
|`FindMusubiExactReleaseV1` |To'g'ri bo'lgan bir snapshotni o'qing. |
|`FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |To'xtatish yoki yakuniy ravishda chiqarilgan nomzodlarni ro'yxatga olish. |
|`FindMusubiArchiveLocationsV1` |Amalga oshirilgan provayder tomonidan qo'llab-quvvatlanadigan arxiv joylarini o'qing. |
|`FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` |Hozirgi alias maqsadini yoki uning o'zgarmas tarixini o'qing. |

Torii `/v1/musubi/*` ostida dastur yo'nalishlari oilasini ochib beradi. MCP vositalarida joriy `iroha.musubi.queries.*` va `iroha.musubi.instructions.*` nomlari ishlatiladi. kengroq API xaritasi uchun [Torii oxirgi nuqtalarini ](/uz/reference/torii-endpoints.md) va [ so'rov ma'lumotini ](/uz/reference/queries.md) ko'ring.
