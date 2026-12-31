---
translation_locale: ur
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# اجازتیں اور کردار {#permissions-and-roles}

## نتیجہ {#outcome}

دوسرے اکاؤنٹ کو صرف اپنے اکاؤنٹ کا میٹا ڈیٹا اپ ڈیٹ کرنے دیں، اور کچھ نہیں۔ آپ محدود دائرے والی ایک اجازت براہِ راست دیں گے، ثابت کریں گے کہ وہ اکاؤنٹ لکھ سکتا ہے، اور اجازت واپس لیں گے۔ پھر یہی اجازت دوبارہ قابلِ استعمال کردار میں رکھیں گے۔

## پیشگی ضروریات {#prerequisites}

- [Iroha شروع کریں](/ur/get-started/launch-iroha.md) سے تیار کردہ مقامی نیٹ ورک، `./localnet/client.toml` سمیت، اور `iroha` اور `kagami` بائنریز۔
- `jq`.
- کردار والے مراحل کے لیے ایسا دستخط کنندہ جس کے پاس `CanManageRoles` ہو۔ یہ اجازت جینیسس دیتا ہے؛ تیار کردہ مقامی نیٹ ورک میں یہ شامل نہیں ہوتی۔ [جینیسس کنفیگریشن](/ur/guide/configure/genesis.md) دیکھیں۔

جو اکاؤنٹ آپ شیئر کرتے ہیں وہ نیٹ ورک کا کلائنٹ اکاؤنٹ ہے۔ نمائندہ اکاؤنٹ بنائیں اور فیس کے لیے اسے کچھ XOR بھیجیں۔ یہ منتقلی اکاؤنٹ کو رجسٹر بھی کر دیتی ہے:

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

## مراحل {#steps}

### 1. ایک اکاؤنٹ تک محدود اجازت دیں {#_1-grant-a-permission-scoped-to-one-account}

اجازت کے ٹوکن ٹائپ شدہ JSON آبجیکٹس ہیں۔ اکاؤنٹ کو `payload` کے اندر I105 آئی ڈی کی شکل میں رکھیں؛ اس سخت فیلڈ میں عرفی نام درست نہیں۔

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

اکاؤنٹ اپنے میٹا ڈیٹا کو خود کنٹرول کرتا ہے، اس لیے وہ یہ اجازت کسی منتظم کے بغیر دوسرے اکاؤنٹ کو دے سکتا ہے۔

### 2. ملی ہوئی اجازت استعمال کریں {#_2-exercise-the-delegated-permission}

تحریری کارروائی کے لیے اس اکاؤنٹ کا دستخط کنندہ اور فیس کا بیلنس استعمال کریں جسے اختیار سونپا گیا ہے۔ JSON قدریں معیاری ان پٹ سے پڑھی جاتی ہیں۔

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. اجازت کو کردار میں رکھیں {#_3-put-the-permission-in-a-role}

کردار اجازتوں کا ایک نامزد مجموعہ ہے۔ اسے اس وقت استعمال کریں جب کئی اکاؤنٹس کو ایک جیسی رسائی درکار ہو۔ دستخط کنندہ کے پاس `CanManageRoles` ہونی چاہیے۔ `ledger role register` ایک خالی کردار بناتا ہے اور اسے دستخط کنندہ کو دے دیتا ہے؛ اگلی کمانڈز اس میں اجازت شامل کرتی ہیں اور کردار نمائندہ اکاؤنٹ کو دیتی ہیں:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

یہی ماڈل Rust کلائنٹس کے لیے بھی دستیاب ہے۔ یہاں `client` ایک `iroha::blocking::Client` ہے جو `registrar_account` کے طور پر دستخط کرتا ہے، اور یہی اکاؤنٹ کردار کا ابتدائی مالک بنتا ہے، جیسے CLI کے طریقے میں ہوتا ہے۔ اکاؤنٹ کے تینوں متغیرات پہلے سے پارس شدہ `AccountId` قدریں ہیں:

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

### 4. رسائی واپس لیں {#_4-revoke-the-access}

اجازتوں اور کرداروں کی میعاد ختم نہیں ہوتی۔ جب رسائی کی ضرورت نہ رہے تو انہیں واپس لیں:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

اگر آپ نے کردار نہیں بنایا تو دوسری کمانڈ چھوڑ دیں۔

## تصدیق کریں {#verify}

مرحلہ 2 کے بعد اجازت اور وہ عین قدر پڑھیں جو نمائندہ اکاؤنٹ نے لکھی:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

اجازتوں کی فہرست میں `TARGET_ACCOUNT` تک محدود `CanModifyAccountMetadata` ہونی چاہیے، اور میٹا ڈیٹا پڑھنے پر `"delegated"` واپس آنا چاہیے۔

مرحلہ 3 کے بعد اس تفویض کے دونوں رخ پڑھیں:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

مرحلہ 4 کے بعد مرحلہ 2 والی تحریر دہرائیں۔ نیٹ ورک کو اسے رد کرنا چاہیے۔

## مسائل کا حل {#troubleshooting}

- `Can't register role` کا مطلب ہے کہ دستخط کنندہ کے پاس `CanManageRoles` نہیں۔ محدود اجازت کی جگہ زیادہ وسیع اجازت نہ دیں؛ نیٹ ورک آپریٹر سے یہ اجازت مانگیں۔
- اجازت دیتے وقت ایسی خرابی جس میں کسی اجازت کا نام ہو، ظاہر کرتی ہے کہ دستخط کنندہ اس کے پے لوڈ میں دیے گئے آبجیکٹ کو کنٹرول نہیں کرتا۔ اسے صرف ہدف اکاؤنٹ، یا وہ اکاؤنٹ جس کے پاس یہ اجازت پہلے سے ہو، آگے دے سکتا ہے۔
- پے لوڈ کی پارسنگ کی خرابی کا مطلب عموماً یہ ہے کہ `account` کو `payload` کے اندر کے بجائے اس کے برابر رکھا گیا، I105 آئی ڈی کی جگہ عرفی نام دیا گیا، یا JSON قدر پر دو بار اقتباسی نشان لگائے گئے۔
- فیس کی وجہ سے رد ہونے کا تعلق اس دستخط کنندہ سے ہے جو وہ مرحلہ جمع کرا رہا ہے۔ منتظم اور نمائندہ اکاؤنٹس میں الگ الگ رقم ڈالیں۔
- کسی دوسرے اکاؤنٹ کے کردار یا اجازتیں پڑھنے کے لیے اس اکاؤنٹ کی `CanReadAccountData` یا `CanReadAllLedgerData` درکار ہے۔
- صاف کرنے کے لئے، `account role revoke` چلائیں، پھر `ledger role permission revoke`، اور آخر میں `ledger role unregister`؛ ہر ایک علیحدہ تحریر ہے اور اس میں `--fee-payer authority` شامل ہونا ضروری ہے۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر کرداروں کے انٹیگریشن ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [پن شدہ کمٹ پر اجازتوں کے انٹیگریشن ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [پن شدہ کمٹ پر بلٹ اِن اجازتوں کا ڈیٹا ماڈل](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [اجازتیں اور کردار](/ur/blockchain/permissions.md)
- [اجازت کے ٹوکن کا حوالہ](/ur/reference/permissions.md)
- [میٹا ڈیٹا](./metadata.md)
