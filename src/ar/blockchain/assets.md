---
translation_locale: ar
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# الأصول {#assets}

الأصل في Iroha رصيد عددي يحمله حساب. ويشير كل رصيد فعلي إلى `AssetDefinition`، ويصف التعريف كيف يمكن تسمية ذلك الأصل وسكّه وعرضه وتقسيمه.

## تعريف الأصل {#asset-definition}

يحتوي `AssetDefinition` على:

- `id`: العنوان المعياري لتعريف الأصل
- `name`: اسم عرض مقروء
- `description`: وصف مقروء اختياري
- `alias`: اسم مستعار اختياري بالصيغة `<name>#<domain>.<dataspace>` أو `<name>#<dataspace>`
- `spec`: الدقة العددية للأرصدة وقيودها
- `mintable`: سياسة قابلية السكّ
- `logo`: عنوان URI اختياري من `SoraFS`
- `metadata`: بيانات وصفية حرة على شكل مفاتيح وقيم
- `balance_scope_policy`: يحدد ما إذا كانت الأرصدة شاملة أو مقيّدة بمساحة بيانات
- `owning_domain`: النطاق الذي ينتمي إليه التعريف، إن وُجد
- `owned_by`: الحساب الذي سجّل التعريف أو يملكه
- `total_quantity`: إجمالي الكمية الصادرة
- `confidential_policy`: سياسة عمليات الأصول المحجوبة

معرّفات تعريفات الأصول عناوين معيارية معتمة. وعندما يُنشأ تعريف من نطاق واسم، يستطيع Iroha الاحتفاظ بصورة النطاق والاسم هذه لواجهات UX والاستعلامات، لكن الصيغة النصية المعيارية هي العنوان المولَّد.

## رصيد الأصل {#asset-balance}

يحتوي `Asset` على:

- `id`: معرّف `AssetId` يجمع بين تعريف الأصل والحساب الحائز ومجال رصيد اختياري
- `value`: رصيد من نوع `Quantity`، ولا يمكن أن يكون سالبًا

حساب المالك معياري ولا يتضمن نطاقًا. ويمكن إظهار تعريف الأصل ضمن نطاق مؤهّل باسم مساحة البيانات، مثل `payments.universal`.

يمتلك الحساب الذي يسجّل تعريف الأصل هذا التعريف في البداية. عند إنشاء كتلة التأسيس، أسند ملكية التعريف إلى الخزانة وملكية النطاق إلى أمين حفظ. تحتفظ الخزانة بصلاحية الإصدار بعد التأسيس. ولا يمنح نقل ملكية النطاق حقّ سكّ وحدات من الأصل ولا ينقل أرصدة العملاء.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## قابلية السكّ {#mintability}

تدعم تعريفات الأصول أنماط قابلية السكّ التالية:

| النمط | المعنى |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | معروض مرن. يمكن سكّ الأصل وحرقه مرارًا. |
| `Once` | رمز ثابت المعروض. يمكن سكّه مرة واحدة ثم حرقه. |
| `Not` | رمز ثابت المعروض يمكن حرقه ولا يمكن سكّه مجددًا. |
| `Limited(n)` | تسمح السياسة بإصدار وحدات جديدة من الأصل في عدد محدود من العمليات الإضافية. |

استخدم `Infinitely` للأصول المرنة العادية، واستخدم `Once` أو `Limited(n)` للأصول ذات المعروض الثابت أو المحدود. ولا تستخدم `Not` سياسةً أولية ما لم يكن معروض الأصل محددًا من قبل.

## مجال الرصيد {#balance-scope}

تتحكم `balance_scope_policy` في كيفية تقسيم الأرصدة:

- `Global`: رصيد واحد لكل حساب وتعريف أصل
- `DataspaceRestricted`: يتم تقسيم الأرصدة حسب سياق مساحة البيانات

تفيد الأرصدة المقيّدة بمساحة بيانات عندما يُستخدم تعريف الأصل نفسه عبر عدة مساحات بيانات في SORA Nexus مع ضرورة بقاء الأرصدة معزولة.

## التجربة على Taira {#try-it-on-taira}

تعرض استدعاءات القراءة فقط هذه تعريفات أصول حقيقية على شبكة الاختبار العامة Taira:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

ابحث عن تعريف الأصل الحالي لرسوم XOR على Taira:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

ابحث عن التعريفات التي تحمل بيانات وصفية:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

الأمثلة الثلاثة كلها عمليات قراءة. لإصدار الأصول أو حرقها أو نقلها على Taira، استخدم حسابًا ممولًا من خدمة التمويل التجريبي والتدفق المحكوم بالتحققات في [التطوير على SORA Nexus باستخدام Taira وMinamoto](/ar/get-started/sora-nexus-dataspaces.md).

لتجربة مثال أصول يدفع الرسوم على Taira، موّل الموقّع أولًا باتباع تدفق خدمة التمويل التجريبي ذي مرحلة الإعداد في [الحصول على XOR التجريبي على Taira](/ar/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira). ثم مرّر `--fee-payer authority` إلى أوامر `ledger asset mint` و`ledger asset burn` و`ledger asset transfer`؛ تعرض CLI الرسوم الدقيقة بعملة رسوم Taira قبل التوقيع:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## التعليمات {#instructions}

يمكن تسجيل الأصول وسكّها وحرقها ونقلها باستخدام تعليمات Iroha الخاصة:

- [`Register` و`Unregister`](/ar/blockchain/instructions.md#un-register)
- [`Mint` و`Burn`](/ar/blockchain/instructions.md#mint-burn)
- [`Transfer`](/ar/blockchain/instructions.md#transfer)
- [`SetKeyValue` و`RemoveKeyValue`](/ar/blockchain/instructions.md#setkeyvalue-removekeyvalue)

تنطبق هذه القواعد افتراضيًا:

| الإجراء | من يستطيع تنفيذه | رموز الإذن للحسابات الأخرى |
| --- | --- | --- |
| تسجيل تعريف في نطاق | مالك النطاق | لا شيء |
| السكّ | مالك التعريف | `CanMintAssetWithDefinition`، `CanMintAssetToAccount` |
| الحرق | حامل الرصيد أو مالك التعريف | `CanBurnAsset`، `CanBurnAssetWithDefinition` |
| نقل رصيد | حامل الرصيد | `CanTransferAsset`، `CanTransferAssetWithDefinition` |

يستطيع مالك التعريف أيضًا تقييد الحسابات: منع عمليات النقل، أو وضع حد أقصى للمبلغ الصادر خلال فترة، أو وضع حد أقصى للرصيد. راجع [ضوابط نقل الأصول](/ar/blockchain/financial-instruments.md#asset-transfer-controls).

انظر أيضًا:

- [دليل CLI](/ar/get-started/operate-iroha-via-cli.md)
- [درس Rust التعليمي](/ar/guide/tutorials/rust.md)
- [درس Python التعليمي](/ar/guide/tutorials/python.md)
- [درس JavaScript/TypeScript التعليمي](/ar/guide/tutorials/javascript.md)
- [نموذج البيانات](/ar/blockchain/data-model.md)
- [NFT](/ar/blockchain/nfts.md)
- [الضمان المدمج للأصول](/ar/blockchain/escrow.md)
- [الأدوات المالية](/ar/blockchain/financial-instruments.md)
