---
translation_locale: ar
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# تعليمات Iroha الخاصة {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

عندما تحدثنا عن [طريقة عمل Iroha](/ar/blockchain/iroha-explained)، قلنا إن تعليمات Iroha الخاصة (ISI) تغيّر حالة العالم. وتغيّرها العقود الذكية بالتعليمات نفسها. وإذا قرأت الأدلة الخاصة باللغات في هذا الدرس التعليمي، فقد رأيت بالفعل تعليمتين: `Register<Account>` و`Mint<Quantity, Asset>`.

تشرح هذه الصفحة التعليمات التي تستخدمها معظم التطبيقات. ويسرد [مرجع التعليمات](/ar/reference/instructions.md) كل التعليمات ويبيّن أيّها تقبله الشبكة افتراضيًا.

| التعليمة | الوصف |
| --------------------------------------------------------- | ------------------------------------------------ |
| [التسجيل وإلغاء التسجيل](#un-register) | إعطاء معرّف لكيان جديد على سلسلة الكتل. |
| [Mint/Burn](#mint-burn) | سكّ الأصول العددية أو تكرارات المحفزات أو حرقها. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | تحديث البيانات الوصفية لكائنات سلسلة الكتل. |
| [SetParameter](#setparameter) | ضبط معلمة على مستوى السلسلة. |
| [Grant/Revoke](#grant-revoke) | منح الأذونات والأدوار أو سحبها. |
| [Transfer](#transfer) | نقل الملكية أو قيمة الأصول. |
| [الضمان المدمج وأقفال الأصول](#native-escrow-and-asset-locks) | قفل الأصول العددية في الحفظ الأمين للبروتوكول. |
| [التعليمات المالية](#financial-instructions) | تسوية الصفقات، وإدارة السندات واتفاقيات إعادة الشراء، وتعيين الحدود. |
| [التسوية الخاصة الذرية](#atomic-private-settlement) | إدارة التجمعات السرية والحزم الذرية. |
| [ExecuteTrigger](#executetrigger) | تنفيذ المحفزات. |
| [Log/Custom/Upgrade](#other-instructions) | تسجيل سلوك بيئة التشغيل أو توسيعه أو ترقيته. |

لنبدأ بملخص عن تعليمات Iroha الخاصة: الكائنات التي يمكن استدعاء كل تعليمة لها، والتعليمات المتاحة لكل كائن.

## ملخص {#summary}

لكل تعليمة قائمة بالكائنات التي يمكن تشغيلها عليها. فمثلًا، تشمل صيغ النقل كائنات دفتر الأستاذ القابلة للامتلاك والأصول العددية، بينما يشمل السكّ الأصول العددية وتكرارات المحفزات.

تتطلب بعض التعليمات تحديد وجهة. فإذا نقلت أصولًا مثلًا، فعليك دائمًا تحديد الحساب الذي تنقلها إليه. أما عندما تسجّل شيئًا، فكل ما تحتاج إليه هو الكائن الذي تريد تسجيله.

| التعليمة | الكائنات | الوجهة |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | الإعداد العادي للنطاقات، وللأسماء المستعارة لمساحات البيانات، وللأسماء المستعارة للحسابات | |
| [التسجيل وإلغاء التسجيل](#un-register) | الحسابات، وتعريفات الأصول، ورموز NFT، والأدوار، والمحفزات، والنظراء؛ وإزالة النطاقات | |
| [Mint/Burn](#mint-burn) | الأصول العددية، وتكرارات المحفزات | الحسابات أو المحفزات |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | الكائنات التي لها [بيانات وصفية](./metadata.md): النطاقات، والحسابات، وتعريفات الأصول، ورموز NFT، وأصول RWA، والمحفزات | |
| [SetParameter](#setparameter) | معلمات السلسلة | |
| [Grant/Revoke](#grant-revoke) | [الأدوار، ورموز الأذونات](/ar/blockchain/permissions.md) | الحسابات أو الأدوار |
| [Transfer](#transfer) | النطاقات، وتعريفات الأصول، والأصول العددية، ورموز NFT | الحسابات |
| [الضمان المدمج وأقفال الأصول](#native-escrow-and-asset-locks) | ضمانات الأصول العددية، وأقفال الأصول، والضمانات المشروطة | المشترون أو الوجهات أو حصص تقسيم النزاع |
| [التعليمات المالية](#financial-instructions) | أجزاء التسوية، والسندات، واتفاقيات إعادة الشراء، وضوابط نقل الأصول | الحسابات |
| [التسوية الخاصة الذرية](#atomic-private-settlement) | المجمّعات السرّية المحددة بمسار توجيه، وتدوير السياسات، والحزم النهائية، وعلامات الإلغاء | |
| [ExecuteTrigger](#executetrigger) | المحفزات | |
| [Log/Custom/Upgrade](#other-instructions) | سجلات التشغيل، والحمولات الخاصة بوحدة التنفيذ، وترقيات وحدة التنفيذ | |

توجد أيضًا طريقة أخرى للنظر إلى ISI، وهي حسب كائن دفتر الأستاذ الذي تمسّه:

| الهدف | التعليمات |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| الحساب | تسجيل الحسابات وإلغاء تسجيلها، واستلام الأصول، وتحديث البيانات الوصفية للحساب، ومنح الأذونات والأدوار وسحبها |
| النطاق | ضمان إعداد النطاق، وإلغاء تسجيل النطاقات، ونقل ملكية النطاق، وتحديث البيانات الوصفية للنطاق |
| تعريف الأصل | تسجيل التعريفات وإلغاء تسجيلها، ونقل الملكية، وتحديث البيانات الوصفية |
| الأصل | سكّ كمية عددية وحرقها، ونقل كمية عددية |
| الضمان | فتح سجلات الحفظ الأمين المدمجة، أو قبولها، أو تعليم الدفع بأنه أُرسل، أو الإفراج عنها، أو إلغاؤها، أو فتح نزاع بشأنها، أو حلّه، أو تقديم إفادة عنها، أو السحب منها، أو إنهاء صلاحيتها |
| NFT | تسجيل رموز NFT وإلغاء تسجيلها، ونقل الملكية، وتحديث البيانات الوصفية |
| RWA | تسجيل الوحدات، ونقل الكمية، والاحتجاز وإنهاء الاحتجاز، والتجميد وفك التجميد، والاسترداد، والدمج، وتحديث البيانات الوصفية والضوابط |
| المحفز | التسجيل وإلغاء التسجيل، وسكّ تكرارات المحفز وحرقها، وتنفيذ المحفز، وتحديث البيانات الوصفية للمحفز |
| العالم | تسجيل النظراء والأدوار وإلغاء تسجيلهم، وضبط المعلمات، وترقية وحدة التنفيذ |

## أمثلة CLI {#cli-examples}

تستخدم الأمثلة في هذه الصفحة الملف التنفيذي `iroha` وإعدادات العميل الخاصة بـ [شبكة محلية](/ar/get-started/launch-iroha.md):

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

يحتاج كل أمر يرسل معاملة إلى `--fee-payer`. والقيمة `authority` تعني أن الحساب الموقّع يدفع الرسوم. استبدل العناصر النائبة أدناه بقيم من شبكتك:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

لتشغيل الأمثلة على شبكة الاختبار العامة Taira، استخدم إعدادات عميل خاصة بـ Taira واحصل أولًا على رصيد من XOR للاختبار. راجع [الحصول على XOR للاختبار على Taira](/ar/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

## EnsureAlias {#ensurealias}

تنشئ `EnsureAlias` النطاقات وعقود إيجارها في Sora Name Service (SNS). وهي تربط بطريقة تصريحية مساحة البيانات والمالك ومدة الإيجار وقيد التقدير بالضبط، ثم تنشئ كل الحالة المطلوبة أو تصلحها بصورة ذرية. استخدم نقطة النهاية `POST /v1/aliases/setup/plan` التي تتطلب المصادقة أو سير العمل المقابل في CLI:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

لا يحتوي القصد والخطة على أي أسرار، لكن خطوة التطبيق توقّع معاملة عادية وترسلها بالحساب المضبوط في الإعدادات. وترتبط الخطة بشبكتها وحساب تفويضها ومرجع الحالة الحية وموعدها النهائي، فلا تُعد استخدامها أبدًا على شبكة أخرى.

## التسجيل وإلغاء التسجيل {#un-register}

التسجيل وإلغاء التسجيل هما التعليمتان المستخدمتان لإعطاء معرّف لكيان جديد على سلسلة الكتل.

كل ما يمكن تسجيله هو `Registrable` و`Identifiable` معًا، لكن ليس كل ما هو `Identifiable` يكون `Registrable`. وتُسجَّل معظم الأشياء مباشرةً، لكن تمثيلها على سلسلة الكتل يحتوي في بعض الحالات على بيانات أكثر بكثير. ولأسباب تتعلق بالأمان والأداء، نستخدم دوال بناء لهياكل البيانات هذه (مثل `NewAccount`)، ولتسجيل النظراء تعليمة مخصصة تتضمن إثبات الحيازة. وكقاعدة عامة، كل ما يمكن تسجيله يمكن أيضًا إلغاء تسجيله، لكنها ليست قاعدة مطلقة.

يمكنك تسجيل الحسابات وتعريفات الأصول ورموز NFT والنظراء والأدوار والمحفزات. ويستخدم إعداد النطاقات `EnsureAlias`؛ أما الحمولة الخام `Register::Domain` فمحجوزة لكتلة التكوين والتهيئة الأولى. ويستخدم تسجيل النظراء `RegisterPeerWithPop` التي تحمل إثبات حيازة لمفتاح النظير. راجع [اصطلاحات التسمية](/ar/reference/naming.md) لدينا لمعرفة القيود المفروضة على أسماء الكيانات.

تُنشأ وحدات RWA عبر التعليمة المخصصة `RegisterRwa`. ولا توجد تعليمة `UnregisterRwa`؛ استخدم `RedeemRwa` لإخراج الكمية الممثَّلة من التداول. ترفض وحدة التنفيذ الافتراضية تعليمات RWA، لذلك يجب أن تثبّت الشبكة وحدة تنفيذ تقبلها. راجع [أصول العالم الحقيقي](/ar/blockchain/rwas.md).

::: info

يستطيع أي حساب مسجّل أن يسجّل حسابًا آخر. ويمكن أن ينشئ Iroha حسابًا أيضًا عندما يستلم أصلًا لأول مرة. وتحدد سياسة قبول الحسابات في الشبكة ما إذا كان ذلك يحدث، وعدد الحسابات التي يمكن أن تنشئها معاملة واحدة، والرسوم المطبّقة. راجع [الحسابات](/ar/blockchain/accounts.md).

:::

::: info

لإضافة نظير لم يكن ضمن مجموعة النظراء الموثوق بهم الأصلية، سجّله.

:::

استخدم دليلًا خاصًا بلغتك لتسجيل كائنات سلسلة الكتل:

| اللغة | الدليل |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | استخدم [Iroha CLI](/ar/get-started/operate-iroha-via-cli.md) لإعداد النطاقات وتسجيل الحسابات والأصول. |
| Rust | استخدم [درس Rust التعليمي](/ar/guide/tutorials/rust.md). |
| Kotlin/Java | استخدم [درس Kotlin/Java التعليمي](/ar/guide/tutorials/kotlin-java.md). |
| Python | استخدم [درس Python التعليمي](/ar/guide/tutorials/python.md). |
| JavaScript/TypeScript | استخدم [درس JavaScript/TypeScript التعليمي](/ar/guide/tutorials/javascript.md). |

ضع خطة إعداد نطاق عادي وطبّقها، ثم ألغِ تسجيل النطاق عندما لا تعود هناك حاجة إليه:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

تسجيل الحسابات وإلغاء تسجيلها. لإلغاء تسجيل `BOB`، يحتاج الموقّع إلى `CanUnregisterAccount` لذلك الحساب، ويستطيع `BOB` منحه إياه؛ راجع [التسجيل والأذونات](/ar/blockchain/accounts.md#registration-and-permissions):

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

تسجيل تعريفات الأصول وإلغاء تسجيلها. لا يستطيع تسجيل تعريف في نطاق إلا مالك ذلك النطاق:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

سجّل رموز NFT وألغِ تسجيلها. يقرأ تسجيل NFT محتواه بصيغة JSON من الإدخال القياسي:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

سجّل الأدوار وألغِ تسجيلها:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

تسجيل المحفزات وإلغاء تسجيلها. يحتاج تسجيل المحفز إما إلى بايت كود IVM مصرَّف وإما إلى قائمة تعليمات متسلسلة. ينشئ هذا المثال تعليمة `Log` باستخدام CLI ويمررها عبر الأنابيب إلى أمر تسجيل المحفز. ويعمل المحفز كل ساعة، 24 مرة:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

تسجيل النظراء وإلغاء تسجيلهم. يحتاج الموقّع إلى `CanManagePeers`، ولا يمكن منحه إلا في كتلة التكوين؛ والشبكة المحلية المولّدة لا تتضمنه. ولّد مفتاح BLS وإثبات الحيازة PoP باستخدام `kagami` إن لم يكونا لديك:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## السكّ والحرق {#mint-burn}

يمكن أن يشير السكّ والحرق إلى الأصول العددية وإلى المحفزات ذات عدد التكرارات المحدود. ويحدد تعريف الأصل عدد المرات التي يمكن فيها سكّ أصله: بلا حد، أو مرة واحدة، أو عددًا ثابتًا من المرات، أو لا يمكن سكّه إطلاقًا.

يستطيع مالك تعريف الأصل أن يسكّ لأي حساب، وكذلك أي حساب يحمل [إذن سكّ](/ar/reference/permissions.md). ويستطيع حرقَ الرصيد الحسابُ الذي يملكه، أو مالك التعريف، أو حساب لديه إذن حرق. كميات الأصول غير سالبة، لذلك لا يمكن أن تملك `$-1.0` من أصل، ولا أن تحرق كمية سالبة فتحصل على سكّ.

استخدم دليلًا خاصًا بلغتك لسكّ أصول سلسلة الكتل:

- [CLI](/ar/get-started/operate-iroha-via-cli.md)
- [Rust](/ar/guide/tutorials/rust.md)
- [Kotlin/Java](/ar/guide/tutorials/kotlin-java.md)
- [Python](/ar/guide/tutorials/python.md)
- [JavaScript/TypeScript](/ar/guide/tutorials/javascript.md)

فيما يلي أمثلة على حرق الأصول:

- [CLI](/ar/get-started/operate-iroha-via-cli.md)
- [Rust](/ar/guide/tutorials/rust.md)

سُكّ الأصول العددية واحرقها:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

سُكّ تكرارات المحفزات واحرقها:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## النقل {#transfer}

تنقل عمليات النقل الملكية أو القيمة بين الحسابات. وتشمل صيغ النقل العامة النطاقات وتعريفات الأصول والأصول العددية ورموز NFT. أما نقل كميات RWA فيستخدم التعليمتين المخصصتين `TransferRwa` و`ForceTransferRwa` الموضحتين في [أصول العالم الحقيقي](/ar/blockchain/rwas.md).

يستطيع الحساب نقل أرصدته الخاصة. أما لنقل رصيد يملكه حساب آخر فيحتاج إلى [إذن نقل](/ar/reference/permissions.md). راجع مثالًا على طريقة نقل الأصول باستخدام [CLI](/ar/get-started/operate-iroha-via-cli.md) أو [Rust](/ar/guide/tutorials/rust.md).

انقل الأصول العددية:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

انقل ملكية النطاقات وتعريفات الأصول ورموز NFT:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## الضمان المدمج وأقفال الأصول {#native-escrow-and-asset-locks}

تقفل تعليمات الضمان المدمج الأصول العددية في حفظ أمين يديره البروتوكول في دفتر الأستاذ. وتُستخدم للتسوية على طريقة الأسواق، وأقفال الأصول العامة، والمدفوعات المشروطة.

يستخدم ضمان الأسواق `OpenAssetEscrow` و`AcceptAssetEscrow` و`MarkEscrowPaymentSent` و`ReleaseAssetEscrow` و`CancelAssetEscrow` و`OpenEscrowDispute` و`ResolveEscrowDispute`. وتستخدم أقفال الأصول العامة `OpenAssetLock` و`DrawdownAssetLock` و`CancelAssetLock` و`ExpireAssetLock`. ويستخدم الضمان المشروط `OpenConditionalEscrow` و`AttestEscrowCondition` و`ExpireConditionalEscrow`.

لا توجد في CLI أوامر محددة الأنواع لتعليمات ISI هذه. استخدم أدوات البناء محددة الأنواع في SDK أو حمولات التعليمات المتسلسلة، وراجع [الضمان المدمج للأصول](/ar/blockchain/escrow.md) لمعرفة تفاصيل دورة الحياة والأذونات والاستعلامات والأحداث وأمثلة Rust.

## التعليمات المالية {#financial-instructions}

يوفّر Iroha تعليمات مدمجة لسير العمل المالي الشائع:

- تبادل `DvpIsi` و`PvpIsi` و`SettleAtomic` عدة أرصدة في خطوة واحدة: إما أن تنتقل كل الأجزاء وإما ألا ينتقل أي منها.
- تفتح `RepoIsi` والتعليمات المرافقة لها اتفاقيات إعادة الشراء وتتحقق منها وتغلقها.
- تصدر `RegisterBond` والتعليمات المرافقة لها سندًا وتدفع كوبوناته وقيمة استرداده.
- تتيح `SetAssetTransferAvailability` و`SetAssetTransferControl` و`SetAssetHoldingLimit` لجهة إصدار الأصل أن توقف تحويلات حساب مؤقتًا، أو أن تضع حدًا أقصى لمبلغه الصادر في اليوم أو الأسبوع أو الشهر، أو حدًا أقصى لرصيده.

راجع [الأدوات المالية](/ar/blockchain/financial-instruments.md) لمعرفة دورة حياة كل منها وقواعد التصريح بها.

## التسوية الخاصة الذرية {#atomic-private-settlement}

عائلة تعليمات التسوية الخاصة الذرية الخاضعة للحوكمة منفصلة عن بروتوكول AMX المدمج الشفاف. تنشئ `ActivatePrivateSettlementPoolV1` مجمّعًا سرّيًا واحدًا محصورًا في مسار توجيه واحد، انطلاقًا من عرض حوكمة حُجبت تفاصيله ومن التزامات منشأ معيارية. وتقفل `RegisterAtomicPrivateSettlementPrepareV1` الحالة التي تستخدمها الحزمة المُعدّة قبل أن تصوّت اللجان على اعتمادها. وتطبّق `FinalizeAtomicPrivateSettlementV1` بصورة ذرية حزمة كاملة واحدة صدّقتها اللجان، بينما لا تنشر `AbortAtomicPrivateSettlementV1` إلا علامة الإنهاء العلنية التي صرّح بها الراعي.

يقتصر استخدام `RotatePrivateSettlementPoolPolicyV1` على حوكمة الخصوصية. وهي تتطلب الملخص التشفيري الحالي للحوكمة بالضبط، وتحافظ على مسار التوجيه والمجمّع والالتزام التشفيري الرابط للأصل والطرف الأحدث للحالة ومجموعات منع الإعادة والإيصالات المُنهاة، وترفع رقم النسخة العلنية بمقدار واحد، وتستخدم حقبة أحدث لمفاتيح المراجعين. يصبح التدوير فعالًا عند ارتفاع إدراجه، ولا يمكن أن يشترك في ذلك الارتفاع مع إيصال لمسار التوجيه والمجمّع نفسيهما. ويُبقي تسلسل النسخ العلنية الإيصالات المُنهاة قبل التدوير صالحة بعد إعادة التشغيل، وتُرفض إعادة الإرسال المطابقة لأي إيصال منها دون تغيير الحالة. ويُرفض التدوير ما دامت حزمة مُعدّة مسجّلة في المجمّع. ويجب على المشغّلين الاحتفاظ بمفاتيح فك التشفير القديمة للكبسولات المخزّنة، أو إخضاع إعادة تغليف الكبسولات للحوكمة واختبارها قبل إتلاف تلك المفاتيح.

لا يفعل هذا المسار شيئًا إلى أن تفعّل الحوكمة مجمّع تسوية في كل مساحة بيانات، وهو غير مؤهل لبيئة الإنتاج. راجع [تنفيذ التسوية الخاصة الذرية بين مساحات البيانات](/ar/get-started/atomic-private-settlement) لمعرفة متطلبات الإعدادات والتفويض والمراجعة والاستعادة والإصدار.

## المنح والسحب {#grant-revoke}

تُستخدم تعليمات المنح والسحب مع [أذونات الحسابات وأدوارها](permissions.md).

تمنح `Grant` حسابًا إما إذنًا واحدًا وإما مجموعة أذونات («دورًا»). ويبقى المنح ساريًا إلى أن تزيله تعليمة `Revoke`، أو إلى أن يُلغى تسجيل الكائن الذي يسمّيه الإذن. امنح الأذونات بحذر.

امنح حسابًا دورًا واسحبه منه:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

امنح رموز الأذونات واسحبها. تقرأ أوامر الأذونات كائن إذن من الإدخال القياسي:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

امنح دورًا أذونات واسحبها منه:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

تحدّث هذه التعليمات [البيانات الوصفية](/ar/blockchain/metadata.md) للكائنات. استخدم `SetKeyValue` لإدراج إدخال في البيانات الوصفية أو استبداله، و`RemoveKeyValue` لحذف إدخال.

تقرأ أوامر `set` للبيانات الوصفية قيمة JSON من الإدخال القياسي:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

يتوفر النمط نفسه للحسابات وتعريفات الأصول ورموز NFT وأصول RWA والمحفزات:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

تغيّر `SetParameter` المعلمات على مستوى السلسلة التي يوفّرها نموذج البيانات ووحدة التنفيذ النشطان.

عيّن معلمة بتمرير كائن JSON واحد للمعلمة عبر الإدخال القياسي. يسمّي الكائن مجموعة المعلمات ومعلمة واحدة فيها. يحدّ هذا المثال الكتلة بـ 512 معاملة:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

تُستخدم هذه التعليمة لتنفيذ [المحفزات](./triggers.md).

لا يمكن بهذه الطريقة تنفيذ إلا المحفز الذي يعمل بالاستدعاء، أي الذي له عامل التصفية `ExecuteTrigger`. ويمكنك تمرير كائن JSON بوصفه وسائط:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## تعليمات أخرى {#other-instructions}

يوفّر Iroha أيضًا تعليمات أدنى مستوى للتكامل مع بيئة التشغيل ووحدة التنفيذ:

- `Log`: تُصدر إدخالًا في سجل التشغيل أثناء التنفيذ
- `CustomInstruction`: تحمل حمولات JSON خاصة بوحدة التنفيذ. ولا تقبل وحدة التنفيذ الافتراضية إلا حمولات تعدد التوقيعات الخاصة بها.
- `Upgrade`: تثبّت [وحدة تنفيذ](/ar/blockchain/permissions.md#runtime-validators) مصرَّفة إلى بايت كود IVM. ويحتاج الحساب إلى `CanUpgradeExecutor`.

أرسل تعليمة `Log` باستخدام أداة ping المساعدة:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

أرسل تعليمة مخصصة لوحدة تنفيذ ثبّتّها في صورة `InstructionBox` متسلسلة. شكل الحمولة خاص بوحدة التنفيذ، لذلك ولّد التعليمة باستخدام SDK المطابقة أو أدوات وحدة التنفيذ:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

رقِّ وحدة التنفيذ من ملف بايت كود مصرَّف لـ IVM:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
