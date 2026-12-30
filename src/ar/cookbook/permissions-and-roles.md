---
translation_locale: ar
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# الأذونات والأدوار {#permissions-and-roles}

## النتيجة {#outcome}

اسمح لحساب ثانٍ بتحديث البيانات الوصفية لحسابك، ولا شيء غير ذلك. ستمنح إذنًا واحدًا محدد المجال مباشرة، وتثبت نجاح الكتابة المفوّضة، ثم تسحبه. وبعد ذلك ستضع الإذن نفسه في دور قابل لإعادة الاستخدام.

## المتطلبات المسبقة {#prerequisites}

- شبكة محلية مولّدة من [تشغيل Iroha](/ar/get-started/launch-iroha.md)، مع `./localnet/client.toml` والملفين التنفيذيين `iroha` و`kagami`.
- `jq`.
- لخطوات الأدوار، موقّع يحمل `CanManageRoles`. وتمنح كتلة التكوين هذا الإذن؛ ولا تتضمن الشبكة المحلية المولّدة هذا المنح. راجع [إعدادات كتلة التكوين](/ar/guide/configure/genesis.md).

الحساب الذي تشاركه هو حساب عميل الشبكة. أنشئ الحساب المفوَّض وأرسل إليه بعض XOR للرسوم. وتسجّل عملية النقل الحساب أيضًا:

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

## الخطوات {#steps}

### 1. منح إذن مقصور على حساب واحد {#_1-grant-a-permission-scoped-to-one-account}

رموز الأذونات كائنات JSON محددة النوع. أبقِ الحساب داخل `payload` بصيغة معرّف I105؛ فالاسم المستعار غير صالح في هذا الحقل الصارم.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

يتحكم الحساب في بياناته الوصفية، لذا يستطيع منح هذا الإذن لحساب آخر من دون أي مسؤول.

### 2. استخدام الإذن المفوّض {#_2-exercise-the-delegated-permission}

استخدم للكتابة موقّع الحساب المفوَّض ورصيده المخصص للرسوم. وتُقرأ قيم JSON من الإدخال القياسي.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. وضع الإذن في دور {#_3-put-the-permission-in-a-role}

الدور مجموعة أذونات لها اسم. استخدمه عندما تحتاج عدة حسابات إلى الوصول نفسه. ويحتاج الموقّع إلى `CanManageRoles`. وينشئ `ledger role register` دورًا فارغًا ويسنده إلى الموقّع؛ ويضيف الأمران التاليان الإذن ويسندان الدور إلى الحساب المفوَّض:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

يتوفر النموذج نفسه لعملاء Rust. وهنا `client` كائن `iroha::blocking::Client` يوقّع بصفة `registrar_account`، الذي يصبح المالك الأول للدور تمامًا كما في مسار CLI. ومتغيرات الحسابات الثلاثة كلها قيم `AccountId` محللة مسبقًا:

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

### 4. سحب حق الوصول {#_4-revoke-the-access}

لا تنتهي صلاحية الأذونات والأدوار. اسحبها عندما لا تعود الحاجة إلى الوصول قائمة:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

تخطَّ الأمر الثاني إذا لم تنشئ الدور.

## التحقق {#verify}

بعد الخطوة 2، اقرأ الإذن والقيمة الدقيقة التي كتبها الحساب المفوَّض:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

يجب أن تحتوي قائمة الأذونات على `CanModifyAccountMetadata` مقصورًا على `TARGET_ACCOUNT`، وأن تعيد قراءة البيانات الوصفية `"delegated"`.

بعد الخطوة 3، اقرأ جانبي الإسناد كليهما:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

بعد الخطوة 4، كرّر الكتابة من الخطوة 2. ويجب أن ترفضها الشبكة.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- يعني `Can't register role` أن الموقّع لا يحمل `CanManageRoles`. لا تستبدل الإذن محدد المجال بإذن أوسع؛ بل اطلب المنح من مشغّل الشبكة.
- يعني الخطأ الذي يسمّي إذنًا أثناء منحه أن الموقّع لا يتحكم في الكائن المذكور في حمولة الإذن. ولا يستطيع نقل الإذن إلى غيره إلا الحساب الهدف أو حساب يحمل الإذن مسبقًا.
- يعني خطأ تحليل الحمولة عادةً أن `account` وُضع بجانب `payload`، أو أن اسمًا مستعارًا قُدّم بدلًا من معرّف I105، أو أن قيمة JSON وُضعت بين علامات اقتباس مرتين.
- يخص رفض الرسوم الموقّع الذي يرسل تلك الخطوة. موّل المدير والحساب المفوَّض كلًا على حدة.
- تحتاج قراءة أدوار حساب آخر أو أذوناته إلى `CanReadAccountData` لذلك الحساب أو إلى `CanReadAllLedgerData`.
- للتنظيف، قم بتشغيل `account role revoke`، ثم `ledger role permission revoke`، وأخيرًا `ledger role unregister`؛ كل منها عملية كتابة منفصلة ويجب أن تتضمن `--fee-payer authority`.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [اختبارات تكامل الأدوار عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [اختبارات تكامل الأذونات عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [نموذج بيانات الأذونات المدمجة عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [الأذونات والأدوار](/ar/blockchain/permissions.md)
- [مرجع رموز الأذونات](/ar/reference/permissions.md)
- [البيانات الوصفية](./metadata.md)
