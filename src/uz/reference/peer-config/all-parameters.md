---
translation_locale: uz
translation_source: /reference/peer-config/all-parameters.md
translation_source_hash: fb201380cb5aad8ff02301397409bb8124b8a790ce448095d0d03060f447e570
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Tugunning barcha sozlamalari {#all-node-settings}

Bu sahifada `iroha3d` tuguni qabul qiladigan barcha sozlamalar keltirilgan. Ro‘yxat ushbu sayt tavsiflaydigan Iroha reviziyasining konfiguratsiya manba kodidan yaratilgan, shuning uchun unda kamdan-kam tugunga kerak bo‘ladigan sozlamalar ham bor.

Ko‘pchilik tugunlarda faqat manzillar va kalitlar belgilanadi. Birinchi tugun faylingizni yozayotgan bo‘lsangiz, yaxshisi, quyidagi sahifalardan boshlang:

- [Iroha konfiguratsiyasi](./index.md) sahifasida fayllarni yozish va birlashtirish tushuntiriladi.
- [Konfiguratsiya parametrlari](./params.md) sahifasida keng tarqalgan sozlamalar misollar bilan tushuntiriladi.

## Yozuvni qanday o‘qish kerak {#read-an-entry}

| Qism | Ma’nosi |
| ----------- | --------------------------------------------------------------------------------- |
| Sozlama | `torii.address` — `[torii]` jadvalidagi `address` kaliti |
| `[]` | Undan oldingi nom jadvallar ro‘yxatidir. Har bir yozuv uchun bittadan `[[name]]` jadvalini yozing |
| Turi | Qiymat turi. Mumkin bo‘lgan qiymatlar to‘plami qat’iy bo‘lsa, ustunda ularning hammasi sanab o‘tiladi |
| Muhit o‘zgaruvchisi | Qiymatni belgilaydigan o‘zgaruvchi. Siz `--config` bilan ishga tushirgan tugun uni e’tiborsiz qoldiradi |

**Standart qiymat** ustunida qiymat yoki quyidagi so‘zlardan biri bo‘ladi:

| So‘z | Ma’nosi |
| ---------- | --------------------------------------------------------------------------------------------- |
| `required` | Uni belgilashingiz shart. Ixtiyoriy jadval ichida bu faqat faylingizda o‘sha jadval bo‘lganda amal qiladi |
| `none` | Sozlama ixtiyoriy va siz uni belgilamaguningizcha qiymati bo‘lmaydi |
| `as below` | Jadvalning standart qiymatlari uning o‘z sozlamalaridan olinadi, ular ro‘yxatda jadvaldan keyin keladi |
| `derived` | Standart qiymatni tugun hisoblaydi, masalan, boshqa sozlamadan yoki protokol konstantasidan |

Tavsiflar ingliz tilida, chunki ular manba kodidan olingan.

## Sozlamani topish {#find-a-setting}

<ConfigReferenceTable />

Xuddi shu ma’lumotlar skriptlar uchun fayl ko‘rinishida ham mavjud: [`config-parameters.json`](https://docs.iroha.tech/config-parameters.json).

## Bu ro‘yxatga kirmaydigan sozlamalar {#settings-outside-this-list}

Uch guruh qiymatlar tugun sozlamalariga o‘xshaydi, lekin ularning o‘rni boshqa:

- Blok vaqti va tranzaksiya cheklovlari kabi **barcha validatorlar uchun umumiy qoidalar** zanjirdagi parametrlardir. Ular dastlab [genezis blokida](/uz/reference/genesis.md) belgilanadi va [`SetParameter`](/uz/blockchain/instructions.md#setparameter) orqali o‘zgartiriladi.
- **Mijoz sozlamalari** boshqa faylda. [Mijoz konfiguratsiyasi](/uz/guide/configure/client-configuration.md) sahifasiga qarang.
- Tekshiruvlar va tiklash bayroqlari kabi **faqat bitta ishga tushirishga tegishli parametrlar** buyruq satri parametrlaridir. [`iroha3d` CLI](/uz/reference/iroha3d-cli.md) sahifasiga qarang.

## Noma’lum, nomi o‘zgartirilgan va olib tashlangan sozlamalar {#unknown-renamed-and-removed-settings}

Iroha o‘zi bilmaydigan sozlamani e’tiborsiz qoldirmaydi. Bunday sozlamasi bor tugun ishga tushmaydi va xatoda sozlama nomi ko‘rsatiladi:

```text
unknown parameter: `torii.adress`
```

Reliz sozlama nomini o‘zgartirganda yoki sozlamani olib tashlaganda ham xuddi shu qoida amal qiladi. Eski nom o‘sha relizning o‘zidayoq ishlamay qoladi:

- Ikkala nom ham ishlaydigan davr yo‘q.
- Eski nom uchun taxallus yo‘q va o‘zgarishdan oldin ogohlantirish berilmaydi.
- Tugun hech qachon konfiguratsiyangizning biror qismini tashlab ketgan holda ishga tushmaydi.

Shuning uchun o‘zgarishni faylni tekshirganingizda, tugun boshqacha ishlay boshlashidan oldin ko‘rasiz.

### Yangilashdan oldin fayllarni tekshirish {#check-your-files-before-an-upgrade}

1. Yangi `iroha3d` ni joriysining yoniga o‘rnating. Ishlab turgan tugunning bajariladigan faylini hozircha almashtirmang.
2. Har bir tugun konfiguratsiyasini yangi bajariladigan fayl bilan tekshiring:

   ```bash
   ./iroha3d-new --config config.toml --check-config
   ```

3. Har bir xato uchun sozlamani yuqoridagi ro‘yxatdan qidiring. So‘ngra nomini to‘g‘rilang yoki sozlamani olib tashlang.
4. `Ready` yozuvi chiqmaguncha tekshiruvni takrorlang.
5. Yangi bajariladigan fayl tugun bloklarini aynan qayta hosil qilishini tasdiqlash uchun to‘xtatilgan tugunda [`--check-replay`](/uz/reference/iroha3d-cli.md#arg-check-replay) ni ishga tushiring.

Konfiguratsiyani versiyalarni boshqarish tizimida saqlang. Shunda tugun ishga tushmasa, qaysi sozlama o‘zgarganini ko‘ra olasiz.
