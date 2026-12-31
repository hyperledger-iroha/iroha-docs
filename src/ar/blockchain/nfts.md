---
translation_locale: ar
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

رمز NFT في Iroha كائن فريد في دفتر الأستاذ له مالك واحد. استخدم رموز NFT عندما يحتاج سجل إلى هوية خاصة به وبيانات وصفية وأحداث لدورة الحياة وقواعد لنقل الملكية، ولا يحتاج إلى رصيد عددي.

بخلاف [الأصل](/ar/blockchain/assets.md) العددي، ليس لرمز NFT دقة ولا قابلية سكّ ولا كميات لكل حساب. ويوجد NFT ككائن مسجّل واحد، وتُتتبَّع الملكية على ذلك الكائن مباشرةً.

## البنية {#structure}

يحتوي `Nft` المسجّل على:

- `id`: معرّف من النوع `NftId`
- `content`: بيانات وصفية تصف رمز NFT
- `owned_by`: الحساب الذي يملك رمز NFT

الحقل `content` خريطة من النوع `Metadata`. أبقِه صغيرًا: خزّن فيه الحقول الوصفية أو المراجع الثابتة أو قيم التجزئة أو عناوين URI أو مسارات SoraFS. وخزّن المستندات الكبيرة أو الوسائط أو حالة التطبيق الكثيرة التغيّر خارج السلسلة، واحتفظ على NFT بمرجع قابل للتحقق فقط.

## التجربة على Taira {#try-it-on-taira}

تحقق مما إذا كانت على شبكة الاختبار العامة Taira سجلات NFT حاليًا:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

افحص مستند OpenAPI الحي بحثًا عن مسارات NFT التي توفّرها العقدة:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

مصفوفة `items` الفارغة استجابة صالحة على شبكة اختبار عامة. وهي تعني أنه لا توجد رموز NFT في الصفحة الحالية، لا أن تعليمات NFT غير متاحة.

## NFT هويات {#nft-ids}

يستخدم `NftId` الصيغة النصية التالية:

```text
name$domain
name$domain.dataspace
```

فمثلًا، يعرّف `badge$docs.universal` رمز NFT المسمّى `badge` في النطاق `docs.universal`. وإذا حُذفت مساحة البيانات، يستخدم المحلّل مساحة البيانات `universal`، فيُفسَّر `badge$docs` على أنه `badge$docs.universal`.

استخدم أسماء ثابتة لمعرّفات NFT. فالمعرّف هو هوية الكائن التي تستخدمها التعليمات والاستعلامات والأذونات وعوامل تصفية الأحداث والمراجع في التطبيقات.

## دورة الحياة {#lifecycle}

تستخدم عمليات دورة حياة NFT تعليمات Iroha الخاصة:

- تنشئ [`Register`](/ar/blockchain/instructions.md#un-register) رمز NFT مع `content` أولي. ويصبح الحساب الموقّع هو المالك.
- [`Unregister`](/ar/blockchain/instructions.md#un-register) تزيل رمز NFT.
- [`Transfer`](/ar/blockchain/instructions.md#transfer) تغيّر `owned_by`.
- [`SetKeyValue` و`RemoveKeyValue`](/ar/blockchain/instructions.md#setkeyvalue-removekeyvalue) تحدّثان البيانات الوصفية لرمز NFT.

## التجربة محليًا {#try-it-locally}

تفترض هذه الأمثلة أنك شغّلت شبكة محلية ولديك إعدادات العميل المولّدة من [دليل CLI](/ar/get-started/operate-iroha-via-cli.md). وتسمّي الأوامر التي ترسل معاملة دافعَ الرسوم باستخدام `--fee-payer authority`:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

لا تسجّل الشبكة المحلية المُولّدة أي نطاق تطبيق لعميلها. اضبط `NFT_DOMAIN` على نطاق يملكه حساب التوقيع أو يحمل إذن `CanRegisterNft` عليه. لإنشاء نطاق، استخدم سير العمل التصريحي `app alias setup plan` و`app alias setup apply` الموضح في [النطاقات](/ar/blockchain/domains.md#registration).

سجّل NFT. يقرأ التسجيل المحتوى الأولي بصيغة JSON من الإدخال القياسي:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

افحص رمز NFT مباشرة ثم اسرد جميع رموز NFT:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

أضف مفتاحًا إلى البيانات الوصفية واقرأ رمز NFT مرة أخرى:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

أزل مفتاح البيانات الوصفية:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

يمكنك نقل NFT اختياريًا. استخدم `ledger nft get` لقراءة المالك الحالي من `owned_by`، واستخدم `account list --all` للعثور على معرف حساب الوجهة.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

أزل رمز NFT التجريبي بعد انتهاء الشرح. ويستطيع مالك نطاق رمز NFT إزالته، حتى بعد نقله إلى حساب آخر:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## الاستعلامات والأحداث {#queries-and-events}

استخدم [`FindNfts`](/ar/reference/queries.md#assets-nfts-and-rwas) لسرد رموز NFT، و[`FindNftById`](/ar/reference/queries.md#assets-nfts-and-rwas) لقراءة رمز واحد، و[`FindNftsByAccountId`](/ar/reference/queries.md#assets-nfts-and-rwas) لسرد رموز NFT التي يملكها حساب.

يُصدر تسجيل NFT وحذفه ونقله وتحديث بياناته الوصفية أحداث بيانات خاصة بـ NFT. استخدم عامل تصفية أحداث البيانات `Nft` عند الاشتراك في تغييرات دفتر الأستاذ أو عند بناء محفزات تستجيب لأحداث دورة حياة NFT.

## الأذونات {#permissions}

يتحكم مالك النطاق في رموز NFT الموجودة فيه. ويستطيع مالك رمز NFT نقله، لكنه لا يستطيع تغيير محتواه أو إزالته دون رمز إذن:

| الإجراء | من يستطيع تنفيذه افتراضيًا | رمز الإذن لحساب آخر |
| --- | --- | --- |
| تسجيل رمز NFT | مالك النطاق | `CanRegisterNft` |
| إلغاء تسجيل رمز NFT | مالك النطاق | `CanUnregisterNft` |
| نقل رمز NFT | مالك رمز NFT أو مالك النطاق | `CanTransferNft` |
| تغيير محتوى رمز NFT | مالك النطاق | `CanModifyNftMetadata` |

تفرض [وحدة التنفيذ](/ar/blockchain/permissions.md#runtime-validators) في الشبكة هذه القواعد، لذلك تستطيع الشبكة تخصيص التصريح بترقيتها. راجع [رموز الأذونات](/ar/reference/permissions.md) للاطلاع على القائمة الافتراضية.

## بيع رموز NFT {#selling-nfts}

لا يحصّل النقل العادي ثمنًا. ويتضمن نموذج البيانات أيضًا بيعًا بسعر ثابت: يعرض البائع رمز NFT بسعر محدد، ويدفع المشتري ويستلمه في خطوة واحدة. وترفض وحدة التنفيذ الافتراضية هذه التعليمات. راجع [عروض NFT](/ar/blockchain/financial-instruments.md#nft-offers).

## اختيار رموز NFT {#choosing-nfts}

استخدم NFT للسجلات التي يهم فيها التفرد والملكية:

- الشهادات والشارات والتراخيص والإفادات
- سجلات العضوية أو الوصول
- سجلات التطبيقات المرتبطة بهوية أو المملوكة لحساب
- المراجع إلى وسائط أو مستندات أو ملفات بيان خارج السلسلة

استخدم أصلًا عدديًا للأرصدة القابلة للاستبدال، واستخدم [البيانات الوصفية](/ar/blockchain/metadata.md) العادية عندما لا تكون البيانات إلا سمة صغيرة لكائن موجود في دفتر الأستاذ.

انظر أيضًا:

- [الأصول](/ar/blockchain/assets.md)
- [البيانات الوصفية](/ar/blockchain/metadata.md)
- [التعليمات](/ar/blockchain/instructions.md)
- [الاستعلامات](/ar/blockchain/queries.md)
