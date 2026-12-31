---
translation_locale: ar
translation_source: /blockchain/permissions.md
translation_source_hash: 6a504fbc456ea4448be0ce746ac7ab9993e54819d42f9d1fb8855856882b41ab
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# الأذونات {#permissions}

تحتاج الحسابات إلى رموز أذونات لتنفيذ إجراءات مختلفة على سلسلة الكتل، مثل سكّ الأصول أو حرقها.

تختلف سلسلة الكتل العامة عن الخاصة من حيث الأذونات الممنوحة للمستخدمين. ففي سلسلة الكتل العامة، تملك معظم الحسابات مجموعة الأذونات نفسها. وفي سلسلة الكتل الخاصة، يُفترض أن معظم الحسابات لا تستطيع فعل أي شيء خارج الصلاحيات الممنوحة لها ما لم تُمنح الإذن المناسب صراحةً.

امتلاك إذن لفعل شيء يعني أن لدى الحساب `Permission` المقابل. ويمكن منح الأذونات مباشرةً أو عبر [`Role`](#permission-groups-roles) يجمع مجموعة من الأذونات. وتُمنح الأذونات بالتعليمة `Grant`. ولا تنتهي صلاحية الأذونات والأدوار؛ أزلها بالتعليمة `Revoke`.

## رموز الأذونات {#permission-tokens}

رموز الأذونات كائنات محددة النوع تعرّفها وحدة التنفيذ النشطة. وبعض الرموز عام مثل `CanManagePeers`، وبعضها الآخر محدد بكائن معيّن في دفتر الأستاذ، مثل حساب أو أصل أو تعريف أصل أو نطاق أو NFT أو دور أو محفز.

لرمز الإذن حقلان هما `name` و`payload`. وتحمل الحمولة المعلمات. وفيما يلي أمثلة على الحمولات المستخدمة لرموز أذونات مختلفة:

- الرمز الذي يمنح إذنًا بتعديل البيانات الوصفية لحساب معيّن يحمل الحقل `account`:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- الرمز الذي يمنح إذنًا بنقل الأصول لتعريف أصل معيّن يحمل الحقل `asset_definition`:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- الرمز العام مثل `CanManagePeers` ليس له حقول، لذلك تكون حمولته `null`:

  ```json
  null
  ```

لا ينطبق كل رمز إلا على الكائن المحدد الذي يسمّيه. فالرمز الخاص بتعريف أصل لا يشمل تعريفًا آخر.

### رموز الأذونات المُعدّة مسبقًا {#pre-configured-permission-tokens}

تجد قائمة رموز الأذونات المُعدّة مسبقًا في فصل [المرجع](/ar/reference/permissions).

### من يستطيع منح الإذن {#who-can-grant-a-permission}

يمكنك منح إذن في حالتين:

- أن تملك الكائن الذي يسمّيه الرمز. فمثلًا، يستطيع مالك تعريف الأصل السماح لحساب آخر بسكّ ذلك الأصل، ويستطيع مالك الحساب السماح لحساب آخر بتغيير بياناته الوصفية.
- أن تحمل الرمز نفسه مسبقًا. ومعظم الرموز يمكن تمريرها بهذه الطريقة.

بعض الرموز أكثر صرامة. فالموافقة على تسوية مثلًا لا يمكن أن تأتي إلا من مالك الرصيد. وأقوى الرموز، مثل `CanManagePeers` و`CanManageRoles` و`CanUpgradeExecutor`، لا يمكن منحها إلا في كتلة التكوين. ويسرد [المرجع](/ar/reference/permissions.md#who-can-grant-a-token) هذه الاستثناءات.

يمكن لمالك تعريف الأصل أن يأذن لقسم الرواتب بسكّ وحدات لمستفيد واحد. اختبر رفض السكّ لمستفيد ثانٍ وتحقّق من عدم وجود صلاحيات أوسع تمنحها الأدوار. وإذا كانت القاعدة تشترط حصول المالك نفسه على موافقة، فيجب أن تشمل سياسة المنفّذ جميع مسارات السكّ.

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

## مجموعات الأذونات (الأدوار) {#permission-groups-roles}

تُسمّى مجموعة الأذونات **دورًا**. وكما هو الحال مع رموز الأذونات، يمكن منح الأدوار بالتعليمة `Grant` وسحبها بالتعليمة `Revoke`.

قبل منح دور لحساب، يجب تسجيل الدور أولًا.

تفيد الأدوار عندما ينبغي أن تحصل عدة حسابات على مجموعة الأذونات نفسها. سجّل الدور مرة واحدة، وامنحه الأذونات، ثم امنح الدور للحسابات الفردية أو اسحبه منها.

تنطبق هذه القواعد على الأدوار:

| الإجراء | ما يحتاج إليه الموقّع |
| --- | --- |
| تسجيل دور | `CanManageRoles`، والحق في منح كل إذن في الدور |
| إلغاء تسجيل دور | `CanManageRoles` |
| منح دور أو سحبه | الدور نفسه، والحق في منح كل إذن فيه |
| إضافة إذن إلى دور أو إزالته منه | الدور نفسه، والحق في منح ذلك الإذن |

### تسجيل دور جديد {#register-a-new-role}

لنسجّل دورًا جديدًا يتيح لحساب آخر، عند منحه إياه، الوصول إلى [البيانات الوصفية](/ar/blockchain/metadata.md) في حساب Mouse. ويحمل Mouse الإذن `CanManageRoles` ويوقّع التعليمة. والوسيط الثاني لـ `Role::new` هو أول حساب يستلم الدور:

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

### منح دور {#grant-a-role}

بعد تسجيل الدور، يستطيع Mouse منحه إلى Alice:

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

في المثالين كليهما، `client` هو `Client` من حزمة Rust SDK مضبوط على حساب Mouse. ويوضّح [دليل Rust](/ar/guide/tutorials/rust.md) كيفية إنشائه.

## التحقق من الأذونات {#permission-validators}

وُجدت الأذونات لكي لا يستطيع تنفيذ إجراء محمي إلا الحسابات التي تحمل رمز الإذن المطلوب. وتتحقق وحدة التنفيذ الافتراضية من الأذونات قبل تنفيذ أي تعليمة أو استعلام.

الرموز الافتراضية مجمّعة بحسب مجالات دفتر الأستاذ:

- إدارة النظراء
- النطاقات والحسابات
- الأصول ورموز NFT والضمانات
- المحفزات
- الأدوار والأذونات
- المنفذ/وقت التشغيل، الإثباتات، الجسور، ووحدات SORA Nexus

القائمة الدقيقة للرموز، المستندة إلى الشيفرة المصدرية، موجودة في [مرجع رموز الأذونات](/ar/reference/permissions.md).

### التحقق في بيئة التشغيل {#runtime-validators}

تفرض وحدة التنفيذ النشطة فحوص الأذونات. وتوفّر وحدة التنفيذ الافتراضية وحدات التحقق المدمجة من الأذونات وتعريفات الرموز، وتستطيع الشبكة تغيير السياسة بترقية وحدة التنفيذ التي تستخدمها.

إما أن تسمح وحدة التنفيذ بالعملية وإما أن ترفضها مع ذكر السبب. وإذا رُفضت تعليمة واحدة في معاملة، رُفضت المعاملة كلها ولم يُطبَّق أي من تغييراتها.

لا تقبل وحدة التنفيذ الافتراضية إلا التعليمات التي تعرفها. ويبيّن [مرجع التعليمات](/ar/reference/instructions.md#availability) أي التعليمات يحتاج إلى وحدة تنفيذ مختلفة.

تشرح صفحة [وحدة التنفيذ وسياسة الأذونات](/ar/blockchain/executor.md) متى يكفي منح إذن، ومتى تحتاج إلى وحدة تنفيذ جديدة، وكيف تراجع التغيير.

## الاستعلامات المدعومة {#supported-queries}

يمكن الاستعلام عن رموز الأذونات والأدوار.

استعلامات الأدوار:

- [`FindRoles`](/ar/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/ar/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/ar/reference/queries.md#accounts-and-permissions)

استعلامات رموز الأذونات:

- [`FindPermissionsByAccountId`](/ar/reference/queries.md#accounts-and-permissions)
