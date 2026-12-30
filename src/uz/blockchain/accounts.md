---
translation_locale: uz
translation_source: /blockchain/accounts.md
translation_source_hash: 05ab9cf2fa63de6ce76c3dbfbcb818b80873f8bb83845a47f0a5d7d9ebf2ec88
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Hisoblar {#accounts}

Hisob — tranzaksiyalarni imzolashi va reyestr holatiga egalik qilishi mumkin bo‘lgan vakolatli subyekt. `AccountId` kanonik bo‘lib, unda domen yo‘q: u hisob kontrolleridan hosil qilinadi va [I105](/uz/reference/i105.md) ko‘rinishida kanonik kodlanadi. Odam o‘qiy oladigan domen va ma’lumotlar makoni konteksti alohida hisob taxallusi bog‘lanishlariga tegishli.

## Tuzilishi {#structure}

Ro‘yxatdan o‘tgan `Account` quyidagilarni o‘z ichiga oladi:

- `id`: kanonik `AccountId`
- `metadata`: ixtiyoriy mazmundagi hisob metama’lumotlari
- `label`: majburiy bo‘lmagan barqaror taxallus
- `uaid`: SORA Nexus jarayonlarida ishlatiladigan ixtiyoriy universal hisob IDsi
- `opaque_ids`: hisobning UAID identifikatoriga bog‘langan, mazmuni yashirin identifikatorlar

Hisob yaratish uchun ishlatiladigan tranzaksiya foydali yuki `NewAccount` deb ataladi. U ro‘yxatdan o‘tgan hisob ishlatadigan identifikator, metama’lumotlar, yorliq, UAID va yashirin identifikator maydonlarini hamda ixtiyoriy `controller` maydonini o‘z ichiga oladi.

`uaid` kanonik `AccountId`ni to‘ldiradi, uning o‘rnini bosmaydi. SORA Nexus xizmatlariga ma’lumotlar makonlari bo‘ylab foydalanuvchi yoki tashkilotning barqaror identifikatori, maxfiylikni saqlovchi ro‘yxatga olish yoki xizmat imkoniyatlarini izlash zarur bo‘lsa, undan foydalaning. Bajarish muhiti UAID va hisob o‘rtasida birga-bir indeksni saqlaydi, oshkor etilmaydigan identifikatorlar UAID orqali biriktirilishini talab qiladi hamda takroriy yoki to‘qnashuvchi identifikatorlarni rad etadi. SORA Nexus xizmat qatlami jarayoni uchun [FHE va UAID](/uz/blockchain/sora-nexus-services.md#fhe-and-uaid)ga qarang.

## Hisob kontrollerlari {#account-controllers}

Kontroller hisob amallarni qanday tasdiqlashini belgilaydi. Uning ikki turi bor:

| Kontroller | Qanday imzolaydi |
| --- | --- |
| Bitta kalit | Hisob nomidan bitta kalitlar jufti imzolaydi. Standart mijoz konfiguratsiyasi Ed25519 dan foydalanadi. |
| Ko‘p imzo | Bir nechta kalit imzolaydi. Har bir kalitning vazni bor va tranzaksiya uchun vaznlari yig‘indisi chegara qiymatiga yetadigan imzolar kerak. |

Hisob identifikatori kontrollerga kommitmentdir: kalit yoki siyosatni belgilaydigan, lekin uni oshkor qilmaydigan qat’iy uzunlikdagi qiymat. Tarmoq bitta kalitli hisobning kalitini hisob birinchi marta imzolaganda yozib qo‘yadi. Ko‘p imzoli hisob o‘z siyosatini ro‘yxatdan o‘tayotganda ko‘rsatishi shart. [Ko‘p imzoli hisoblar](/uz/cookbook/multisig.md) sahifasiga qarang.

Mijoz konfiguratsiyasi imzolaydigan vakolatli hisobni tugun konfiguratsiyasidan alohida saqlaydi:

```toml
[account]
profile = "taira"
public_key = "ed0120..."
private_key_file = "/absolute/path/to/private.key"
```

Kalit formatlari uchun [mijoz konfiguratsiyasi](/uz/guide/configure/client-configuration.md) va [kalitlarni yaratish](/uz/guide/security/generating-cryptographic-keys.md) sahifalariga qarang.

Hisob o‘zining boshqarilish usulini ham o‘zgartirishi mumkin:

- `AddSignatory`, `RemoveSignatory` va `SetAccountQuorum` ko‘p imzo siyosatini o‘zgartiradi. Ularni hisobning o‘zi imzolaydi.
- `SetAccountRecoveryPolicy` taxallusi bor hisob uchun vasiylarni belgilaydi. Egasi kalitni yo‘qotsa, yetarli sondagi vasiylar yangisini tasdiqlashi mumkin. O‘zgarish kutish davridan keyin kuchga kiradi va bu davrda hisob uni bekor qilishi mumkin.
- `SetAccountSigningKeyV1` API so‘rovlarini imzolaydigan, lekin hech qachon tranzaksiyalarni imzolamaydigan ikkinchi kalitni qo‘shadi. Avval tarmoq bu imkoniyatni faollashtirishi kerak.

[Ko‘rsatmalar ma’lumotnomasiga](/uz/reference/instructions.md#accounts-and-aliases) qarang.

## Taira tarmog‘ida sinab ko‘rish {#try-it-on-taira}

Ommaviy Taira sinov tarmog‘idagi bir nechta kanonik hisob identifikatorini chiqaring:

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

Hisob aktivlarini ko‘rish uchun birinchi chaqiruvdan hisob identifikatorini nusxalang va yo‘lga qo‘yishdan oldin uni URL uchun kodlang. Quyidagi Python parchasi buni ro‘yxatdagi birinchi hisob uchun bajaradi:

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

Bular ochiq o‘qish amallaridir. Hisob yaratish yoki yangilash imzolangan tranzaksiya bo‘lib, [Taira va Minamoto orqali SORA Nexus uchun ilova yaratish](/uz/get-started/sora-nexus-dataspaces.md) bo‘limida bayon qilingan, faucet orqali mablag‘ bilan ta’minlangan Taira sozlamasini talab qiladi.

## Ro‘yxatdan o‘tkazish va ruxsatlar {#registration-and-permissions}

Hisoblar umumiy [`Register` va `Unregister`](/uz/blockchain/instructions.md#un-register) ko‘rsatmalari bilan ro‘yxatdan o‘tkaziladi va ro‘yxatdan chiqariladi. Standart holatda ro‘yxatdan o‘tgan istalgan hisob boshqa hisobni ro‘yxatdan o‘tkazishi mumkin.

Hisobni faqat uning o‘zi yoki shu hisob uchun `CanUnregisterAccount` ruxsatiga ega hisob ro‘yxatdan chiqarishi mumkin. Hisob o‘zini o‘chirish komissiyasini to‘lay olmaydi, chunki o‘chirish komissiya to‘lanadigan balansni ham olib tashlaydi. Komissiya homiysidan foydalaning yoki `CanUnregisterAccount` ruxsatini boshqa hisobga bering va ko‘rsatmani o‘sha hisob yuborsin.

Iroha hisobni u birinchi marta aktiv yoki NFT olganda ham yaratishi mumkin. Buni `iroha:default_account_admission_policy` zanjir parametri boshqaradi:

| Sozlama | Ma’nosi | Standart qiymat |
| --- | --- | --- |
| `mode` | `ImplicitReceive` hisoblarni birinchi qabulda yaratadi. `ExplicitOnly` ro‘yxatdan o‘tkazishni talab qiladi. | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | Bitta tranzaksiya shu tarzda yaratishi mumkin bo‘lgan hisoblarning eng ko‘p soni | 16 |
| `max_implicit_creations_per_block` | Bitta blok shu tarzda yaratishi mumkin bo‘lgan hisoblarning eng ko‘p soni | Cheklanmagan |
| `implicit_creation_fee` | Shu tarzda yaratilgan har bir hisob uchun komissiya | Yo‘q |
| `min_initial_amounts` | Har bir aktiv ta’rifi uchun birinchi qabulning eng kichik miqdori | Yo‘q |
| `default_role_on_create` | Yangi hisob oladigan rol | Yo‘q |

Ro‘yxatdan o‘tgach, hisob quyidagilarni bajarishi mumkin:

- tranzaksiyalarni imzolash
- aktivlar va NFT tokenlarini saqlash
- domenlar, aktiv ta’riflari, triggerlar va shartnomalarga egalik qilish
- rollar va ruxsat tokenlarini olish
- metama’lumotlarni saqlash
- tegishli imkoniyatlar yoqilganda taxallus, kalitni almashtirish, tiklash va SORA Nexus identifikatsiyasi jarayonlarida qatnashish

## Identifikatsiya muammolarini bartaraf etish {#troubleshooting-identity-issues}

Tranzaksiya kutilmaganda rad etilsa, quyidagilarni tekshiring:

- mijozning ochiq kaliti imzolashda ishlatilgan maxfiy kalitga mos keladi
- hisob mavjud: u ro‘yxatdan o‘tkazilgan yoki aktiv olgan
- vakolatli hisobda ko‘rsatma talab qiladigan ruxsatlar bor
- qat’iy hisob maydonlari kanonik I105 hisob identifikatoridan foydalanadi, o‘qiladigan nomlar esa faol hisob taxallusi bog‘lanishi orqali aniqlanadi

Shuningdek qarang:

- [Ruxsatlar](/uz/blockchain/permissions.md)
- [Metama’lumotlar](/uz/blockchain/metadata.md)
- [Mijoz konfiguratsiyasi](/uz/guide/configure/client-configuration.md)
- [SORA Nexus ma’lumotlar makonlari](/uz/get-started/sora-nexus-dataspaces.md)
