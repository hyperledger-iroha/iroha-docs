---
translation_locale: ur
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# Iroha کی خصوصی انسٹرکشنز {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

[Iroha کیسے کام کرتا ہے](/ur/blockchain/iroha-explained) میں ہم نے بتایا تھا کہ Iroha کی خصوصی انسٹرکشنز (ISI) ورلڈ اسٹیٹ کو بدلتی ہیں۔ اسمارٹ کنٹریکٹس بھی اسے انہی انسٹرکشنز کے ذریعے بدلتے ہیں۔ اگر آپ نے اس ٹیوٹوریل میں مخصوص زبانوں کے رہنما پڑھے ہیں تو آپ چند انسٹرکشنز پہلے ہی دیکھ چکے ہیں: `Register<Account>` اور `Mint<Quantity, Asset>`۔

یہ صفحہ ان انسٹرکشنز کی وضاحت کرتا ہے جو زیادہ تر ایپلیکیشنز استعمال کرتی ہیں۔ [انسٹرکشنز کا حوالہ](/ur/reference/instructions.md) ہر انسٹرکشن درج کرتا ہے اور بتاتا ہے کہ نیٹ ورک ڈیفالٹ کے طور پر کون سی انسٹرکشنز قبول کرتا ہے۔

| انسٹرکشن | وضاحت |
| --------------------------------------------------------- | ------------------------------------------------ |
| [رجسٹر کرنا اور رجسٹریشن ختم کرنا](#un-register) | بلاک چین پر کسی نئی انٹیٹی کو آئی ڈی دیں۔ |
| [Mint/Burn](#mint-burn) | عددی اثاثے یا ٹرگر کی تکراریں جاری یا تلف کریں۔ |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | بلاک چین آبجیکٹ کا میٹا ڈیٹا اپ ڈیٹ کریں۔ |
| [SetParameter](#setparameter) | پوری چین کا کوئی پیرامیٹر مقرر کریں۔ |
| [Grant/Revoke](#grant-revoke) | اجازتیں اور کردار دیں یا واپس لیں۔ |
| [Transfer](#transfer) | ملکیت یا اثاثے کی مالیت منتقل کریں۔ |
| [بلٹ اِن ایسکرو اور اثاثوں کے لاکس](#native-escrow-and-asset-locks) | عددی اثاثے پروٹوکول کی تحویل میں لاک کریں۔ |
| [مالیاتی انسٹرکشنز](#financial-instructions) | تجارتی سودوں کا تصفیہ کریں، بانڈز اور ریپو چلائیں، حدود مقرر کریں۔ |
| [اٹامک نجی تصفیہ](#atomic-private-settlement) | رازدارانہ پولز اور اٹامک بنڈلز کو گورننس کے تحت چلائیں۔ |
| [ExecuteTrigger](#executetrigger) | ٹرگرز چلائیں۔ |
| [Log/Custom/Upgrade](#other-instructions) | لاگ لکھیں، رن ٹائم کے رویے میں توسیع کریں یا اسے اپ گریڈ کریں۔ |

آئیے Iroha کی خصوصی انسٹرکشنز کے خلاصے سے آغاز کرتے ہیں: ہر انسٹرکشن کن آبجیکٹس کے لیے کال کی جا سکتی ہے، اور ہر آبجیکٹ کے لیے کون سی انسٹرکشنز دستیاب ہیں۔

## خلاصہ {#summary}

ہر انسٹرکشن کے ساتھ ان آبجیکٹس کی فہرست ہے جن پر اسے چلایا جا سکتا ہے۔ مثال کے طور پر، منتقلی کی مختلف اقسام لیجر کے ان آبجیکٹس کا احاطہ کرتی ہیں جن کی ملکیت ہو سکتی ہے اور عددی اثاثوں کا بھی، جبکہ اجرا عددی اثاثوں اور ٹرگر کی تکراروں کا احاطہ کرتا ہے۔

بعض انسٹرکشنز میں منزل بتانا ضروری ہوتا ہے۔ مثال کے طور پر، اگر آپ اثاثے منتقل کریں تو ہمیشہ بتانا ہوگا کہ وہ کس اکاؤنٹ کو منتقل ہو رہے ہیں۔ دوسری طرف، جب آپ کوئی چیز رجسٹر کریں تو صرف وہی آبجیکٹ درکار ہوتا ہے جسے آپ رجسٹر کرنا چاہتے ہیں۔

| انسٹرکشن | آبجیکٹس | منزل |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | عام ڈومین، ڈیٹا اسپیس کے عرفی نام، اور اکاؤنٹ کے عرفی نام کا سیٹ اپ | |
| [رجسٹر کرنا اور رجسٹریشن ختم کرنا](#un-register) | اکاؤنٹس، اثاثوں کی تعریفیں، NFT، کردار، ٹرگرز، پیئرز؛ ڈومین ہٹانا | |
| [Mint/Burn](#mint-burn) | عددی اثاثے، ٹرگر کی تکراریں | اکاؤنٹس یا ٹرگرز |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | وہ آبجیکٹس جن میں [میٹا ڈیٹا](./metadata.md) ہوتا ہے: ڈومینز، اکاؤنٹس، اثاثوں کی تعریفیں، NFT، RWA، ٹرگرز | |
| [SetParameter](#setparameter) | چین کے پیرامیٹرز | |
| [Grant/Revoke](#grant-revoke) | [کردار، اجازت کے ٹوکن](/ur/blockchain/permissions.md) | اکاؤنٹس یا کردار |
| [Transfer](#transfer) | ڈومینز، اثاثوں کی تعریفیں، عددی اثاثے، NFT | اکاؤنٹس |
| [بلٹ اِن ایسکرو اور اثاثوں کے لاکس](#native-escrow-and-asset-locks) | عددی اثاثوں کے ایسکرو، اثاثوں کے لاک، مشروط ایسکرو | خریدار، وصول کنندہ اکاؤنٹس، یا تنازعے میں تقسیم |
| [مالیاتی انسٹرکشنز](#financial-instructions) | تصفیے کے حصے، بانڈز، ریپو معاہدے، اثاثوں کی منتقلی کے کنٹرولز | اکاؤنٹس |
| [اٹامک نجی تصفیہ](#atomic-private-settlement) | روٹ تک محدود رازدارانہ پولز، پالیسی کی تبدیلیاں، حتمی بنڈلز، اور منسوخی کے نشانات | |
| [ExecuteTrigger](#executetrigger) | ٹرگرز | |
| [Log/Custom/Upgrade](#other-instructions) | لاگز، ایگزیکیوٹر کے مخصوص پے لوڈ، ایگزیکیوٹر اپ گریڈز | |

ISI کو دیکھنے کا ایک اور طریقہ بھی ہے، یعنی لیجر کے اس آبجیکٹ کے لحاظ سے جس پر وہ اثر ڈالتی ہیں:

| ہدف | انسٹرکشنز |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| اکاؤنٹ | اکاؤنٹس رجسٹر کرنا یا ان کی رجسٹریشن ختم کرنا، اثاثے وصول کرنا، اکاؤنٹ کا میٹا ڈیٹا اپ ڈیٹ کرنا، اجازتیں اور کردار دینا یا واپس لینا |
| ڈومین | ڈومین کا سیٹ اپ یقینی بنانا، ڈومینز کی رجسٹریشن ختم کرنا، ڈومین کی ملکیت منتقل کرنا، ڈومین کا میٹا ڈیٹا اپ ڈیٹ کرنا |
| اثاثے کی تعریف | تعریفیں رجسٹر کرنا یا ان کی رجسٹریشن ختم کرنا، ملکیت منتقل کرنا، میٹا ڈیٹا اپ ڈیٹ کرنا |
| اثاثہ | عددی مقدار جاری یا تلف کرنا، عددی مقدار منتقل کرنا |
| ایسکرو | تحویل کے بلٹ اِن ریکارڈز بنانا، قبول کرنا، ادائیگی بھیجے جانے کا نشان لگانا، جاری کرنا، منسوخ کرنا، تنازعہ اٹھانا، حل کرنا، شرط کی تصدیق کرنا، جزوی رقم نکالنا یا میعاد ختم کرنا |
| NFT | NFT رجسٹر کرنا یا ان کی رجسٹریشن ختم کرنا، ملکیت منتقل کرنا، میٹا ڈیٹا اپ ڈیٹ کرنا |
| RWA | لاٹس رجسٹر کرنا، مقدار منتقل کرنا، مقدار روکنا یا جاری کرنا، منجمد کرنا یا انجماد ختم کرنا، ریڈیم کرنا، ضم کرنا، میٹا ڈیٹا اور کنٹرولز اپ ڈیٹ کرنا |
| ٹرگر | رجسٹر کرنا یا رجسٹریشن ختم کرنا، ٹرگر کی تکراریں جاری یا تلف کرنا، ٹرگر چلانا، ٹرگر کا میٹا ڈیٹا اپ ڈیٹ کرنا |
| ورلڈ | پیئرز اور کردار رجسٹر کرنا یا ان کی رجسٹریشن ختم کرنا، پیرامیٹرز مقرر کرنا، ایگزیکیوٹر اپ گریڈ کرنا |

## CLI کی مثالیں {#cli-examples}

اس صفحے کی مثالیں `iroha` بائنری اور [مقامی نیٹ ورک](/ur/get-started/launch-iroha.md) کی کلائنٹ کنفیگریشن استعمال کرتی ہیں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

ٹرانزیکشن جمع کرانے والی ہر کمانڈ کے لیے `--fee-payer` ضروری ہے۔ قدر `authority` کا مطلب ہے کہ فیس دستخط کرنے والا اکاؤنٹ ادا کرتا ہے۔ نیچے دیے گئے پلیس ہولڈرز کی جگہ اپنے نیٹ ورک کی قدریں لکھیں:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

مثالیں عوامی Taira ٹیسٹ نیٹ پر چلانے کے لیے Taira کی کلائنٹ کنفیگریشن استعمال کریں اور پہلے ٹیسٹ نیٹ XOR حاصل کریں۔ [Taira پر ٹیسٹ نیٹ XOR حاصل کریں](/ur/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) دیکھیں۔

## EnsureAlias {#ensurealias}

`EnsureAlias` ڈومینز اور ان کی Sora Name Service (SNS) لیزیں بناتی ہے۔ یہ ڈیکلریٹو انداز میں عین ڈیٹا اسپیس، مالک، لیز کی مدت اور تخمینے کی حفاظتی حد کو باندھتی ہے، پھر تمام درکار حالت کو اٹامک طور پر بناتی یا درست کرتی ہے۔ تصدیق شدہ `POST /v1/aliases/setup/plan` اینڈ پوائنٹ یا اس کے مماثل CLI ورک فلو استعمال کریں:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

ارادے اور منصوبے میں کوئی خفیہ معلومات نہیں ہوتیں، لیکن لاگو کرنے کا مرحلہ کنفیگر کیے گئے اکاؤنٹ سے ایک عام ٹرانزیکشن پر دستخط کر کے اسے جمع کراتا ہے۔ منصوبہ اپنے نیٹ ورک، مجاز اکاؤنٹ، لائیو حالت کے اینکر اور آخری میعاد سے بندھا ہوتا ہے؛ اسے کبھی کسی دوسرے نیٹ ورک پر دوبارہ استعمال نہ کریں۔

## رجسٹر کرنا اور رجسٹریشن ختم کرنا {#un-register}

رجسٹر کرنے اور رجسٹریشن ختم کرنے کی انسٹرکشنز بلاک چین پر کسی نئی انٹیٹی کو آئی ڈی دینے کے لیے استعمال ہوتی ہیں۔

جو کچھ رجسٹر ہو سکتا ہے وہ `Registrable` بھی ہے اور `Identifiable` بھی، لیکن ہر `Identifiable` چیز `Registrable` نہیں ہوتی۔ زیادہ تر چیزیں براہِ راست رجسٹر ہوتی ہیں، لیکن بعض صورتوں میں بلاک چین پر موجود شکل میں کہیں زیادہ ڈیٹا ہوتا ہے۔ سیکیورٹی اور کارکردگی کی خاطر ہم ایسے ڈیٹا اسٹرکچرز کے لیے بلڈرز استعمال کرتے ہیں (مثلاً `NewAccount`)، اور پیئر کی رجسٹریشن کے لیے کلید کی ملکیت کے ثبوت والی ایک مخصوص انسٹرکشن ہے۔ عام اصول یہ ہے کہ جو چیز رجسٹر ہو سکتی ہے اس کی رجسٹریشن ختم بھی کی جا سکتی ہے، لیکن یہ کوئی اٹل قاعدہ نہیں۔

آپ اکاؤنٹس، اثاثوں کی تعریفیں، NFT، پیئرز، کردار اور ٹرگرز رجسٹر کر سکتے ہیں۔ ڈومین کا سیٹ اپ `EnsureAlias` استعمال کرتا ہے؛ براہِ راست `Register::Domain` پے لوڈ جینیسس/ابتدائی سیٹ اپ کے لیے مخصوص ہے۔ پیئر کی رجسٹریشن `RegisterPeerWithPop` استعمال کرتی ہے، جس میں پیئر کی کلید کی ملکیت کا ثبوت ہوتا ہے۔ انٹیٹیز کے ناموں پر عائد پابندیاں جاننے کے لیے ہمارے [نام رکھنے کے اصول](/ur/reference/naming.md) دیکھیں۔

RWA لاٹس مخصوص انسٹرکشن `RegisterRwa` سے بنائی جاتی ہیں۔ `UnregisterRwa` نام کی کوئی انسٹرکشن نہیں؛ جس مقدار کی نمائندگی ہو رہی ہے اسے ختم کرنے کے لیے `RedeemRwa` استعمال کریں۔ ڈیفالٹ ایگزیکیوٹر RWA انسٹرکشنز رد کرتا ہے، اس لیے نیٹ ورک کو ایسا ایگزیکیوٹر انسٹال کرنا ہوگا جو انہیں قبول کرے۔ [حقیقی دنیا کے اثاثے](/ur/blockchain/rwas.md) دیکھیں۔

::: info

کوئی بھی رجسٹرڈ اکاؤنٹ دوسرا اکاؤنٹ رجسٹر کر سکتا ہے۔ Iroha کسی اکاؤنٹ کو اس وقت بھی بنا سکتا ہے جب اسے پہلی بار کوئی اثاثہ ملے۔ نیٹ ورک کی اکاؤنٹ قبول کرنے کی پالیسی طے کرتی ہے کہ ایسا ہوگا یا نہیں، ایک ٹرانزیکشن کتنے اکاؤنٹس بنا سکتی ہے، اور کون سی فیس لاگو ہوگی۔ [اکاؤنٹس](/ur/blockchain/accounts.md) دیکھیں۔

:::

::: info

ایسا پیئر شامل کرنے کے لیے جو قابلِ اعتماد پیئرز کے اصل مجموعے میں نہیں تھا، اسے رجسٹر کریں۔

:::

بلاک چین آبجیکٹس رجسٹر کرنے کے لیے اپنی زبان کا مخصوص رہنما استعمال کریں:

| زبان | رہنما |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | ڈومینز سیٹ اپ کرنے اور اکاؤنٹس اور اثاثے رجسٹر کرنے کے لیے [Iroha CLI](/ur/get-started/operate-iroha-via-cli.md) استعمال کریں۔ |
| Rust | [Rust ٹیوٹوریل](/ur/guide/tutorials/rust.md) استعمال کریں۔ |
| Kotlin/Java | [Kotlin/Java ٹیوٹوریل](/ur/guide/tutorials/kotlin-java.md) استعمال کریں۔ |
| Python | [Python ٹیوٹوریل](/ur/guide/tutorials/python.md) استعمال کریں۔ |
| JavaScript/TypeScript | [JavaScript/TypeScript ٹیوٹوریل](/ur/guide/tutorials/javascript.md) استعمال کریں۔ |

ڈومین کے عام سیٹ اپ کا منصوبہ بنائیں اور اسے لاگو کریں، پھر جب ڈومین کی ضرورت نہ رہے تو اس کی رجسٹریشن ختم کریں:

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

اکاؤنٹس رجسٹر کریں اور ان کی رجسٹریشن ختم کریں۔ `BOB` کی رجسٹریشن ختم کرنے کے لیے دستخط کنندہ کے پاس اس اکاؤنٹ کی `CanUnregisterAccount` اجازت ہونی چاہیے، جو `BOB` دے سکتا ہے؛ [رجسٹریشن اور اجازتیں](/ur/blockchain/accounts.md#registration-and-permissions) دیکھیں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

اثاثوں کی تعریفیں رجسٹر کریں اور ان کی رجسٹریشن ختم کریں۔ ڈومین میں تعریف صرف اس ڈومین کا مالک رجسٹر کر سکتا ہے:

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

NFT رجسٹر کریں اور ان کی رجسٹریشن ختم کریں۔ NFT کی رجسٹریشن اپنا مواد معیاری ان پٹ سے JSON کی صورت میں پڑھتی ہے:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

کردار رجسٹر کریں اور ان کی رجسٹریشن ختم کریں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

ٹرگرز رجسٹر کریں اور ان کی رجسٹریشن ختم کریں۔ ٹرگر کی رجسٹریشن کے لیے یا تو کمپائل شدہ IVM بائٹ کوڈ درکار ہے یا انسٹرکشنز کی سیریلائز شدہ فہرست۔ یہ مثال CLI سے ایک `Log` انسٹرکشن بناتی ہے اور اسے پائپ کے ذریعے ٹرگر کی رجسٹریشن تک پہنچاتی ہے۔ ٹرگر ہر گھنٹے چلتا ہے، کل 24 بار:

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

پیئرز رجسٹر کریں اور ان کی رجسٹریشن ختم کریں۔ دستخط کنندہ کے پاس `CanManagePeers` اجازت ہونی چاہیے، جو صرف جینیسس دے سکتا ہے؛ تیار کردہ مقامی نیٹ ورک میں یہ شامل نہیں ہوتی۔ اگر BLS کلید اور PoP آپ کے پاس پہلے سے نہیں ہیں تو انہیں `kagami` سے بنائیں:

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

## اجرا/تلفی {#mint-burn}

جاری اور تلف کرنے کی انسٹرکشنز عددی اثاثوں پر اور ان ٹرگرز پر کام کر سکتی ہیں جن کی تکراروں کی تعداد محدود ہو۔ اثاثے کی تعریف طے کرتی ہے کہ اس کا اثاثہ کتنی بار جاری ہو سکتا ہے: بغیر کسی حد کے، ایک بار، مقررہ تعداد میں، یا بالکل نہیں۔

اثاثے کی تعریف کا مالک کسی بھی اکاؤنٹ کے لیے اثاثہ جاری کر سکتا ہے، اور ایسا اکاؤنٹ بھی جس کے پاس [جاری کرنے کی اجازت](/ur/reference/permissions.md) ہو۔ بیلنس رکھنے والا اکاؤنٹ، تعریف کا مالک، یا تلف کرنے کی اجازت رکھنے والا اکاؤنٹ اسے تلف کر سکتا ہے۔ اثاثوں کی مقداریں منفی نہیں ہو سکتیں، اس لیے آپ کے پاس کسی اثاثے کی `$-1.0` مقدار کبھی نہیں ہو سکتی، اور نہ آپ منفی مقدار تلف کر کے نیا اجرا حاصل کر سکتے ہیں۔

بلاک چین اثاثے جاری کرنے کے لیے اپنی زبان کا مخصوص رہنما استعمال کریں:

- [CLI](/ur/get-started/operate-iroha-via-cli.md)
- [Rust](/ur/guide/tutorials/rust.md)
- [Kotlin/Java](/ur/guide/tutorials/kotlin-java.md)
- [Python](/ur/guide/tutorials/python.md)
- [JavaScript/TypeScript](/ur/guide/tutorials/javascript.md)

اثاثے تلف کرنے کی مثالیں یہ ہیں:

- [CLI](/ur/get-started/operate-iroha-via-cli.md)
- [Rust](/ur/guide/tutorials/rust.md)

عددی اثاثے جاری اور تلف کریں:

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

ٹرگر کی تکراریں جاری اور تلف کریں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## منتقلی {#transfer}

منتقلیاں ملکیت یا مالیت کو ایک اکاؤنٹ سے دوسرے میں لے جاتی ہیں۔ منتقلی کی عام اقسام ڈومینز، اثاثوں کی تعریفوں، عددی اثاثوں اور NFT کا احاطہ کرتی ہیں۔ RWA کی مقدار منتقل کرنے کے لیے مخصوص انسٹرکشنز `TransferRwa` اور `ForceTransferRwa` استعمال ہوتی ہیں، جن کی وضاحت [حقیقی دنیا کے اثاثے](/ur/blockchain/rwas.md) میں ہے۔

اکاؤنٹ اپنے بیلنس خود منتقل کر سکتا ہے۔ کسی دوسرے اکاؤنٹ کا بیلنس منتقل کرنے کے لیے اسے [منتقلی کی اجازت](/ur/reference/permissions.md) درکار ہے۔ اثاثے منتقل کرنے کی مثال [CLI](/ur/get-started/operate-iroha-via-cli.md) یا [Rust](/ur/guide/tutorials/rust.md) میں دیکھیں۔

عددی اثاثے منتقل کریں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

ڈومین، اثاثے کی تعریف اور NFT کی ملکیت منتقل کریں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## بلٹ اِن ایسکرو اور اثاثوں کے لاکس {#native-escrow-and-asset-locks}

بلٹ اِن ایسکرو کی انسٹرکشنز عددی اثاثوں کو پروٹوکول کی اس تحویل میں لاک کرتی ہیں جس کا انتظام لیجر کرتا ہے۔ یہ مارکیٹ پلیس طرز کے تصفیے، عمومی اثاثہ لاک اور مشروط ادائیگیوں کے لیے استعمال ہوتی ہیں۔

مارکیٹ پلیس ایسکرو `OpenAssetEscrow`، `AcceptAssetEscrow`، `MarkEscrowPaymentSent`، `ReleaseAssetEscrow`، `CancelAssetEscrow`، `OpenEscrowDispute` اور `ResolveEscrowDispute` استعمال کرتا ہے۔ عمومی اثاثہ لاک `OpenAssetLock`، `DrawdownAssetLock`، `CancelAssetLock` اور `ExpireAssetLock` استعمال کرتے ہیں۔ مشروط ایسکرو `OpenConditionalEscrow`، `AttestEscrowCondition` اور `ExpireConditionalEscrow` استعمال کرتا ہے۔

CLI میں ان ISI کے لیے ٹائپ شدہ کمانڈز نہیں ہیں۔ SDK کے ٹائپ شدہ بلڈرز یا سیریلائز شدہ انسٹرکشن پے لوڈ استعمال کریں، اور لائف سائیکل کی تفصیلات، اجازتوں، کوئریز، ایونٹس اور Rust کی مثالوں کے لیے [اثاثوں کا بلٹ اِن ایسکرو](/ur/blockchain/escrow.md) دیکھیں۔

## مالیاتی انسٹرکشنز {#financial-instructions}

Iroha میں عام مالیاتی ورک فلوز کے لیے بلٹ اِن انسٹرکشنز ہیں:

- `DvpIsi`، `PvpIsi` اور `SettleAtomic` ایک ہی قدم میں کئی بیلنسز کا تبادلہ کرتی ہیں: یا تو ہر حصہ منتقل ہوتا ہے یا کوئی بھی نہیں۔
- `RepoIsi` اور اس کی ساتھی انسٹرکشنز ری پرچیز معاہدے (ریپو) کھولتی، جانچتی اور بند کرتی ہیں۔
- `RegisterBond` اور اس کی ساتھی انسٹرکشنز بانڈ جاری کرتی ہیں اور اس کے کوپن اور اصل رقم کی واپسی ادا کرتی ہیں۔
- `SetAssetTransferAvailability`، `SetAssetTransferControl` اور `SetAssetHoldingLimit` اثاثے کے جاری کنندہ کو یہ اختیار دیتی ہیں کہ وہ کسی اکاؤنٹ کی منتقلیاں روک دے، فی دن، ہفتہ یا مہینہ باہر جانے والی رقم کی حد مقرر کرے، یا اس کے بیلنس کی حد مقرر کرے۔

ہر ایک کے لائف سائیکل اور اجازت کے قواعد کے لیے [مالیاتی انسٹرومنٹس](/ur/blockchain/financial-instruments.md) دیکھیں۔

## اٹامک نجی تصفیہ {#atomic-private-settlement}

گورننس کے تحت اٹامک نجی تصفیے کی انسٹرکشنز شفاف Native AMX سے الگ ہیں۔ `ActivatePrivateSettlementPoolV1` گورننس کے پوشیدہ تفصیلات والے خلاصے اور کینونیکل ابتدائی کمٹمنٹس سے ایک روٹ تک محدود ایک رازدارانہ پول قائم کرتی ہے۔ `RegisterAtomicPrivateSettlementPrepareV1` اس حالت کو لاک کرتی ہے جسے تیار شدہ بنڈل استعمال کرتا ہے، اور یہ کمیٹیوں کے اسے کمٹ کرنے کا ووٹ دینے سے پہلے ہوتا ہے۔ `FinalizeAtomicPrivateSettlementV1` کمیٹیوں کے سرٹیفکیٹ والا ایک مکمل بنڈل اٹامک طور پر لاگو کرتی ہے، جبکہ `AbortAtomicPrivateSettlementV1` صرف وہ عوامی اختتامی نشان شائع کرتی ہے جس کی اجازت اسپانسر نے دی ہو۔

`RotatePrivateSettlementPoolPolicyV1` صرف رازداری کی گورننس کے لیے مخصوص ہے۔ اسے گورننس کا عین موجودہ ڈائجسٹ درکار ہے۔ یہ روٹ، پول، اثاثے سے ربط کی کمٹمنٹ، حالت کا فرنٹیئر، ری پلے کے مجموعے اور حتمی رسیدیں برقرار رکھتی ہے، عوامی ریویژن کا نمبر ایک بڑھاتی ہے، اور آڈیٹر کی کلید کا نیا تر ایپوک استعمال کرتی ہے۔ تبدیلی اسی اونچائی پر فعال ہوتی ہے جس پر یہ بلاک میں شامل ہو، اور اس اونچائی پر اسی روٹ/پول کی کوئی رسید نہیں ہو سکتی۔ عوامی ریویژنز کا سلسلہ یقینی بناتا ہے کہ تبدیلی سے پہلے حتمی ہونے والی رسیدیں ری اسٹارٹ کے بعد بھی درست رہیں، اور ایسی کسی رسید کا عین ری پلے حالت بدلے بغیر مسترد کر دیا جاتا ہے۔ جب تک پول پر کوئی تیار شدہ بنڈل رجسٹرڈ ہو، تبدیلی رد کر دی جاتی ہے۔ آپریٹرز کو محفوظ شدہ کیپسولز کے لیے ڈکرپشن کی پرانی کلیدیں محفوظ رکھنی ہوں گی، یا انہیں ضائع کرنے سے پہلے کیپسولز کی کلیدیں دوبارہ ریپ کرنے کا عمل گورننس کے تحت لانا اور آزمانا ہوگا۔

جب تک گورننس ہر ڈیٹا اسپیس میں ایک تصفیہ پول فعال نہ کرے، یہ راستہ کچھ نہیں کرتا، اور یہ پروڈکشن کے لیے منظور شدہ نہیں۔ کنفیگریشن، اختیار، آڈٹ، بحالی اور ریلیز کے تقاضوں کے لیے [ڈیٹا اسپیسز کے درمیان اٹامک نجی تصفیہ چلائیں](/ur/get-started/atomic-private-settlement) دیکھیں۔

## اجازت دینا/واپس لینا {#grant-revoke}

اجازت دینے اور واپس لینے کی انسٹرکشنز اکاؤنٹ کی [اجازتوں اور کرداروں](permissions.md) کے لیے استعمال ہوتی ہیں۔

`Grant` کسی اکاؤنٹ کو ایک اجازت یا اجازتوں کا ایک گروپ (یعنی “کردار”) دیتی ہے۔ دی گئی اجازت اس وقت تک نافذ رہتی ہے جب تک `Revoke` انسٹرکشن اسے ختم نہ کرے، یا جب تک اس آبجیکٹ کی رجسٹریشن ختم نہ ہو جس کا نام اجازت میں ہے۔ اجازتیں احتیاط سے دیں۔

اکاؤنٹ کو کردار دیں اور اس سے واپس لیں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

اجازت کے ٹوکن دیں اور واپس لیں۔ اجازت کی کمانڈز اجازت کا آبجیکٹ معیاری ان پٹ سے پڑھتی ہیں:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

کردار کو اجازتیں دیں اور اس سے واپس لیں:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

یہ انسٹرکشنز آبجیکٹ کا [میٹا ڈیٹا](/ur/blockchain/metadata.md) اپ ڈیٹ کرتی ہیں۔ میٹا ڈیٹا کا اندراج شامل کرنے یا بدلنے کے لیے `SetKeyValue` استعمال کریں، اور حذف کرنے کے لیے `RemoveKeyValue`۔

میٹا ڈیٹا کی `set` کمانڈز JSON قدر معیاری ان پٹ سے پڑھتی ہیں:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

یہی طریقہ اکاؤنٹس، اثاثوں کی تعریفوں، NFT، RWA اور ٹرگرز کے لیے بھی دستیاب ہے:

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

`SetParameter` پوری چین کے وہ پیرامیٹرز بدلتی ہے جو فعال ڈیٹا ماڈل اور ایگزیکیوٹر فراہم کرتے ہیں۔

پیرامیٹر مقرر کرنے کے لیے اسٹینڈرڈ ان پٹ پر ایک پیرامیٹر کا JSON آبجیکٹ دیں۔ آبجیکٹ میں پیرامیٹرز کے گروپ اور اس کے اندر ایک پیرامیٹر کا نام ہوتا ہے۔ یہ مثال ایک بلاک کو 512 ٹرانزیکشنز تک محدود کرتی ہے:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

یہ انسٹرکشن [ٹرگرز](./triggers.md) چلانے کے لیے استعمال ہوتی ہے۔

اس طرح صرف وہ ٹرگر چلایا جا سکتا ہے جو کال پر چلتا ہو، یعنی جس میں `ExecuteTrigger` فلٹر ہو۔ آپ آرگیومنٹس کے طور پر ایک JSON آبجیکٹ دے سکتے ہیں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## دیگر انسٹرکشنز {#other-instructions}

Iroha رن ٹائم اور ایگزیکیوٹر کے ساتھ انٹیگریشن کے لیے نچلی سطح کی انسٹرکشنز بھی فراہم کرتا ہے:

- `Log`: عمل درآمد کے دوران لاگ کا اندراج جاری کرتی ہے
- `CustomInstruction`: ایگزیکیوٹر کے مخصوص JSON پے لوڈ لے جاتی ہے۔ ڈیفالٹ ایگزیکیوٹر صرف اپنے ملٹی سگ پے لوڈ قبول کرتا ہے۔
- `Upgrade`: IVM بائٹ کوڈ میں کمپائل شدہ [ایگزیکیوٹر](/ur/blockchain/permissions.md#runtime-validators) انسٹال کرتی ہے۔ اکاؤنٹ کے پاس `CanUpgradeExecutor` اجازت ہونی چاہیے۔

ping کے معاون ٹول سے `Log` انسٹرکشن جمع کرائیں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

اپنے انسٹال کردہ ایگزیکیوٹر کے لیے کسٹم انسٹرکشن کو سیریلائز شدہ `InstructionBox` کی صورت میں جمع کرائیں۔ پے لوڈ کی ساخت ایگزیکیوٹر پر منحصر ہے، اس لیے انسٹرکشن مماثل SDK یا ایگزیکیوٹر ٹولنگ سے بنائیں:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

کمپائل شدہ IVM بائٹ کوڈ فائل سے ایگزیکیوٹر اپ گریڈ کریں:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
