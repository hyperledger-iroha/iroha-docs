---
translation_locale: ar
translation_source: /blockchain/assets.md
translation_source_hash: 2ed64cf36a3d8b4ba0fbe7523de6954ab76aac2f30f2632842430af44583defe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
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
- `balance_scope_policy`: هل الأرصدة عالمية أم مقيّدة بمساحة بيانات
- `owning_domain`: النطاق الذي ينتمي إليه التعريف، إن وُجد
- `owned_by`: الحساب الذي سجّل التعريف أو يملكه
- `total_quantity`: إجمالي الكمية الصادرة
- `confidential_policy`: سياسة عمليات الأصول المحجوبة

معرّفات تعريفات الأصول عناوين معيارية معتمة. وعندما يُنشأ تعريف من نطاق واسم، يستطيع Iroha الاحتفاظ بصورة النطاق والاسم هذه لواجهات UX والاستعلامات، لكن الصيغة النصية المعيارية هي العنوان المولَّد.

## رصيد الأصل {#asset-balance}

يحتوي `Asset` على:

- `id`: معرّف `AssetId` يجمع بين تعريف الأصل والحساب الحائز ومجال رصيد اختياري
- `value`: رصيد من نوع `Quantity`، ولا يمكن أن يكون سالبًا

الحساب الحائز معياري وبلا نطاق. أما تعريف الأصل فيمكن أن يظهر تحت نطاق مؤهل بمساحة بيانات، مثل `payments.universal`.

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
- `DataspaceRestricted`: تُقسَّم الأرصدة حسب سياق مساحة البيانات

تفيد الأرصدة المقيّدة بمساحة بيانات عندما يُستخدم تعريف الأصل نفسه في عدة مساحات بيانات في Nexus مع وجوب بقاء الأرصدة معزولة.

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

الأمثلة الثلاثة كلها قراءات. لسكّ الأصول أو حرقها أو نقلها على Taira، استخدم حسابًا ممولًا من الصنبور والتدفق المزوّد بالضوابط في [الاتصال بمساحات بيانات SORA Nexus](/ar/get-started/sora-nexus-dataspaces.md).

يحتاج كل أمر `ledger asset mint` و`burn` و`transfer` إلى دافع رسوم. استخدم `--fee-payer authority` للدفع من الحساب الموقّع.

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
