---
translation_locale: uz
translation_source: /blockchain/permissions.md
translation_source_hash: 6a504fbc456ea4448be0ce746ac7ab9993e54819d42f9d1fb8855856882b41ab
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Ruxsatlar {#permissions}

Blokcheyndagi turli amallar uchun, masalan, aktivlarni zarb qilish yoki yo‘q qilish uchun, hisoblarga ruxsat tokenlari kerak.

Foydalanuvchilarga beriladigan ruxsatlar jihatidan ommaviy va yopiq blokcheyn farq qiladi. Ommaviy blokcheynda ko‘pchilik hisoblar bir xil ruxsatlar to‘plamiga ega. Yopiq blokcheynda esa ko‘pchilik hisoblar, tegishli ruxsat aniq berilmagan bo‘lsa, o‘ziga berilgan vakolatdan tashqarida hech narsa qila olmaydi deb hisoblanadi.

Biror amalga ruxsati bo‘lish hisobda tegishli `Permission` borligini bildiradi. Ruxsatlar bevosita yoki ruxsatlar to‘plamini birlashtiradigan [`Role`](#permission-groups-roles) orqali berilishi mumkin. Ruxsatlar `Grant` ko‘rsatmasi bilan beriladi. Ruxsatlar va rollarning muddati tugamaydi; ularni `Revoke` ko‘rsatmasi bilan bekor qiling.

## Ruxsat tokenlari {#permission-tokens}

Ruxsat tokenlari faol ijrochi belgilaydigan tiplangan obyektlardir. `CanManagePeers` kabi ba’zi tokenlar global bo‘ladi, boshqalari esa muayyan reyestr obyekti doirasida, masalan, hisob, aktiv, aktiv ta’rifi, domen, NFT, rol yoki trigger doirasida amal qiladi.

Tokenda `name` va `payload` bor. Foydali yuk parametrlarni tashiydi. Quyida turli ruxsat tokenlari uchun ishlatiladigan foydali yuklarga misollar keltirilgan:

- Muayyan hisobning metama’lumotlarini o‘zgartirishga ruxsat beradigan tokenda `account` maydoni bo‘ladi:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- Muayyan aktiv ta’rifiga tegishli aktivlarni o‘tkazishga ruxsat beradigan tokenda `asset_definition` maydoni bo‘ladi:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- `CanManagePeers` kabi global tokenda maydonlar yo‘q, shuning uchun uning foydali yuki `null` bo‘ladi:

  ```json
  null
  ```

Har bir token faqat o‘zida aniq ko‘rsatilgan obyektga taalluqli. Bitta aktiv ta’rifi uchun token boshqa ta’rifni qamrab olmaydi.

### Oldindan sozlangan ruxsat tokenlari {#pre-configured-permission-tokens}

Oldindan sozlangan ruxsat tokenlari ro‘yxatini [Ma’lumotnoma](/uz/reference/permissions) bobida topish mumkin.

### Ruxsatni kim berishi mumkin {#who-can-grant-a-permission}

Ruxsatni ikki holatda berishingiz mumkin:

- Tokenda ko‘rsatilgan obyekt egasisiz. Masalan, aktiv ta’rifi egasi boshqa hisobga shu aktivni zarb qilishga, hisob egasi esa boshqa hisobga o‘z metama’lumotlarini o‘zgartirishga ruxsat berishi mumkin.
- O‘sha token sizda allaqachon bor. Ko‘pchilik tokenlarni shu tarzda boshqalarga berish mumkin.

Ba’zi tokenlar qat’iyroq. Masalan, hisob-kitobga rozilikni faqat balans egasi berishi mumkin. `CanManagePeers`, `CanManageRoles` va `CanUpgradeExecutor` kabi eng kuchli tokenlarni faqat genezis blokida berish mumkin. Bu istisnolar ro‘yxati [ma’lumotnomada](/uz/reference/permissions.md#who-can-grant-a-token) keltirilgan.

Aktiv ta’rifi egasi ish haqi hisoblash bo‘limiga faqat bitta oluvchi uchun aktiv chiqarishga ruxsat berishi mumkin. Boshqa oluvchi uchun yuborilgan so‘rov rad etilishini sinab ko‘ring. Rollar orqali kengroq vakolatlar berilgan-berilmaganini tekshiring. Hatto mulkdorning o‘zi ham rozilik olishi shart bo‘lsa, ijrochi siyosati aktiv chiqarishning barcha usullarini qamrab olishi kerak.

```rust
use iroha_data_model::isi::Grant;
use iroha_executor_data_model::permission::asset::CanMintAssetToAccount;

let grant = Grant::account_permission(
    CanMintAssetToAccount {
        asset_definition: points_id,
        account: beneficiary_id,
    },
    payroll_id,
);
```

## Ruxsat guruhlari (rollar) {#permission-groups-roles}

Ruxsatlar to‘plami **rol** deb ataladi. Ruxsat tokenlari kabi, rollarni ham `Grant` ko‘rsatmasi bilan berish va `Revoke` ko‘rsatmasi bilan bekor qilish mumkin.

Hisobga rol berishdan oldin avval shu rolni ro‘yxatdan o‘tkazish kerak.

Bir nechta hisob bir xil ruxsatlar to‘plamini olishi kerak bo‘lganda rollar foydali. Rolni bir marta ro‘yxatdan o‘tkazing, unga ruxsatlarni bering, so‘ngra ayrim hisoblarga shu rolni bering yoki ularda bekor qiling.

Rollarga quyidagi qoidalar qo‘llanadi:

| Amal | Imzolovchiga nima kerak |
| --- | --- |
| Rolni ro‘yxatdan o‘tkazish | `CanManageRoles` va roldagi har bir ruxsatni berish huquqi |
| Rolni ro‘yxatdan chiqarish | `CanManageRoles` |
| Rolni berish yoki bekor qilish | Rolning o‘zi va undagi har bir ruxsatni berish huquqi |
| Rolga ruxsat qo‘shish yoki undan olib tashlash | Rolning o‘zi va shu ruxsatni berish huquqi |

### Yangi rolni ro‘yxatdan o‘tkazish {#register-a-new-role}

Keling, yangi rolni ro‘yxatdan o‘tkazamiz. Bu rol berilganda boshqa hisobga Mouse hisobidagi [metama’lumotlarga](/uz/blockchain/metadata.md) kirish imkonini beradi. Mouse `CanManageRoles` ruxsatiga ega va ko‘rsatmani imzolaydi. `Role::new` ning ikkinchi argumenti — rolni birinchi bo‘lib oladigan hisob:

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
client.submit(
    Register::role(role),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### Rol berish {#grant-a-role}

Rol ro‘yxatdan o‘tgach, Mouse uni Alice hisobiga berishi mumkin:

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

Ikkala namunada ham `client` — Mouse hisobi bilan sozlangan Rust SDK `Client` obyekti. Uni yaratish usuli [Rust qo‘llanmasida](/uz/guide/tutorials/rust.md) ko‘rsatilgan.

## Ruxsat tekshiruvchilari {#permission-validators}

Ruxsatlar himoyalangan amalni faqat kerakli ruxsat tokeniga ega hisoblar bajara olishi uchun mavjud. Standart ijrochi ko‘rsatma yoki so‘rovni bajarishdan oldin ruxsatlarni tekshiradi.

Standart tokenlar reyestr sohalari bo‘yicha guruhlangan:

- tugunlarni boshqarish
- domenlar va hisoblar
- aktivlar, NFT va eskroular
- triggerlar
- rollar va ruxsatlar
- ijrochi/bajarish muhiti, isbotlar, ko‘priklar va SORA Nexus modullari

Tokenlarning manba kodiga asoslangan aniq ro‘yxati [Ruxsat tokenlari ma’lumotnomasida](/uz/reference/permissions.md) keltirilgan.

### Bajarish muhiti tekshiruvchilari {#runtime-validators}

Ruxsat tekshiruvlarini faol ijrochi amalga oshiradi. Standart ijrochi ruxsatlarning o‘rnatilgan tekshiruvchilari va token ta’riflarini taqdim etadi, tarmoq esa o‘zi ishlatadigan ijrochini yangilab siyosatni o‘zgartirishi mumkin.

Ijrochi amalga yo ruxsat beradi, yo sababini ko‘rsatib uni rad etadi. Tranzaksiyadagi bitta ko‘rsatma rad etilsa, butun tranzaksiya rad etiladi va uning hech bir o‘zgarishi qo‘llanmaydi.

Standart ijrochi faqat o‘zi biladigan ko‘rsatmalarni qabul qiladi. Qaysi ko‘rsatmalarga boshqa ijrochi kerakligi [ko‘rsatmalar ma’lumotnomasida](/uz/reference/instructions.md#availability) ko‘rsatilgan.

[Ijrochi va ruxsat siyosati](/uz/blockchain/executor.md) sahifasida qachon ruxsat berish yetarli ekani, qachon yangi ijrochi kerakligi va o‘zgarishni qanday ko‘rib chiqish tushuntiriladi.

## Qo‘llab-quvvatlanadigan so‘rovlar {#supported-queries}

Ruxsat tokenlari va rollarni so‘rovlar orqali olish mumkin.

Rollar uchun so‘rovlar:

- [`FindRoles`](/uz/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/uz/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/uz/reference/queries.md#accounts-and-permissions)

Ruxsat tokenlari uchun so‘rovlar:

- [`FindPermissionsByAccountId`](/uz/reference/queries.md#accounts-and-permissions)
