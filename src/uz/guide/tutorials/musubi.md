---
translation_locale: uz
translation_source: /guide/tutorials/musubi.md
translation_source_hash: f707ebae6f79dcffd092d676f830ccd07cb4793a4ccfb2f2e2be2d923213f4f4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Musubi Kotodama paketlari {#musubi-kotodama-packages}

Musubi — Iroha aqlli shartnomalari tili bo‘lgan Kotodama uchun paket menejeri va shartnomalar bilan ishlash vositasi. U shartnomani kompyuteringizda yaratadi, kompilyatsiya qiladi va sinaydi, tarmoqqa joylashtiradi hamda chaqiradi.

Musubi umumiy kutubxonalarni ham boshqaradi. U zanjirdagi aniq bog‘liqliklar grafini hal qiladi, SoraFS manba arxivlarining haqiqiyligini tekshiradi, kanonik CAR arxivlarini yig‘adi va o‘zgarmas relizlarni Iroha orqali e’lon qiladi.

Musubi vositasidan quyidagilar kerak bo‘lganda foydalaning:

- Kotodama shartnomasini yaratish, sinash, joylashtirish va chaqirish
- qayta foydalaniladigan Kotodama funksiyalari kutubxonalarini e’lon qilish
- bilvosita bog‘liqliklarning aniq grafini `Musubi.lock` faylida qat’iy belgilash
- bog‘liqlik manba kodini yakunlangan SoraFS arxivi kommitmentlaridan qayta tiklash
- bitta paketni yoki ko‘p paketli ish maydonini yig‘ish va sinash
- zanjirdagi registr orqali paketlarni ko‘zdan kechirish, e’lon qilish, chaqirib olish, yuritish yoki ularga taxallus berish

## Musubi vositasini o‘rnatish {#install-musubi}

Buyruqni Iroha repozitoriysi ildizidan yig‘ing:

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## Shartnomani yaratish va sinash {#create-and-test-a-contract}

`musubi new` darhol ishlaydigan paket yaratadi: hisoblagich shartnomasi, to‘rtta sinov, README va `.gitignore`.

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` xatolarni topadi, `test` sinovlarni kompyuteringizdagi Iroha virtual mashinasida bajaradi, `build` esa baytkodni `target/kotodama/local/counter/dev/counter.to` fayliga yozadi. Bu buyruqlarning hech biriga tarmoq yoki hamyon kerak emas.

Bitta sinovni bajarish uchun `musubi test --filter owner_raises_the_count --exact` dan foydalaning. Mavjud katalogda paket yaratish uchun `musubi init` dan foydalaning.

## Shartnomani joylashtirish va chaqirish {#deploy-and-call-a-contract}

Bu qadamlarda `../localnet` katalogidagi [mahalliy tarmoq](/uz/guide/tutorials/index.md#prepare-a-local-network) ishlatiladi. Avval Musubi vositasiga hamyon bering va shartnoma nomi uchun domen oling:

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi hamyonlarni loyihangizdan tashqaridagi yopiq katalogda saqlaydi. Ommaviy sinov tarmog‘i uchun o‘rniga `musubi wallet create` va `musubi wallet fund` dan foydalaning: ular Taira tarmog‘ida hisob yaratadi va uni kran orqali to‘ldiradi.

Paketni tarmoqqa bog‘lang va shartnomaga zanjirdagi nom bering. Keyin uni joylashtiring:

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` buyrug‘i `Musubi.networks.toml` faylini yozadi. Unda tarmoq identifikatori va hamyon konfiguratsiyasining yo‘li saqlanadi, kalit esa hech qachon saqlanmaydi.

`deploy` shartnomani `production` profili bilan qayta yig‘adi, komissiyalarni ko‘rsatadi, tranzaksiyalarni yuboradi va ular `Applied` holatiga o‘tguncha kutadi. Hisoblagichda uning dastlabki holatini belgilaydigan `hajimari` ilgak funksiyasi e’lon qilingan. Shu funksiya bajarilmaguncha shartnoma boshqa har qanday chaqiruvni rad etadi. `--activate` uni joylashtirishdan keyin bajaradi.

`--max-fee` — ilgak funksiya uchun to‘lashga rozi bo‘lgan eng katta summa; u `--max-fee-asset` ko‘rsatgan aktivda o‘lchanadi. Yuqoridagi identifikator yaratilgan mahalliy tarmoqdagi XOR aktiviga tegishli. Shartnoma chaqiruvi avval butun gaz cheklovi uchun komissiyani band qiladi (u yerda taxminan 75 XOR), keyin esa faqat ishlatilgan gaz uchun to‘laydi; bu shartnomada u 1 XOR-dan kam.

Hisoblagichni faqat uning `Increment` ruxsatiga ega hisoblar o‘zgartira oladi. Quyidagi faylni `deploy` chiqargan shartnoma manzili bilan `increment.json` nomida saqlang:

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

`payload` qiymatini bo‘shliqlarsiz bitta satrda yozing. CLI uni faqat [kanonik JSON](/uz/blockchain/metadata.md#json-input-for-the-cli) ko‘rinishida qabul qiladi.

Hisobingizga ruxsat bering, shartnomani chaqiring va natijani o‘qing:

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

`int` argumentlarini `"1"` kabi o‘nlik sonli satrlar ko‘rinishida yozing. `call` imzolashdan oldin chaqiruvni simulyatsiya qiladi va simulyatsiya muvaffaqiyatsiz bo‘lsa to‘xtaydi. `view` holatni o‘qiydi va bepul.

### Uzilib qolgan joylashtirishni tiklash {#recover-an-interrupted-deployment}

`deploy` va `call` imzolangan tranzaksiyalarni yuborishdan oldin `target/` ichidagi jurnalga saqlaydi. Buyruq to‘xtab qolsa, shu jurnal yo‘li bilan davom ettiring:

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

Shunda Musubi o‘sha tranzaksiyalarning o‘zini kuzatadi, yangilarini imzolamaydi. `--prepare` jurnalni yubormasdan yaratadi, `--cancel <JOURNAL>` esa hech qachon yuborilmagan rejani bekor qiladi.

## Paket nomlari {#package-names}

Kanonik paket selektorlari quyidagi ko‘rinishda bo‘ladi:

```text
namespace/package
```

Aniq reliz identifikatorlariga versiya qo‘shiladi:

```text
namespace/package@version
```

Nomlar fazosi oldiga `@` belgisi qo‘yilmaydi. Nomlar fazosi `universal` kabi ma’lumotlar makoni ildizi yoki `dex.universal` kabi domen bilan aniqlashtirilgan ma’lumotlar makoni bo‘ladi. Paketga egalik talab qilinishidan oldin reyestr bu strukturaviy nomlar fazosini bitta barqaror asosiy ma’lumotlar makoniga bog‘laydi.

## Manifest va lock fayli {#manifest-and-lockfile}

Paket birinchi relizning yopiq `Musubi.toml` sxemasidan foydalanadi. Manifestda `manifest-version = 1`, Kotodama nashri `"1"` va IVM ABI versiyasi `1` e’lon qilinishi shart; boshqa manifest yoki ABI rejimi yo‘q.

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

Bu misol — kutubxona. Paketda shartnomalar va sinovlar ham e’lon qilinishi mumkin:

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

`[lints]` jadvali kompilyatorning har bir lint tekshiruvi uchun darajani belgilaydi, masalan, `unused-local = "deny"`. Tekshiruvlar ro‘yxatini `koto explain --list` chiqaradi. Bir nechta paketni birga yig‘ish uchun ularni bitta katalogga joylang; shu katalogdagi `Musubi.toml` faylida `members` ko‘rsatilgan `[workspace]` jadvali bo‘lishi kerak.

Bog‘liqliklarda aniq versiyalar, “caret” yoki “tilde” talablari, `1.*` kabi umumlashtiruvchi belgilar va `>=1.0.0,<2.0.0` kabi vergul bilan ajratilgan solishtirish shartlari to‘plamlaridan foydalanish mumkin. Bog‘liqliklar jadvalidagi kalit — faqat ota paket ichida amal qiladigan import taxallusi; `package` esa har doim registrning kanonik selektoridir.

`Musubi.lock` grafni genezisdan hosil qilingan aniq `NetworkId` identifikatoriga va registrning yakunlangan holat nusxasiga bog‘laydi. U tanlangan ish maydoni ildizlarini va o‘zgarmas reliz tugunlarini, jumladan reliz, manba kodi, interfeys, arxiv, ABI va aniq bog‘liqlik qirralarining kommitmentlarini qayd etadi. Hal qilingan graf talab qilsa, parallel versiyalarga ruxsat beriladi.

## Taira SoraFS yuklab olishni sozlash {#configure-taira-sorafs-fetching}

Bu bo‘lim faqat paketingiz paketlar registridagi kutubxonaga bog‘liq bo‘lganda kerak.

Bu ish jarayoni uchun ommaviy sinov tarmog‘i — Taira. Repozitoriydagi zanjir va genezisdan hosil qilingan, qat’iy belgilangan joriy tarmoq identifikatori ko‘rsatilgan Taira mijoz konfiguratsiyasidan boshlang, keyin quyidagi provayderga xos autentifikatsiyalangan yuklab olish bog‘lanishlarini qo‘shing. Taira qayta boshlanganda `NetworkId` o‘zgarishi mumkin; uni barqaror zanjir UUID qiymatidan taxmin qilmang, balki imzolangan joylashtirish profilidan yangilang. Hisobni imzolash kalitlari va provayder operatori kalitlari faqat egasi ocha oladigan bajarish vaqti fayllarida qolishi shart.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"

[musubi.fetch]
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Bu `network_id` qiymatidan foydalanishdan oldin uni tugun bildirgan qiymat va operator e’loni bilan solishtiring:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Taira tarmog‘ida ruxsat berilgan provayderlarni ommaviy sinov tarmog‘i ildiz manzilidan toping:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

Provayderlar katalogi provayder identifikatorlari va e’lon qilingan so‘nggi nuqtalarni beradi. Mos operator avtorizatsiyasini tanlangan provayderdan oling. Bajarish muhiti bu kalit bilan cheklangan oqim tokenlarini so‘raydi; tokenlar CLI argumenti ham, lock faylining mazmuni ham emas.

`url` sifatida Taira validatorining pin URL manzilidan foydalanmang. Repozitoriydagi validator sozlamalarida o‘rnatilgan SoraFS ombori o‘chirilgan. Ularning `https://taira-validator-{1,2,3,4}.sora.org` so‘nggi nuqtalari pin ro‘yxatga olishni qabul qiladi, arxivni o‘qish esa tanlangan ruxsatli provayderning HTTPS manbasidan foydalanadi.

## Mahalliy ish jarayoni {#local-workflow}

Kutubxona paketini yarating, bog‘liqlik qo‘shing va har bir qadamni yuqoridagi bo‘limdagi mijoz konfiguratsiyasi bilan bajaring:

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` registrning yakunlangan grafini hal qiladi, ruxsat berilganda `Musubi.lock` faylini yangilaydi va o‘zgarmas mahalliy keshni autentifikatsiyalangan SoraFS joylaridan to‘ldiradi. `check`, `build`, `test` va `package` o‘z ishidan oldin graf va keshning xuddi shu tekshiruvlarini bajaradi.

Lock fayliga har qanday o‘zgartirishni rad etish uchun `--locked` dan foydalaning. `--offline` dan faqat registr indeksi ham, barcha kerakli arxivlar ham allaqachon keshda bo‘lganda foydalaning. `--frozen` bu ikki cheklovni birlashtiradi. Oflayn rejimda keshda fayl topilmasa, amal xato bilan tugaydi; Musubi hal qilinmagan lock faylini hech qachon yozmaydi.

Bog‘liqlik manba kodi `math::add()` kabi to‘liq nomli chaqiruvlarni deterministik ichki Kotodama nomlariga qayta yozish orqali ulanadi. Eksport qilinmagan funksiyaga bog‘liqlik chaqiruvi rad etiladi. Import qilingan kutubxonalar funksiyalarni taqdim etadi; mahalliy `[[contract]]` va `[[test]]` maqsadlari paketning aniq ko‘rsatilgan maqsadlari bo‘lib qoladi.

## Keshni tekshirish va ta’mirlash {#cache-verification-and-repair}

Ommaviy kesh buyruqlari registrda kommitmenti qayd etilgan o‘zgarmas arxivlar bilan ishlaydi:

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` ishonchli yozuvlardan kelib chiqqan buzilgan fayllarni karantinga oladi va yakunlangan provayder dalillari ruxsat berganda aynan o‘sha arxivlarni qayta yuklab oladi. Bo‘sh bo‘lmagan amaldagi keshni tozalash xavfsizlik uchun ataylab rad etiladi; tasniflangan nomzodlarni ko‘rish uchun `--dry-run` dan foydalaning.

## Paketlash va nashr qilish {#packaging-and-publishing}

Arxiv yozishdan oldin unga kiradigan toza fayllar to‘plamini ko‘zdan kechiring, keyin kanonik paketni yig‘ing:

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` `target/package/<namespace>-<name>-<version>.car` faylini yozadi. CAR kanonik paket manifesti, semantik reliz manifesti, aniq tekshirish lock yozuvi, manba kodi daraxti, interfeys dayjesti va SoraFS arxivi kommitmentini o‘zaro bog‘laydi. Birinchi reliz CLI vositasida alohida `pack`, `--car-out`, `--sorafs-manifest-out` yoki `--source-plan-out` buyruqlari yo‘q.

E’lon qilish — imzolanadigan va davom ettirsa bo‘ladigan tarmoq jarayoni. Tanlangan `client.toml` faylida hisob va Taira tarmog‘i konfiguratsiyasidan tashqari majburiy `[musubi.publication]` bog‘lanishlari ham bo‘lishi shart:

| Kalit | Qiymati |
| --- | --- |
| `seed_ingress_url` | Arxivni qabul qiladigan xizmatning HTTPS manzili |
| `storage_coordinator_url` | Arxivni mahkamlab saqlaydigan va replikatsiya qiladigan xizmatning HTTPS manzili |
| `ingress_broker` | Ruxsat berilgan qabul xizmatining hisob identifikatori |
| `seed_provider` | Birinchi SoraFS saqlash provayderining identifikatori |
| `expected_policy_revision` | Siz kutayotgan paketlar registri siyosatining tahriri |
| `provider_gateways` | Har bir provayder uchun: `provider_id`, `url` va `attestation_url` |
| `request_timeout_ms` | So‘rovning ixtiyoriy taym-auti |
| `namespace_delegation_file` | Nomlar fazosi egasi e’lon qilishingizga ruxsat berganining ixtiyoriy isboti |

Bu qiymatlarni paketlar registri operatoridan oling. Paketning nomlar fazosi blokcheyn reyestrida ro‘yxatdan o‘tgan bo‘lishi kerak, `musubi publish` esa `local` shartli nomlar fazosini rad etadi. Ish maydonining aynan bitta a’zosini paketlang:

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

Amal jurnali va boshlang‘ich qabul xizmatiga yuborish chegarasi doimiy saqlangandan keyin buyruq darhol qaytishi uchun `--detach` dan foydalaning. Doimiy saqlangan amalni `publish --resume <operation-id> --config client.toml` bilan davom ettiring. Torroq `--recover <operation-id>` yo‘li faqat qabul bosqichidan oldingi, hali o‘zgarmagan jurnal uchun yetishmayotgan o‘zgarmas yordamchi fayllarni qayta tuzadi. E’lon qilishda `--dry-run` ham, umumiy ommaviy yuklash zaxira varianti ham yo‘q; mahalliy dastlabki tekshiruv uchun `package --list` va `package` ni ishlating.

## Registr so‘rovlari va hayot sikli {#registry-queries-and-lifecycle}

Yakunlangan registrni xuddi shu Taira mijoz konfiguratsiyasi bilan qidiring va ko‘zdan kechiring:

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

Relizni chaqirib olish (yank) o‘zgarmas relizni yangi bog‘liqliklarni hal qilishdan chiqaradi, mavjud aniq lock yozuvlari esa takrorlanadigan bo‘lib qoladi. Avval joriy chaqirib olish tahririni o‘qing, keyin solishtirib o‘rnatadigan o‘zgartirishni yuboring. Tahrir raqami `/v1/musubi/queries/exact-release` so‘rovi natijasidagi `revisions.yank` maydonida bo‘ladi:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Bu holatni ortga qaytarish uchun `unyank` buyrug‘ini xuddi shu paket, versiya va yangi o‘qilgan tahrir raqami bilan ishlating. Paket egaligi va yurituvchi rollari e’lon qilish, chaqirib olish, metama’lumotlar va arxiv joylashuvi ruxsatlarini nazorat qiladi. Global taxalluslarning o‘z pullik ro‘yxatdan o‘tkazilishi, qayta yo‘naltirish tarixi va solishtirib o‘rnatiladigan tahrirlari bor; ular paket egaligiga olib boradigan qisqa yo‘l emas.

`musubi owner` paketga mas’ul odamlarni boshqaradi. `invite` rol taklif qiladi, `accept` uni qabul qiladi, `list`, `set-role` va `remove` esa a’zolarni boshqaradi. Ega hamma narsani nazorat qiladi. Yurituvchi to‘rtta ruxsatdan istalganini oladi: `--publish`, `--yank`, `--metadata` va `--archive-locations`.

## Mijoz kodini yaratish {#generate-client-code}

`musubi bindgen` kompilyatsiya qilingan shartnomani o‘qiydi va ilova uchun tiplangan so‘rov tuzuvchilari hamda natija dekoderlarini yozadi:

```bash
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out counter.ts
```

`--language` parametri `typescript`, `swift` va `kotlin` qiymatlarini qabul qiladi. Yaratilgan kod tranzaksiyalarni imzolamaydi va komissiyalarni tanlamaydi; uni mos [SDK](/uz/guide/tutorials/index.md) bilan birga ishlating.

## Muharrirlar va skriptlar {#editors-and-scripts}

`musubi lsp` — muharrirlar uchun til serveri. U ish maydonidagi shartnomalar va kutubxonalar uchun diagnostika hamda navigatsiyani ta’minlaydi.

Skriptlar uchun `--format json` standart chiqishga bitta JSON hujjatini yozadi. `check`, `build` va `test` kodni skanerlash vositalari uchun `--format sarif` ni ham qabul qiladi. Chiqish kodi xato turini bildiradi:

| Holat | Ma’nosi |
| --- | --- |
| 0 | Muvaffaqiyat |
| 2 | Foydalanish, manifest yoki ish maydoni noto‘g‘ri |
| 3 | Lock fayli bilan bog‘liq muammo |
| 4 | Bog‘liqlik muammosi yoki oflayn rejimda yetishmayotgan fayl |
| 5 | Paketlar registri yoki tarmoq nosozligi |
| 6 | Ruxsat yo‘q |
| 7 | Yaroqsiz paket, arxiv yoki kesh |
| 8 | Kompilyator xatosi |
| 9 | E’lon qilish muvaffaqiyatsiz tugadi |
| 10 | Fayl xatosi |
| 11 | Sinov muvaffaqiyatsiz tugadi |
| 70 | Ichki xato |

## Iroha interfeyslari {#iroha-surfaces}

Musubi birinchi relizning V1 ko‘rsatmalari va so‘rovlaridan foydalanadi:

| Interfeys | Vazifasi |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1` | Nomlar fazosini uning barqaror asosiy ma’lumotlar makoniga bog‘lash. |
| `RegisterMusubiArchiveV1` | Manba kodi arxivining o‘zgarmas, autentifikatsiyalangan kommitmentini ro‘yxatdan o‘tkazish. |
| `RegisterMusubiProviderBundleAttestationV1` | Saqlash provayderida arxiv borligi isbotini qayd etish. |
| `AddMusubiArchiveLocationV1` | Isbotlangan SoraFS arxivi joylashuvini qo‘shish yoki yangilash. |
| `RetireMusubiArchiveLocationV1` | Arxiv joylashuvini foydalanishdan chiqarish. |
| `PublishMusubiReleaseV1` | Paketga egalikni talab qilish yoki uni yangilash hamda bitta o‘zgarmas relizni e’lon qilish. |
| `SetMusubiReleaseYankV1` | Aniq relizning chaqirib olinganlik holatini solishtirib o‘rnatish. |
| `SetMusubiPackageMetadataV1` | Paketning o‘zgaruvchan metama’lumotlarini o‘zgartirish. |
| `InviteMusubiPackageMaintainerV1` | Paket roliga aniq taklif yuborish jarayonini boshlash. |
| `RecoverMusubiPackageV1` | Paket ustidan nazoratni boshqaruv orqali tiklash. |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | Boshqaruv tomonidan belgilangan global taxallusni ro‘yxatdan o‘tkazish yoki qayta yo‘naltirish. |
| `SetMusubiArtifactTakedownV1` | Artefaktni boshqaruv orqali bloklash yoki tiklash. |
| `AssertMusubiReleaseDigestV1` | O‘zgarmas relizning aniq dayjesti mos kelishini tekshirish. |
| `FindMusubiExactPackageV1` | Bitta aniq paketni va uning tahrirlarini o‘qish. |
| `FindMusubiExactReleaseV1` | Bitta aniq relizning holat nusxasini o‘qish. |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | Yakunlangan reliz nomzodlarini aniqlash yoki ro‘yxatini olish. |
| `FindMusubiMaintainersV1` | Paket a’zolari ro‘yxatini olish. |
| `FindMusubiArchiveLocationsV1` | Provayderlar ta’minlaydigan yakunlangan arxiv joylashuvlarini o‘qish. |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | Taxallusning joriy maqsadini yoki uning o‘zgarmas tarixini o‘qish. |
| `FindMusubiOrderedPrefixV1` | Paketlar ro‘yxatini nomining boshlanishi bo‘yicha olish. |

Torii ilova marshrutlari guruhini `/v1/musubi/*` ostida taqdim etadi. MCP vositalari joriy `iroha.musubi.queries.*` va `iroha.musubi.instructions.*` nomlaridan foydalanadi. API haqida kengroq ma’lumot uchun [Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md) va [so‘rovlar ma’lumotnomasi](/uz/reference/queries.md) sahifalariga qarang.
