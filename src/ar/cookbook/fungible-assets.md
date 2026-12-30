---
translation_locale: ar
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# الأصول القابلة للاستبدال {#fungible-assets}

## النتيجة {#outcome}

أنشئ رمزك الخاص. افحص تعريفات الأصول الحالية على Taira، ثم سجّل أصلًا واسكّه وانقله واحرقه على شبكة محلية مولّدة، وتحقق من الأرصدة. وتستخدم الوصفة معرّفات معيارية لتعريفات الأصول بترميز Base58 من دون بادئة، وأسماء مستعارة مؤهَّلة بالنطاق، ومعرّفات حسابات بصيغة I105 بلا نطاق، ودفعًا صريحًا للرسوم.

## المتطلبات المسبقة {#prerequisites}

- `curl` و`jq` وNode.js 24، والإصدارات الحالية من الملفات التنفيذية `iroha` و`kagami` و`musubi`.
- وصول إلى Taira للقراءة فقط.
- لخطوات الكتابة، شبكة محلية مولّدة من [تشغيل Iroha](/ar/get-started/launch-iroha.md)، مع `./localnet/client.toml` وTorii على `http://127.0.0.1:8080`.

## الخطوات {#steps}

### 1. فحص تعريفات Taira من دون موقّع {#_1-inspect-taira-definitions-without-a-signer}

تعريفات الأصول تحمل معرف Base58 غامض، واسم عرض، وسياسة إصدار الأصول، والمقياس الرقمي، واسم مستعار اختياري، والمالك، والنطاق المالك أو مساحة البيانات المالكة (اختياري)، وسياسة الرصيد، والكمية الإجمالية. يشمل الرصيد الفعلي أيضًا حساب الحامل ونطاق مساحة البيانات الاختياري.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

شغّل صيغة JavaScript بالأمر `node taira-assets.mjs`. ومعرّفات الأصول العلنية قيم Base58 مجردة؛ أما القيمة المقروءة مثل `cookbook_credit#docs.universal` فهي اسم مستعار يدل على أحد هذه المعرّفات.

### 2. إعداد حساب التفويض المحلي والوجهة {#_2-prepare-the-local-authority-and-destination}

ينتمي كل تعريف أصل إلى نطاق يملكه منشئه. احصل على نطاق لحساب العميل المحلي:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

اشتق معرّف حساب العميل من مفتاحه العام، ثم أنشئ حسابًا ثانيًا يتلقى الأصل. ولا يُطبع أي مفتاح خاص.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

إذا سبق أن شغّلت وصفة أخرى على هذه الشبكة، فتخطَّ أوامر `musubi` و`kagami` و`account register` واضبط المتغيرات فقط.

### 3. تسجيل تعريف عددي {#_3-register-a-numeric-definition}

يتيح اسم مستعار مثل `cookbook_credit#docs.universal` استخدام اسم مقروء بدلًا من معرّف Base58. ويستطيع مالك النطاق أن يمنح نفسه إذن إدارة الأسماء المستعارة للأصول في ذلك النطاق:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

لا تقبل CLI قيمة `payload` إلا بصيغة [JSON المعيارية](/ar/blockchain/metadata.md#json-input-for-the-cli)، من دون مسافات.

سجّل التعريف. يسمح المقياس `2` بخانتين عشريتين؛ ويُبقي عدم وضع `--mint-once` على السياسة الافتراضية `Infinitely`.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

المعرّف مثال لشبكة خاصة. ويحتاج التعريف على Taira إلى معرّف خاص به وإلى نطاق يستأجره حسابك هناك. وفي Rust تشتق `AssetDefinitionId::derive_from_components(domain, name)` معرّفًا صالحًا من نطاقك واسم الأصل.

### 4. السكّ والنقل والحرق {#_4-mint-transfer-and-burn}

تختار جميع أوامر الكتابة حساب التفويض دافعًا للرسوم صراحةً. وتطلب CLI تقديرًا لرسوم المعاملة نفسها قبل التوقيع، وتنتظر النتيجة افتراضيًا.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

بعد الحرق، توقّع رصيد مصدر قدره `64.50`، ورصيد وجهة قدره `25.50`، وكمية إجمالية قدرها `90.00`.

::: warning حدود الأذونات

في Taira، استخدم `--fee-payer authority` لكل عملية كتابة؛ يعرض CLI تقدير سعر الرسوم الدقيق بأصل رسوم Taira قبل التوقيع. يتطلب التسجيل امتلاك النطاق `--domain` الخاص بالتعريف، ويحتاج الاسم المستعار أيضًا إلى `CanManageAssetDefinitionAlias`. يتطلب الإصدار امتلاك التعريف أو حيازة `CanMintAssetWithDefinition` أو `CanMintAssetToAccount`؛ وتتطلب عملية النقل والتدمير صلاحيةً على الرصيد المصدر. الحساب الممول من الشبكة الاختبارية ليس مُصدرًا تلقائيًا.

:::

## التحقق {#verify}

اقرأ الرصيدين المحددين كليهما ثم التعريف. وهذه الاستعلامات عن الحالة اللاحقة هي معيار النجاح؛ ولا يكفي إيصال الإرسال وحده. ويسرد الأمر الأخير كل حائز:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

ينبغي أن تقارن تحققات التطبيق القيم العددية بوصفها أعدادًا عشرية ثابتة الفاصلة، لا قيمًا ثنائية بفاصلة عائمة، وأن تتحقق من معرّف التعريف ومن الحساب معًا.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- المعرّف الذي يحتوي على `#` اسم مستعار أو قيمة حرفية لرصيد محدد، وليس معرّف تعريف أصل معياريًا. استخدم قيمة Base58 المجردة مع `--definition`، أو مرّر اسمًا مستعارًا مرتبطًا مع `--definition-alias`.
- تعني أخطاء `Scale` أن في الكمية خانات كسرية أكثر مما يسمح به التعريف.
- يعني الرفض بسبب `Mintability` أن السياسة `Once` أو `Not` أو `Limited(n)` استُنفدت أو أنها لا تسمح بالسكّ. لا تُعد كتابة السجل؛ واستخدم السياسة التي يعيدها استعلام التعريف.
- افتراضيًا، ينشئ النقل إلى معرّف حساب غير مسجّل ذلك الحساب. وتستطيع الشبكة تعطيل ذلك، لذا تسجّل الخطوة 2 حساب الوجهة أولًا.
- يعني `Can't register asset definition` أن الموقّع لا يملك النطاق المحدد في `--domain`. ويعني خطأ بشأن `CanManageAssetDefinitionAlias` أن منح إذن الاسم المستعار مفقود.
- يحدث رفض الرسوم قبل تنفيذ التعليمة. حدد الدافع وتحقق من رصيد XOR لديه.
- إذا كان التعريف المحلي الثابت موجودًا من تشغيل سابق، فشغّل شبكة محلية مولّدة جديدة أو تابع بحالته الحالية. ولا تضع أبدًا سلسلة عشوائية غير سليمة مكان معرّف Base58.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [اختبارات تكامل دورة حياة الأصول عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [أمثلة Rust لإنشاء الأصول عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [الأصول](/ar/blockchain/assets.md)
- [التعليمات](/ar/blockchain/instructions.md)
- [رموز الأذونات](/ar/reference/permissions.md)
- [JavaScript وTypeScript](/ar/guide/tutorials/javascript.md)
