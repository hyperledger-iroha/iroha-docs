---
translation_locale: uz
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Ruxsatlar va rollar {#permissions-and-roles}

## Natija {#outcome}

Ikkinchi hisobga faqat sizning hisobingiz metama’lumotlarini yangilashga ruxsat bering, boshqa hech narsaga emas. Siz bitta cheklangan ruxsatni bevosita berasiz, topshirilgan yozish huquqi ishlashini isbotlaysiz va ruxsatni bekor qilasiz. Keyin xuddi shu ruxsatni qayta ishlatiladigan rolga joylaysiz.

## Dastlabki talablar {#prerequisites}

- [Iroha-ni ishga tushirish](/uz/get-started/launch-iroha.md) sahifasida yaratilgan, `./localnet/client.toml` fayli bor mahalliy tarmoq hamda `iroha` va `kagami` bajariladigan fayllari.
- `jq`.
- Rol qadamlari uchun `CanManageRoles` ruxsatiga ega imzolovchi. Bu ruxsatni genezis beradi; yaratilgan mahalliy tarmoqda u berilmagan. [Genezis konfiguratsiyasi](/uz/guide/configure/genesis.md) sahifasiga qarang.

Siz ruxsat beradigan hisob — tarmoqning mijoz hisobi. Vakil hisobni yarating va unga komissiyalar uchun biroz XOR yuboring. O‘tkazma hisobni ro‘yxatdan ham o‘tkazadi:

```bash
CONFIG=./localnet/client.toml
TARGET_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")"
TARGET_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$TARGET_KEY")"

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir ./localnet/permission-accounts --names delegate
DELEGATE_CONFIG=./localnet/permission-accounts/delegate.toml
DELEGATE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$DELEGATE_CONFIG")"
DELEGATE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$DELEGATE_KEY")"

iroha --config "$CONFIG" --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$TARGET_ACCOUNT" --to "$DELEGATE_ACCOUNT" --quantity 100
```

## Qadamlar {#steps}

### 1. Bitta hisob bilan cheklangan ruxsat berish {#_1-grant-a-permission-scoped-to-one-account}

Ruxsat tokenlari — tiplangan JSON obyektlari. Hisobni `payload` ichida I105 identifikatori sifatida saqlang; bu qat’iy maydonda taxallus yaroqsiz.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

Hisob o‘z metama’lumotlarini o‘zi boshqaradi, shuning uchun bu ruxsatni hech qanday administratorsiz boshqa hisobga bera oladi.

### 2. Berilgan ruxsatdan foydalanish {#_2-exercise-the-delegated-permission}

Yozish uchun vakil qilingan hisobning imzolovchisi va komissiya balansidan foydalaning. JSON qiymatlari standart kirishdan o‘qiladi.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. Ruxsatni rolga joylash {#_3-put-the-permission-in-a-role}

Rol — nomlangan ruxsatlar to‘plami. Bir nechta hisobga bir xil kirish huquqi kerak bo‘lganda undan foydalaning. Imzolovchiga `CanManageRoles` kerak. `ledger role register` bo‘sh rol yaratadi va uni imzolovchiga biriktiradi; keyingi buyruqlar ruxsatni qo‘shadi va rolni vakil hisobga biriktiradi:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Xuddi shu model Rust mijozlari uchun ham mavjud. Bu yerda `client` — `registrar_account` nomidan imzolaydigan `iroha::blocking::Client`; CLI jarayonidagi kabi, bu hisob rolning dastlabki egasi bo‘ladi. Uchala hisob o‘zgaruvchisi ham oldindan tahlil qilingan `AccountId` qiymatlaridir:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_executor_data_model::permission::account::CanModifyAccountMetadata;

let role_id: RoleId = "cookbook_metadata_editors".parse()?;
let role = Role::new(role_id.clone(), registrar_account).add_permission(
    CanModifyAccountMetadata {
        account: target_account.clone(),
    },
);

client.submit_all::<InstructionBox>(
    [
        Register::role(role).into(),
        Grant::account_role(role_id, delegate_account).into(),
    ],
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### 4. Kirish huquqini bekor qilish {#_4-revoke-the-access}

Ruxsatlar va rollarning muddati tugamaydi. Kirish huquqi kerak bo‘lmay qolganda ularni bekor qiling:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Rol yaratmagan bo‘lsangiz, ikkinchi buyruqni o‘tkazib yuboring.

## Tekshirish {#verify}

2-qadamdan keyin ruxsatni va vakil hisob yozgan aniq qiymatni o‘qing:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

Ruxsatlar ro‘yxatida `TARGET_ACCOUNT` bilan cheklangan `CanModifyAccountMetadata` bo‘lishi, metama’lumotni o‘qish esa `"delegated"` qaytarishi shart.

3-qadamdan keyin biriktirishning ikkala tomonini o‘qing:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

4-qadamdan keyin 2-qadamdagi yozishni takrorlang. Tarmoq uni rad etishi shart.

## Muammolarni bartaraf etish {#troubleshooting}

- `Can't register role` imzolovchida `CanManageRoles` yo‘qligini bildiradi. Cheklangan ruxsatni kengroq ruxsat bilan almashtirmang; tarmoq operatoridan kerakli ruxsatni so‘rang.
- Ruxsat berayotganda shu ruxsat nomi ko‘rsatilgan xato chiqsa, imzolovchi foydali yukdagi obyektni boshqarmaydi. Ruxsatni faqat maqsadli hisob yoki unga allaqachon ega bo‘lgan hisob boshqaga bera oladi.
- Foydali yukni tahlil qilish xatosi odatda `account` `payload` ichiga emas, uning yoniga qo‘yilganini, I105 identifikatori o‘rniga taxallus berilganini yoki JSON qiymati ikki marta qo‘shtirnoqqa olinganini bildiradi.
- Komissiyaning rad etilishi shu qadamni yuborgan imzolovchiga tegishli. Boshqaruvchi va vakil hisoblarga alohida-alohida mablag‘ kiriting.
- Boshqa hisobning rollari yoki ruxsatlarini o‘qish uchun shu hisob bo‘yicha `CanReadAccountData` yoki `CanReadAllLedgerData` kerak.
- Tozalash uchun avval `account role revoke`, keyin `ledger role permission revoke` va nihoyat `ledger role unregister` ni ishga tushiring; ularning har biri alohida yozish amali bo‘lib, `--fee-payer authority` ni o‘z ichiga olishi kerak.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi rol integratsiya testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [Qat’iy belgilangan kommitdagi ruxsat integratsiya testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [Qat’iy belgilangan kommitdagi o‘rnatilgan ruxsatlar ma’lumotlar modeli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [Ruxsatlar va rollar](/uz/blockchain/permissions.md)
- [Ruxsat tokenlari ma’lumotnomasi](/uz/reference/permissions.md)
- [Metama’lumotlar](./metadata.md)
