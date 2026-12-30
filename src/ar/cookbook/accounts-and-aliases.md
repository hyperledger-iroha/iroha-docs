---
translation_locale: ar
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# الحسابات والأسماء المستعارة {#accounts-and-aliases}

## النتيجة {#outcome}

تعامل بأمان مع معرّفات الحسابات المعيارية بصيغة I105 التي لا تحتوي على نطاق، ومع الأسماء المستعارة المقروءة المرتبطة بها على حدة مثل `treasury@payments.universal`. ستفحص حسابات Taira، وتشتق معرّفك المعياري، وتستعلم عن الأسماء المستعارة. وعلى شبكة محلية ستسجّل أيضًا حسابًا ثانيًا وتعطي حسابك اسمًا مستعارًا.

## المتطلبات المسبقة {#prerequisites}

- `curl` و`jq` وPython 3.11 أو أحدث، والإصدار الحالي من CLI `iroha`.
- ملف `taira.client.toml` من [الاتصال بشبكة Taira](./connect-to-taira.md) عند فحص حسابك أنت.
- حساب جُهّز عبر صنبور Taira أو عبر مسار إدراج الحسابات الخاضع للحوكمة في الشبكة، قبل أن تتوقع نجاح قراءة خاصة بحساب.
- لخطوات الكتابة، الشبكة المحلية من [تشغيل Iroha](/ar/get-started/launch-iroha.md) والملفان التنفيذيان `kagami` و`musubi`.

## الخطوات {#steps}

### 1. فحص الحسابات المعيارية على Taira {#_1-inspect-canonical-accounts-on-taira}

تعيد قائمة الحسابات العامة دائمًا معرّفات I105 معيارية. والأسماء المستعارة اختيارية. اطلبها باستخدام `select`:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

المعرّف المأخوذ من `.id` صالح لحقول الحساب الصارمة. لا تلحق به نطاقًا. والاسم المستعار مفتاح بحث يراه المستخدم، وليس هوية معيارية أخرى.

### 2. اشتقاق معرّف Taira I105 الخاص بك وتوحيد صيغته {#_2-derive-and-normalize-your-taira-i105-id}

اقرأ المفتاح العام فقط من الإعدادات المحلية. ويختلف ترميز المفتاح العام نفسه باختلاف ملفات تعريف الشبكات العامة، لذا اختر `taira` صراحةً.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

ينبغي أن تطابق القيمة الموحّدة `TAIRA_ACCOUNT_ID` تمامًا. والمعرّف التزام تشفيري بالمفتاح العام: فهو يحدد الحساب لكنه لا يكشف المفتاح.

### 3. قراءة الحساب وأصوله {#_3-read-the-account-and-its-assets}

بعد تجهيز الحساب، استعلم عنه مباشرةً واسرد صفحة محدودة من الأصول. رمّز قيمة I105 بترميز URL قبل استخدامها في مسار.

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

قيمة `next_cursor` هي `null` في الصفحة الأخيرة. وإلا فمرّرها مرة أخرى بوصفها `cursor`.

### 4. البحث عن الأسماء المستعارة المرتبطة بالحساب {#_4-look-up-aliases-bound-to-the-account}

يقوم محلل العكس بقبول معرف حساب واحد دقيق وفقًا لمعيار البروتوكول. يمكن قراءة صفوف مساحة البيانات العامة دون رؤوس توقيع الطلب؛ تتطلب مساحات البيانات المقيدة طلبًا موقعًا ومصرحًا به.

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

`total: 0` قيمة صالحة: فالحساب لا يحتاج إلى اسم مستعار. وعندما يوجد ربط، ابحث عن الحساب باسمه المستعار الكامل المحدد بالضبط، وقارن معرّف الحساب المُعاد:

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. تسجيل حساب على شبكة محلية {#_5-register-an-account-on-a-local-network}

يستطيع Kagami إنشاء إعدادات عملاء بمفاتيح جديدة. وينشئ هذا الأمر إعدادات للعميل `alice` في `./localnet/clients/alice.toml`. ويجب أن يكون مجلد الإخراج جديدًا أو فارغًا، لذا استخدم قيمة أخرى لـ `--out-dir` عندما تنشئ مزيدًا من الإعدادات لاحقًا:

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` هو بادئة العنوان لشبكة محلية مولّدة. ويؤدي تسجيل معرّف تخلّصت من مفتاحه الخاص إلى إنشاء حساب غير قابل للاستخدام، لذا احتفظ بـ `alice.toml` مع مفاتيحك المحلية الأخرى.

### 6. ربط اسم مستعار على شبكة محلية {#_6-bind-an-alias-on-a-local-network}

الاسم المستعار اسم مستأجر، مثل النطاق. احصل أولًا على نطاق يحتويه:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

ثم صف الاسم المستعار `treasury@docs.universal` لحساب العميل. ويضع قيد التقدير حدًا أقصى لرسوم الإيجار ويسمّي سياسة الأسعار التي تقبلها:

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` هو معرّف سياسة أسعار الأسماء المستعارة للحسابات. ضع خطة التغيير، وراجع رسوم الإيجار المقدّرة، وطبّق الخطة خلال دقيقة:

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

قيمة `account_id` الناتجة هي قيمة `OWNER`.

::: warning حدود الأذونات

يستطيع صنبور Taira تجهيز حساب صاحب المطالبة، لكن ذلك لا يمنح صلاحية عامة لتسجيل الحسابات أو إدارة الأسماء المستعارة. وقد يتطلب تسجيل حساب آخر الإذن `CanRegisterAccount`. ويحتاج الاسم المستعار أيضًا إلى إيجار سارٍ وصلاحية على نطاقه أو مساحة بياناته.

:::

## التحقق {#verify}

أثبت أن المفتاح العام في الإعدادات وترميز I105 وربط الاسم المستعار تؤدي كلها إلى معرّف حساب معياري واحد:

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

خزّن معرّفات الحسابات المعيارية. واستخدم المعرّفات المعيارية للتوقيعات والأذونات وتعليمات المعاملات. وحوّل الاسم المستعار إلى حسابه عند حدود التطبيق. واحتفظ بمعرّف الحساب المعياري المستخدم في العملية.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- يعني خطأ التحليل أو البادئة عادةً أن العنوان رُمّز لملف تعريف شبكة آخر. وحّد الصيغة باستخدام `--profile taira`، وارفض القيم غير المتطابقة.
- تعني الاستجابة `404` لحساب أن الحساب غير موجود بعد. أكمل مطالبة الصنبور قبل إرسال عملية كتابة.
- تعني القيمة `total: 0` من البحث العكسي أنه لا يوجد اسم مستعار ظاهر مرتبط؛ ولا تعني فشل البحث عن الحساب.
- `401` أو `403` من مسار مستعار يشير إلى مساحة بيانات مقيدة أو إذن حل دقيق غير كافٍ. لا تستخدم البحث بالبادئة الواسعة كخطة بديلة.
- لا تُقبل القيمة المقروءة `name@domain.dataspace` في كل موضع يتطلب معرّف I105 معياريًا. حوّلها إلى حسابها أولًا.
- إذا نجح تسجيل حساب محليًا لكن Taira رفضته، فالفرق في التصريح. احصل على `CanRegisterAccount`؛ ولا تغيّر معرّف الحساب لتجاوز التحقق.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [تنفيذ العناوين المعيارية للحسابات عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- [اختبارات التحقق الأولية لنقاط نهاية الحسابات في Torii](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) و[اختبارات مسارات الأسماء المستعارة](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs) عند نسخة الشيفرة المصدرية المثبتة
- [الحسابات](/ar/blockchain/accounts.md)
- [الأسماء المستعارة في نموذج البيانات](/ar/blockchain/data-model.md#aliases)
- [اصطلاحات التسمية](/ar/reference/naming.md)
- [رموز الأذونات](/ar/reference/permissions.md)
