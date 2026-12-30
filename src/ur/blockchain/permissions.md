---
translation_locale: ur
translation_source: /blockchain/permissions.md
translation_source_hash: 4060f4595b52a4d95c14f4e0749e6d52d396421a4c56c61a9e6e9b2001aaec75
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---

# اجازت نامے {#permissions}

ایک بلاکچین پر مختلف کارروائیوں کے لئے اکاؤنٹس کو اجازت ٹوکن کی ضرورت ہوتی ہے، مثال کے طور پر اثاثہ جات کو پیسنے یا جلانے کے لئے.

عوامی اور نجی بلاکچین کے مابین صارفین کو دی جانے والی اجازتوں کے لحاظ سے فرق ہے۔ عوامی بلاکچین میں ، زیادہ تر اکاؤنٹس کے پاس ایک ہی اجازت کا سیٹ ہوتا ہے۔ ایک نجی بلاکچین میں، زیادہ تر اکاؤنٹس کو اس اختیار سے باہر کچھ بھی کرنے کے قابل نہیں ہونے کا خیال کیا جاتا ہے جب تک کہ واضح طور پر متعلقہ اجازت نہ دی جائے.

کسی چیز کو کرنے کی اجازت رکھنے کا مطلب یہ ہے کہ اکاؤنٹ میں متعلقہ `Permission` ہے۔ اجازت براہ راست یا [`Role`](#permission-groups-roles) کے ذریعہ دی جاسکتی ہے ، جو اجازتوں کے ایک سیٹ کو گروپ کرتی ہے۔ اجازتیں `Grant` ہدایات کے ساتھ دی جاتی ہیں۔ اجازت اور کردار ختم نہیں ہوتے ہیں؛ انہیں `Revoke` ہدایات کے ساتھ ہٹا دیں۔

## اجازت ٹوکن {#permission-tokens}

اجازت ٹوکن فعال عملدرآمد کنندہ کے ذریعہ بیان کردہ ٹائپ شدہ اشیاء ہیں۔ کچھ ٹوکن گلوبل ہیں ، جیسے `CanManagePeers` ، اور دوسروں کو ایک مخصوص لیجر آبجیکٹ تک محدود کیا جاتا ہے ، جیسے اکاؤنٹ ، اثاثہ ، اثاثے کی تعریف ، ڈومین ، NFT ، کردار ، یا ٹرگر۔

یہاں مختلف اجازت ٹوکن کے لئے استعمال پیرامیٹرز کی کچھ مثالیں ہیں:

- ایک ٹوکن جو کسی مخصوص اکاؤنٹ کے لئے میٹا ڈیٹا کو تبدیل کرنے کی اجازت دیتا ہے اس میں `account` فیلڈ ہوتا ہے۔

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- ایک ٹوکن جس میں مخصوص اثاثہ تعریف کے لئے اثاثوں کی منتقلی کی اجازت دی جاتی ہے اس پر `asset_definition` فیلڈ ہوتا ہے۔

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- `CanManagePeers` جیسے عالمی ٹوکن میں کوئی فیلڈ نہیں ہے:

  ```json
  {}
  ```

### پہلے سے ترتیب شدہ اجازت ٹوکن {#pre-configured-permission-tokens}

آپ [ حوالہ ](/ur/reference/permissions) باب میں پہلے سے ترتیب شدہ اجازت ٹوکن کی فہرست تلاش کرسکتے ہیں۔

## اجازت دینے والے گروپ (رول) {#permission-groups-roles}

اجازتوں کے ایک سیٹ کو کردار کہا جاتا ہے۔ اجازت ٹوکن کی طرح ، `Grant` ہدایات کا استعمال کرتے ہوئے کردار دیئے جاسکتے ہیں اور `Revoke` ہدایت کا استعمال کرکے منسوخ کیا جاسکتا ہے۔

ایک اکاؤنٹ کو کردار دینے سے پہلے، اس کردار کو سب سے پہلے رجسٹر کیا جانا چاہئے.

کردار مفید ہیں جب متعدد اکاؤنٹس کو ایک ہی اجازت کا سیٹ ملنا چاہئے۔ کردار کو ایک بار رجسٹر کریں ، اس کردار کے لئے اجازت دیں ، اور پھر انفرادی اکاؤنٹس کے لئے کردار عطا کریں یا منسوخ کریں۔

### نیا کردار رجسٹر کریں {#register-a-new-role}

آئیے ایک نیا کردار رجسٹر کریں جو، جب عطا کیا جائے تو، Mouse کے اکاؤنٹ میں [میٹا ڈیٹا](/ur/blockchain/metadata.md) تک کسی اور اکاؤنٹ تک رسائی کی اجازت دے گا:

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
let register_role = Register::role(role);
```

### کردار ادا کریں {#grant-a-role}

کردار رجسٹرڈ ہونے کے بعد، Mouse اسے Alice کو دے سکتا ہے:

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// `network_id` is the target network's `NetworkId`; the fee intent is bound
// into the signature (use the intent returned by a fee quote).
let grant_role_tx = TransactionBuilder::new(
    network_id,
    mouse_id,
    FeePaymentIntent::authority(Vec::new(), None),
)
.with_instructions([grant_role])
.sign(&mouse_private_key);
```

## اجازت کے تصدیق کنندہ {#permission-validators}

اجازتیں اس لیے موجود ہیں تاکہ صرف مطلوبہ اجازت ٹوکن والے اکاؤنٹس محفوظ کارروائی انجام دے سکیں۔ ڈیفالٹ ایگزیکیوٹر لین دین اور ہدایات کے نفاذ اور استفسار کی توثیق کے دوران اجازتوں کی جانچ کرتا ہے۔

ڈیفالٹ توثیق کنندہ سطح کو لیجر کے علاقے کی طرف سے گروپ کیا جاتا ہے:

- پیئر مینجمنٹ
- ڈومینز اور اکاؤنٹس
- اثاثہ جات، NFTs، اور ایسکرور
- ٹرگرز
- کردار اور اجازت نامے
- عملدرآمد / رن ٹائم ، ثبوت ، پل اور SORA Nexus ماڈیولز

ٹوکن کی عین مطابق فہرست [Permission Tokens ریفرنس ](/ur/reference/permissions.md) میں ماخذ کے ذریعہ تائید ہے.

### رن ٹائم ویلیڈیٹرز {#runtime-validators}

اجازت کی جانچ پڑتال کو فعال عملدرآمد کے ذریعہ نافذ کیا جاتا ہے۔ ڈیفالٹ عملدرآمد بلٹ میں اجازت کی توثیق کرنے والے اور ٹوکن تعریفیں فراہم کرتا ہے ، اور نیٹ ورک اس عملدرآمد کو اپ گریڈ کرکے پالیسی تبدیل کرسکتا ہے جس کا استعمال کرتا ہے۔

ایگزیکیوٹر یا تو کسی آپریشن کی اجازت دیتا ہے یا اسے `ValidationFail` وجہ کے ساتھ مسترد کر دیتا ہے۔ مسترد شدہ ہدایت اپنے لین دین کو مسترد کر دیتی ہے، اور مسترد شدہ استفسار کال کرنے والے کو غلطی واپس کرتا ہے۔

اثاثے کی تعریف کا مالک تنخواہوں کے شعبے کو صرف ایک وصول کنندہ کے لیے نئے یونٹ بنانے کی اجازت دے سکتا ہے۔ جانچیں کہ دوسرے وصول کنندہ کے لیے ایسی درخواست مسترد ہوتی ہے اور یہ بھی دیکھیں کہ کسی کردار کے ذریعے زیادہ وسیع اختیارات تو نہیں ملے۔ اگر مالک کے لیے بھی منظوری لینا لازم ہو تو ایگزیکیوٹر کی پالیسی کا اطلاق نئے یونٹ بنانے کے ہر طریقے پر ہونا چاہیے۔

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

## معاون استفسارات {#supported-queries}

اجازت کے ٹوکن اور رولز سے پوچھ گچھ کی جا سکتی ہے۔

کردار کے لئے استفسارات:

- [`FindRoles`](/ur/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/ur/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/ur/reference/queries.md#accounts-and-permissions)

اجازت ٹوکن کے لئے استفسارات:

- [`FindPermissionsByAccountId`](/ur/reference/queries.md#accounts-and-permissions)
