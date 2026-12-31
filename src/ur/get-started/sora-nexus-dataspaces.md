---
translation_locale: ur
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Taira اور Minamoto کے ساتھ SORA Nexus پر ایپلیکیشن تیار کرنا {#build-on-sora-3-taira-and-minamoto}

SORA Nexus کی بنیاد Iroha 3 ہے۔ اپنی ایپلیکیشن پہلے Taira پر تیار کریں اور آزمائیں۔ یہی کلائنٹ ترتیب Minamoto پر تبھی منتقل کریں جب آپ کے پاس مین نیٹ کے لیے الگ کلیدیں، فیس کے لیے حقیقی XOR اور عملی استعمال کی منظوری ہو۔

یہ رہنما SORA Nexus کے دونوں عوامی نیٹ ورکس کے لیے Iroha کلائنٹ کی ترتیب کا طریقہ بتاتا ہے۔

- Taira ٹیسٹ نیٹ: `https://taira.sora.org`
- Minamoto مین نیٹ: `https://minamoto.sora.org`

Taira کو انٹیگریشن ٹیسٹس، فاسیٹ کی رقم سے کیے جانے والے آزمائشی رائٹس، اور ڈیپلائمنٹ کی مشقوں کے لیے استعمال کریں۔ Minamoto کو صرف پروڈکشن کے لیے تیار مین نیٹ سرگرمی کے لیے استعمال کریں۔ دونوں نیٹ ورکس XOR میں فیس لیتے ہیں:

- Taira عوامی فاسیٹ سے ملنے والا ٹیسٹ نیٹ XOR استعمال کرتا ہے۔
- Minamoto حقیقی XOR استعمال کرتا ہے۔ Minamoto کا کوئی فاسیٹ نہیں۔

## ڈیولپرز کا راستہ {#builder-path}

| مرحلہ | Taira ٹیسٹ نیٹ | Minamoto مین نیٹ |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| نیٹ ورک کی حالت پڑھنا شروع کریں | کلیدوں کے بغیر `/status` کوئری کریں | کلیدوں کے بغیر `/status` کوئری کریں |
| ڈیٹا اسپیس منتخب کریں | عوامی `universal` استعمال کریں، جب تک آپ کی ایپ کو اپنی زیرِ حکمرانی ڈیٹا اسپیس کی ضرورت نہ ہو | یہی ڈیٹا اسپیس صرف مین نیٹ کی منظوری کے بعد استعمال کریں |
| فیس کا اثاثہ حاصل کریں | Taira کا عوامی فاسیٹ استعمال کریں | رقم رکھنے والے کسی Minamoto اکاؤنٹ سے یا ٹریژری کے منظور شدہ عمل کے ذریعے XOR وصول کریں |
| رائٹس آزمائیں | فاسیٹ سے ملا آزمائشی XOR استعمال کریں | آزمائشی ٹولز استعمال نہ کریں؛ رائٹس حقیقی XOR خرچ کرتے ہیں |
| اگلے مرحلے پر لے جائیں | دوبارہ کوشش کی منطق، مانیٹرنگ اور دستخط کنندہ کا انتظام برقرار رکھیں | الگ کلیدیں، الگ رقوم اور الگ ریلیز کنٹرولز استعمال کریں |

عملی ترتیب یہ ہے:

1. کلائنٹ Taira کے لیے بنائیں اور عوامی `universal` ڈیٹا اسپیس استعمال کریں۔
2. ایک دستخط کنندہ شامل کریں اور Taira فاسیٹ سے اس میں رقم ڈالیں۔
3. اپنی ایپ کی منطق Taira پر اس وقت تک آزماتے رہیں جب تک ناکامیاں معمول کی اور واضح طور پر قابلِ مشاہدہ نہ ہو جائیں۔
4. Minamoto کے لیے الگ دستخط کنندہ بنائیں، اس میں حقیقی XOR ڈالیں، اور صرف وہی آزمودہ آپریشنز مین نیٹ پر لے جائیں۔

## عملی مثالوں کے ساتھ آگے بڑھیں {#continue-with-the-cookbook}

نیٹ ورک منتخب کرنے، دستخط کنندہ کنفیگر کرنے اور فیس کے لیے رقم حاصل کرنے کے لیے یہ رہنما استعمال کریں۔ پھر وہ عملی مثال دیکھیں جو آپ کی ایپلیکیشن کے مطلوبہ کام سے مطابقت رکھتی ہو:

| مقصد | عملی مثال |
| --- | --- |
| Taira کو جانچیں اور کلائنٹ کنفیگر کریں | [Taira سے جڑیں](/ur/cookbook/connect-to-taira.md) |
| پہلا رائٹ بھیجیں اور اس کے نتیجے کی تصدیق کریں | [ٹرانزیکشنز جمع کرائیں اور ان کی تصدیق کریں](/ur/cookbook/submit-and-verify-transactions.md) |
| مالیت رجسٹر، جاری اور منتقل کریں | [فنجیبل اثاثے](/ur/cookbook/fungible-assets.md) |
| ایپلیکیشن کی فلٹر شدہ حالت پڑھیں | [لیجر کی حالت کی کوئری کریں](/ur/cookbook/query-ledger-state.md) |
| کمٹ شدہ تبدیلیوں پر ردِعمل دیں | [ایونٹس اسٹریم کریں](/ur/cookbook/stream-events.md) |

عملی مثالوں میں ہر ورک فلو ایک ہی کام پر مرکوز رہتا ہے، اور جب اسے Taira کی رقم یا SORA Nexus نیٹ ورک کا سیاق درکار ہو تو وہ اسی صفحے کا لنک دیتا ہے۔

## 1. سمجھیں کہ آپ کیا سیٹ اپ کر رہے ہیں {#_1-understand-what-you-are-setting-up}

SORA Nexus میں ڈیٹا اسپیس کسی ادارے یا ایپلیکیشن کی حالت، اختیار، گورننس، رازداری اور رسائی کی پالیسی، اور ایپلیکیشنز کا ماحول ہے۔ لین کسی ڈیٹا اسپیس کے لیے ٹرانزیکشن بیچز کی روٹنگ، ترسیل اور تصدیق کرتی ہے۔ ڈیٹا اسپیس کیٹلاگ ڈیٹا اسپیسز کی تعریف کرتا ہے۔ لین کیٹلاگ لینز کی الگ سے تعریف کرتا ہے: ہر لین ایک ڈیٹا اسپیس سے تعلق رکھتی ہے (اس کا `LaneConfig.dataspace_id`)، اور ایک ڈیٹا اسپیس میں متعدد لینز ہو سکتی ہیں۔ `LaneId` اور `DataSpaceId` الگ الگ شناخت کنندہ ہیں۔ عالمی چین لین `0` کو براہ راست ترتیب دیتی ہے؛ دیگر فعال عوامی لینز ترتیب شدہ بیچز کی تصدیق کرتی ہیں جنہیں عالمی چین ضم کرتی ہے اور مشترکہ حالت پر نافذ کرتی ہے۔ آزادانہ طور پر دستخط شدہ ڈیٹا اسپیس روٹ، اپنی دستخط شدہ جینیسس، اسٹیٹ، اتفاق رائے کی مثال اور مقامی حتمیت کے ساتھ، ایک الگ نفاذی حد ہے؛ صرف کیٹلاگ اندراج یا لین اسے نہیں بناتی۔ [لغت](/ur/reference/glossary.md#data-space) دیکھیں۔

کلائنٹ صرف `client.toml` تبدیل کر کے نئی عوامی ڈیٹا اسپیس نہیں بناتا۔ کلائنٹ کی ترتیب دو کام کرتی ہے:

1. کلائنٹ کو درست Torii اینڈ پوائنٹ کی طرف بھیجتا ہے
2. نیٹ ورک آئی ڈی اور دستخط کرنے والے اکاؤنٹ کو پن کرتا ہے

اکاؤنٹ آئی ڈی کسی ڈومین یا ڈیٹا اسپیس سے بندھی نہیں ہوتی، اور `client.toml` میں ان دونوں کی کوئی سیٹنگ نہیں۔ ڈیٹا اسپیس کا انتخاب آپ ان ناموں میں کرتے ہیں جو آپ استعمال کرتے ہیں۔ زیادہ تر ایپلیکیشنز کے لیے عوامی `universal` ڈیٹا اسپیس سے آغاز کریں۔ ڈومین کا نام `domain.dataspace` کی شکل میں ہوتا ہے، مثلاً:

```text
wonderland.universal
```

اگر آپ کو ادارے کے لیے نیا ڈیٹا اسپیس چاہیے تو ڈیٹا اسپیس کی تعریف کا منصوبہ بنائیں اور اسے لاگو کریں۔ نیچے [نیا ڈیٹا اسپیس فراہم کریں](#_8-provision-a-new-dataspace) دیکھیں۔

## 2. عوامی Torii اینڈ پوائنٹ جانچیں {#_2-check-the-public-torii-endpoint}

دستخط کنندہ کنفیگر کرنے سے پہلے جانچیں کہ ہدف اینڈ پوائنٹ فعال ہے۔

Taira کے لیے:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Minamoto کے لیے:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

نوڈ کی فراہم کردہ ڈیٹا اسپیس اور لین کا منظر جانچیں:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

مین نیٹ کے لیے یہی کمانڈ `https://minamoto.sora.org/status` کے ساتھ استعمال کریں۔

## ایجنٹس کے لیے Taira MCP {#taira-mcp-for-agents}

Taira ایجنٹ رن ٹائمز کے لیے Torii میں بلٹ اِن Model Context Protocol (MCP) برج بھی فراہم کرتا ہے۔ اسے اس وقت استعمال کریں جب ایجنٹ کو پہلے کوئی مخصوص Torii کلائنٹ بنائے بغیر ٹیسٹ نیٹ کے لائیو ریڈز، اسکرپٹ کے ذریعے تشخیص، یا کڑے جائزے کے ساتھ رائٹس کی مشق درکار ہو۔

| سیٹنگ | قدر |
| --- | --- |
| MCP اینڈ پوائنٹ | `https://taira.sora.org/v1/mcp` |
| نیٹ ورک کا بنیادی ایڈریس | `https://taira.sora.org` |
| مقررہ استعمال | Taira ٹیسٹ نیٹ کے ریڈز اور فاسیٹ کی رقم سے رائٹس کی مشق |
| پروٹوکول ورژن | `2026-07-28`، اسٹیٹ لیس؛ اینڈ پوائنٹ صرف `POST` قبول کرتا ہے |
| پروڈکشن کا مساوی | Minamoto `https://minamoto.sora.org/v1/mcp` استعمال کرتا ہے۔ جب تک آپ کے ریلیز کنٹرولز رائٹس کی منظوری نہ دیں، اسے ایک الگ، صرف پڑھنے والے اندراج کے طور پر رکھیں |

دستخط کا مواد شامل کرنے سے پہلے برج کو جانچیں:

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

`404` کا مطلب ہے کہ ڈیپلائمنٹ میں MCP فعال نہیں۔

ایجنٹ رن ٹائم میں URL کو صارف کے مقامی MCP سرور کے طور پر کنفیگر کریں۔ ایجنٹ کی MCP کنفیگریشن، API ٹوکنز، آگے بھیجے گئے تصدیقی ہیڈرز، `authority` یا `private_key` کی قدریں اس دستاویزاتی ریپوزٹری یا کسی ایپلیکیشن ریپوزٹری میں کمٹ نہ کریں۔

ایجنٹ کے پرامپٹ کے یہ قواعد Taira کے ساتھ اچھی طرح کام کرتے ہیں:

- ٹولز کو کال کرنے سے پہلے MCP سرور سے ان کی فہرست لیں، اور ہر نئے ورک فلو سے پہلے دوبارہ فہرست لیں۔ سرور ٹولز میں ہونے والی تبدیلیوں کی اطلاع خود نہیں بھیجتا۔
- خام `torii.*` ٹولز کے بجائے منتخب شدہ `iroha.*` ٹولز کو ترجیح دیں۔
- آغاز صرف پڑھنے سے کریں: رائٹس تجویز کرنے سے پہلے اسٹیٹس، اکاؤنٹس، اثاثوں، عرفی ناموں، بلاکس، گورننس کی حالت اور ٹرانزیکشن کے اسٹیٹس کا معائنہ کریں۔
- ٹیسٹ نیٹ میں لائیو تبدیلیوں سے پہلے انسان کی صریح ہدایت لازم رکھیں۔ پہلے سے دستخط شدہ ٹرانزیکشن اینویلپس کے لیے `iroha.transactions.submit_and_wait` استعمال کریں تاکہ ایجنٹ صرف جمع کرانے کے بجائے نتیجے کا انتظار کرے۔
- ایجنٹ کے جواب میں ٹرانزیکشن کے ہیشز، حتمی اسٹیٹس اور سرور کی توثیقی خرابیوں کا خلاصہ دیں۔

### ایجنٹس کے ساتھ ڈیولپمنٹ کا ورک فلو {#development-workflow-with-agents}

ایجنٹس کو Iroha کلائنٹس، ٹرانزیکشن بلڈرز، تشخیصی اسکرپٹس اور ٹیسٹ نیٹ رن بُکس کے لیے ڈیولپمنٹ کے مددگار کے طور پر استعمال کریں۔ ایجنٹ کا اختیار محدود رکھیں: وہ کوڈ کا معائنہ کر سکتا ہے، Taira کی حالت پڑھ سکتا ہے، تبدیلیاں تجویز کر سکتا ہے، اور مقامی ٹیسٹ چلا سکتا ہے، لیکن جب تک کوئی انسان عین اس آپریشن کی منظوری نہ دے، اسے لائیو نیٹ ورک میں تبدیلی نہیں کرنی چاہیے۔

ایک عملی ورک فلو یہ ہے:

1. ایجنٹ سے کہیں کہ کوڈ لکھنے سے پہلے متعلقہ دستاویزات، SDK کوڈ، CLI کمانڈ یا MCP ٹول کا اسکیما دیکھے۔
2. ایجنٹ سے پہلے کلائنٹ کا سب سے چھوٹا حصہ لکھوائیں: اسٹیٹس کی جانچ، اکاؤنٹ کی تلاش، عرفی نام سے اکاؤنٹ معلوم کرنا، یا بیلنس دیکھنا۔
3. ٹرانزیکشن بنانے والا کوڈ صرف اس وقت شامل کریں جب صرف پڑھنے والی کالز Taira پر کام کرنے لگیں۔
4. لائیو نیٹ ورک کے ٹیسٹ صرف صریح انتخاب پر چلیں، مثلاً `TAIRA_LIVE=1` سیٹ ہونے پر، تاکہ عام یونٹ ٹیسٹ کبھی ٹیسٹ نیٹ کی رقوم خرچ نہ کریں اور نیٹ ورک کی دستیابی پر منحصر نہ ہوں۔
5. لازم رکھیں کہ ایجنٹ کوئی بھی ٹرانزیکشن جمع کرانے سے پہلے نیٹ ورک کا بنیادی ایڈریس، چین، مجاز اکاؤنٹ، انسٹرکشنز کا خلاصہ، فیس کا اثاثہ، اور حالت میں متوقع تبدیلی بتائے۔
6. تیار کردہ کوڈ کو CI یا مین نیٹ کے ورک فلوز میں لے جانے سے پہلے اس میں خفیہ معلومات کے انتظام، دوبارہ کوشش کے طرزِ عمل، آئیڈیمپوٹنسی، اور رد ہونے کی صورت سے نمٹنے کا جائزہ لیں۔

ڈیولپمنٹ کے لیے صرف پڑھنے والے مفید MCP ٹولز میں اکاؤنٹ کے اثاثے دیکھنا، عرفی نام سے اکاؤنٹ معلوم کرنا، بلاک تلاش کرنا، ٹرانزیکشن تلاش کرنا، ٹرانزیکشنز کی فہرستیں، اور پائپ لائن کے اسٹیٹس کی جانچ شامل ہیں۔ کوئی بھی دستخط شدہ پے لوڈ جمع کرانے سے پہلے اعتماد حاصل کرنے کے لیے انہیں استعمال کریں۔

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### ایجنٹس کے ذریعے ٹرانزیکشن کا ورک فلو {#transaction-workflow-through-agents}

MCP برج دستخط شدہ Iroha ٹرانزیکشن جمع کرا سکتا ہے، لیکن اس سے ٹرانزیکشن کے عام تقاضے ختم نہیں ہوتے۔ ٹرانزیکشن کے لیے اب بھی درست مجاز اکاؤنٹ، اجازتیں، فیس کی ادائیگی کا انتخاب، نیٹ ورک آئی ڈی اور دستخط درکار ہیں۔

خام Iroha ٹرانزیکشنز کے لیے پہلے SDK یا CLI سے ٹرانزیکشن اینویلپ بنائیں اور اس پر دستخط کریں، پھر ایجنٹ کو صرف `body_base64` کی صورت میں انکوڈ کیے گئے دستخط شدہ ٹرانزیکشن کے کینونیکل بائٹس دیں۔ ایجنٹ اینویلپ کو `iroha.transactions.submit_and_wait` سے جمع کرا سکتا ہے، یا `iroha.transactions.submit` سے جمع کرا کے `iroha.transactions.wait` سے پولنگ کر سکتا ہے۔

نجی کلیدیں ایجنٹ کے پرامپٹ میں پیسٹ نہ کریں۔ اگر ایجنٹ کو ٹرانزیکشن بنانی ہو تو اسے ایسے مقامی کوڈ کی طرف رہنمائی دیں جو خفیہ معلومات صارف کے رن ٹائم ماحول، کی چین، ہارڈ ویئر دستخط کنندہ یا نظر انداز کردہ ٹیسٹ نیٹ کنفیگریشن فائل سے لوڈ کرتا ہو۔ ایجنٹ کو کلیدی مواد کبھی Markdown، آزمائشی ڈیٹا، لاگز یا کمٹس میں نہیں لکھنا چاہیے۔

ٹرانزیکشن جمع کرانے سے پہلے ایجنٹ سے ٹرانزیکشن کا ایک مختصر منصوبہ بنوائیں:

- `network`: Taira ٹیسٹ نیٹ کا بنیادی ایڈریس اور نیٹ ورک آئی ڈی
- `authority`: وہ اکاؤنٹ جو دستخط کرتا ہے اور فیس ادا کرتا ہے
- `instructions`: رجسٹریشن، اجرا، تلفی، منتقلی، میٹا ڈیٹا، اجازت یا کنٹریکٹ کال کا خلاصہ
- `fee asset`: وہ اثاثہ جس میں Taira پر فیس لی جائے گی
- `preflight reads`: اکاؤنٹ، اثاثے کے بیلنس، اجازتوں، عرفی نام یا بلاک کی وہ جانچ جو پہلے ہی ہو چکی ہے
- `expected result`: وہ حالت جو تصدیق کے بعد نظر آنی چاہیے
- `idempotency`: اگر یہی درخواست دوبارہ بھیجی جائے تو کیا ہوتا ہے

جمع کرانے کے بعد ایجنٹ سے اختتامی اسٹیٹس کا انتظار کروائیں، پھر پڑھنے والی کوئری سے حالت کی تبدیلی کی تصدیق کروائیں۔ تکمیل کی مفید رپورٹ میں یہ چیزیں شامل ہوتی ہیں:

- ٹرانزیکشن کا ہیش
- اختتامی اسٹیٹس: `Applied`، `Rejected` یا `Expired`
- دستیاب ہونے پر بلاک یا ایکسپلورر کی تفصیل
- تصدیق کے لیے کیے گئے ریڈز کے نتائج
- رد ہونے کا پیغام، اور یہ کہ ناکامی بظاہر اجازتوں، فیس، توثیق، پرانی حالت یا اینڈ پوائنٹ کی دستیابی سے متعلق ہے

حفاظتی حدود والے پرامپٹ کی مثال:

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

جب دستخط شدہ اینویلپ پہلے سے تیار ہو:

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Taira MCP کو عوامی ٹیسٹ نیٹ کا کنٹرول انٹرفیس سمجھیں۔ Taira کی کلیدیں، ٹیسٹ نیٹ XOR، فاسیٹ اکاؤنٹس اور آزمائشی دستخط کنندگان عارضی ہیں اور انہیں Minamoto کی کلیدوں اور پروڈکشن ریلیز کے ورک فلوز سے الگ رہنا چاہیے۔

## سادہ مثالیں جو آپ ابھی آزما سکتے ہیں {#toy-examples-you-can-try-now}

جہاں الگ سے ذکر نہ ہو، یہ مثالیں صرف پڑھنے والی ہیں۔ یہ کلیدیں بنانے سے پہلے بھی کام کرتی ہیں اور انہیں دونوں عوامی نیٹ ورکس پر چلانا محفوظ ہے۔

Taira ٹیسٹ نیٹ اور Minamoto مین نیٹ کی صحت کا موازنہ کریں:

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

Taira کی ہر لین کو اس کی ڈیٹا اسپیس اور مرئیت کے ساتھ فہرست میں دیکھیں:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

جب مین نیٹ کی صورت دیکھنی ہو تو یہی کمانڈ Minamoto پر چلائیں:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

ڈیش بورڈ، بوٹ یا ڈیپلائمنٹ کی جانچ کے لیے Node.js میں اسٹیٹس جانچنے والا ایک چھوٹا سا پروگرام بنائیں:

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

رائٹس آزمانے کی پہلی چھوٹی مثال Taira فاسیٹ کا کلیم ہونا چاہیے۔ یہ ٹیسٹ نیٹ XOR استعمال کرتا ہے اور اسے کبھی Minamoto پر نہیں چلانا چاہیے۔

## 3. Taira کلائنٹ کنفیگریشن بنائیں {#_3-create-a-taira-client-config}

تیز ترین طریقہ Musubi والیٹ ہے۔ یہ کلید بناتا ہے، Taira سے نیٹ ورک آئی ڈی پڑھتا ہے، اور استعمال کے لیے تیار کلائنٹ کنفیگریشن آپ کے پروجیکٹ سے باہر محفوظ کرتا ہے:

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

محفوظ شدہ کنفیگریشن `iroha` کلائنٹ کو دیں:

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

اگر آپ ایسی کنفیگریشن فائل چاہتے ہیں جسے آپ خود سنبھالیں، تو ایک کلیدی جوڑا بنائیں:

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

کلیدوں کی ڈائریکٹری کے ساتھ `taira.client.toml` بنائیں:

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| سیٹنگ | مطلب |
| --- | --- |
| `chain` | Taira کی چین آئی ڈی |
| `network_id` | Taira کے جینیسس بلاک کا ہیش؛ ہر دستخط اس سے منسلک ہوتا ہے |
| `[account].profile` | Taira کا ایڈریس فارمیٹ منتخب کرتا ہے؛ نہ چین آئی ڈی اسے منتخب کرتی ہے اور نہ ہوسٹ نیم |
| `public_key` | `public.key` کا مواد |

Taira کے ری سیٹ ہونے سے نیٹ ورک آئی ڈی بدل جاتی ہے۔ اپنی قدر کا موازنہ نیٹ ورک کی بتائی ہوئی قدر اور آپریٹر کے اعلان دونوں سے کریں:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

صرف پڑھنے والی جانچ چلائیں:

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

رائٹس آزمانے سے پہلے Taira کی عوامی تشخیص چلائیں:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

ٹرانزیکشنز بھیجنے سے پہلے فاسیٹ کے ذریعے Taira اکاؤنٹ میں رقم ڈالیں۔ [Taira پر ٹیسٹ نیٹ XOR حاصل کریں](#_4-get-testnet-xor-on-taira) دیکھیں۔

اکاؤنٹ میں رقم آنے کے بعد ایک چھوٹی آزمائشی ٹرانزیکشن بھیجیں:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

کمانڈ فیس کا تخمینہ لیتی ہے، دستخط کرتی ہے، جمع کراتی ہے، اور ٹرانزیکشن کے لاگو ہونے تک انتظار کرتی ہے۔ Taira ایک مشترکہ عوامی ٹیسٹ نیٹ ہے، اس لیے ٹرانزیکشنز کی بھری ہوئی قطار اسے مؤخر یا رد کر سکتی ہے۔ اگر `taira doctor` بھری ہوئی قطار کی اطلاع دے تو ناکامی کو کنفیگریشن کی خرابی سمجھنے سے پہلے انتظار کریں۔ DNS، TLS اور `status = "fail"` والی تشخیص قطار کے مسائل نہیں ہیں۔

## SORA Nexus اکاؤنٹ آئی ڈی بنائیں {#generate-a-sora-nexus-account-id}

SORA Nexus اکاؤنٹ آئی ڈی ایک کینونیکل I105 ایڈریس ہے۔ یہ اکاؤنٹ کی عوامی کلید کی کمٹمنٹ کو ہدف نیٹ ورک کے پریفکس کے ساتھ انکوڈ کرتی ہے، اس لیے کلید ظاہر نہیں ہوتی۔ ایک ہی عوامی کلید Taira اور Minamoto پر مختلف آئی ڈیز میں انکوڈ ہوتی ہے، اور پروڈکشن صارفین کو Minamoto کے لیے الگ کلیدی جوڑا بنانا چاہیے۔

وہ Ed25519 کلیدی جوڑا بنائیں یا لوڈ کریں جو اکاؤنٹ کو کنٹرول کرے گا:

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

عوامی کلید کو Taira اکاؤنٹ آئی ڈی میں تبدیل کریں:

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

Minamoto کی عوامی کلید کو مین نیٹ کے پریفکس کے ساتھ تبدیل کریں:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

جہاں SORA Nexus API یا CLI کمانڈ کینونیکل اکاؤنٹ ID مانگے، مثلاً بیلنس کوئریز، سخت اکاؤنٹ فیلڈز یا عرفی ناموں کی وابستگیوں میں، حاصل شدہ اکاؤنٹ ID استعمال کریں۔ متعلقہ نجی کلید اپنی کلائنٹ ترتیب میں رکھیں اور `[account].profile = "taira"` یا `[account].profile = "minamoto"` سے وہی عوامی نیٹ ورک منتخب کریں۔

صرف آئی ڈی بنانے سے آن چین اکاؤنٹ نہیں بنتا اور نہ اس میں رقم آتی ہے۔ Taira پر فاسیٹ ٹیسٹ نیٹ رائٹس کے لیے اکاؤنٹ بنا کر اس میں رقم ڈال سکتا ہے۔ Minamoto پر مین نیٹ آن بورڈنگ یا ٹریژری کا منظور شدہ عمل استعمال کریں۔

### کلیدوں کی اسٹوریج اور بیک اپ {#key-storage-and-backup}

اکاؤنٹ آئی ڈی اور عوامی کلید شیئر کی جا سکتی ہیں۔ متعلقہ نجی کلید، پاس فریز، سیڈ اور بحالی کے مواد کو لازماً خفیہ رکھیں۔

SORA Nexus اکاؤنٹس کے لیے یہ طریقے اپنائیں:

- نجی کلیدیں انکرپٹ شدہ پاس ورڈ مینیجر، ہارڈ ویئر سے محفوظ کلیدی اسٹور، یا دستخط کی مخصوص سروس میں رکھیں۔ کلیدیں سورس کنٹرول میں کمٹ نہ کریں، اور پروڈکشن کی کلیدیں شیل ہسٹری، لاگز، چیٹ، ٹکٹس یا غیر انکرپٹ شدہ بیک اپس میں نہ چھوڑیں۔
- ہر والٹ یا پروڈکشن دستخط کنندہ کے لیے زیادہ اینٹروپی والا منفرد پاس فریز استعمال کریں۔ پاس فریز پاس ورڈ مینیجر میں یا منقسم تحویل کے عمل کے تحت رکھیں، اسی فائل یا بیک اپ بنڈل میں نہیں جس میں انکرپٹ شدہ نجی کلید ہو۔
- Taira اور Minamoto کی کلیدیں الگ رکھیں۔ Taira کی کلیدوں کو ٹیسٹ نیٹ کا عارضی مواد سمجھیں اور Minamoto کی کلیدوں کو پروڈکشن رقوم پر اختیار۔
- نجی کلید، عوامی کلید، اکاؤنٹ آئی ڈی، اکاؤنٹ پروفائل، اور اکاؤنٹ کی بحالی یا تحویل سے متعلق وہ تمام یادداشتیں بیک اپ کریں جو دستخط کنندہ کو بحال کرنے کے لیے درکار ہوں۔ جس نجی کلید کے ساتھ نیٹ ورک کا سیاق نہ ہو، بحالی کے دوران اس کا غلط استعمال آسانی سے ہو جاتا ہے۔
- پروڈکشن دستخط کنندگان کے لیے کم از کم ایک انکرپٹ شدہ آف لائن بیک اپ اور کسی دوسرے جغرافیائی مقام پر ایک انکرپٹ شدہ بیک اپ رکھیں۔ بیک اپ پر انحصار کرنے سے پہلے صرف پڑھنے والے ایک چھوٹے آپریشن سے بحالی آزمائیں۔
- اگر نجی کلید، پاس فریز، بیک اپ میڈیا یا دستخط کرنے والے ہوسٹ کے افشا ہونے کا امکان ہو تو دستخط کنندہ کی کلید تبدیل کریں یا نیا دستخط کنندہ بنائیں۔

مزید تفصیل کے لیے [کرپٹوگرافک کلیدیں محفوظ رکھیں](/ur/guide/security/storing-cryptographic-keys.md) اور [پاس ورڈ سیکیورٹی](/ur/guide/security/password-security.md) دیکھیں۔

## 4. Taira پر ٹیسٹ نیٹ XOR حاصل کریں {#_4-get-testnet-xor-on-taira}

Taira فاسیٹ آپ کے اکاؤنٹ میں ٹیسٹ نیٹ XOR بھیجتا ہے۔ اگر اکاؤنٹ موجود نہ ہو تو اسے بناتا ہے، اور ٹرانزیکشن فیس بھی وہی ادا کرتا ہے۔

Musubi والیٹ کے ساتھ ایک ہی کمانڈ سب کچھ کر دیتی ہے:

```bash
musubi wallet fund
musubi wallet balance
```

اگر کمانڈ درمیان میں رک جائے تو وہ جرنل کا پاتھ دکھاتی ہے۔ دوسری درخواست بنانے کے بجائے اسی درخواست کی پیروی کے لیے یہ پاتھ `musubi wallet fund --resume <JOURNAL>` کو دیں۔

`taira.client.toml` والے اکاؤنٹ میں براہِ راست رقم ڈالنے کے لیے:

1. فاسیٹ کی پالیسی پڑھیں۔
2. کلیم تیار کریں اور اس پر دستخط کریں۔ CLI فاسیٹ کی پروف آف ورک پہیلی حل کرتا ہے۔
3. کلیم جمع کرائیں اور نتیجے کا انتظار کریں۔

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

پالیسی بتاتی ہے کہ رقم کون جاری کرتا ہے اور کتنی۔ کلیم تیار کرنے سے پہلے جاری کنندہ کا موازنہ اس جاری کنندہ سے کریں جسے نیٹ ورک آپریٹر شائع کرتا ہے۔ `account_faucet_disabled` کوڈ کے ساتھ `503` کا مطلب ہے کہ ڈیپلائمنٹ میں کوئی فاسیٹ نہیں۔

پالیسی غیر دستخط شدہ دریافت کا ڈیٹا ہے۔ خودکاری کو ہر جواب پر اعتماد کے بجائے متوقع اختیار، اثاثے کی تعریف اور رقم مقرر کرنی چاہیے۔ `prepare` ایسا تیار لین دین مسترد کرتا ہے جو آپ کی دی ہوئی قدروں سے مختلف ہو۔

جرنل کی ڈائریکٹری نئی ہونی چاہیے۔ اس میں دستخط شدہ کلیم ہوتا ہے، اس لیے درمیان میں رکی ہوئی درخواست دوسرے کلیم کے بغیر جاری رہ سکتی ہے:

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

ٹرانزیکشنز بھیجنے سے پہلے بیلنس کی تصدیق کریں:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

اگر دعویٰ لاگو ہو گیا ہو مگر اثاثہ ابھی نظر نہ آئے تو تحریری کارروائیوں سے پہلے انتظار کریں اور پڑھنے کی کارروائی دہرائیں۔

فاسیٹ ایک عوامی سروس ہے۔ اگر کوئی درخواست `502` واپس کرے یا ٹائم آؤٹ ہو جائے تو اپنی کلیدیں یا کنفیگریشن بدلنے سے پہلے انتظار کریں۔

فاسیٹ صرف Taira ٹیسٹ نیٹ کی رقوم کے لیے ہے۔ ٹیسٹ نیٹ XOR، فاسیٹ اکاؤنٹس یا Taira کے آزمائشی دستخط کنندگان Minamoto کے ورک فلوز میں استعمال نہ کریں۔

## 5. Minamoto کلائنٹ کنفیگریشن بنائیں {#_5-create-a-minamoto-client-config}

Minamoto استعمال کرنے سے پہلے آپریٹر سے مین نیٹ سروس کے پتے کی تصدیق کریں اور دیکھیں کہ TLS سرٹیفکیٹ میزبان کے نام سے مطابقت رکھتا ہے۔

Minamoto کے لیے الگ کلیدی جوڑا استعمال کریں۔ Taira کی کلیدیں مین نیٹ کے لیے دوبارہ استعمال نہ کریں۔

`minamoto.client.toml` بنائیں:

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

اعلیٰ سطح کا `chain` SORA Nexus مین نیٹ کی چین آئی ڈی ہے۔ `[account].profile = "minamoto"` Minamoto کا I105 چین ڈسکریمننٹ منتخب کرتا ہے؛ اینڈ پوائنٹ کا ہوسٹ نیم اور چین آئی ڈی اسے خود بخود منتخب نہیں کرتے۔

نیٹ ورک آئی ڈی مین نیٹ آپریٹرز سے ایسے ذریعے سے حاصل کریں جس پر آپ کو اعتماد ہو۔ اینڈ پوائنٹ بھی اسے `/v1/accounts/capabilities` پر بتاتا ہے، لیکن اس جواب کو صرف موازنے کے لیے استعمال کریں: کوئی اینڈ پوائنٹ اپنی شناخت خود ثابت نہیں کر سکتا۔

Minamoto کی عوامی کلید کو مین نیٹ کے پریفکس کے ساتھ اس کی کینونیکل I105 اکاؤنٹ آئی ڈی میں تبدیل کریں:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

جب تک مین نیٹ آن بورڈنگ یا گورننس کے عمل کے ذریعے اکاؤنٹ فراہم نہ ہو جائے اور اس میں رقم نہ آ جائے، صرف پڑھنے والی جانچ چلائیں:

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

Taira فاسیٹ کی کمانڈز Minamoto پر نہ چلائیں۔

## 6. Minamoto اکاؤنٹ میں XOR ڈالیں {#_6-fund-a-minamoto-account-with-xor}

Minamoto کی فیس پروڈکشن XOR میں ادا ہوتی ہے، اور Minamoto کا کوئی عوامی فاسیٹ نہیں۔ کنفیگر کیے گئے اکاؤنٹ میں مین نیٹ آن بورڈنگ یا ٹریژری کی منظور شدہ منتقلی کے ذریعے رقم ڈالیں، یا رقم رکھنے والے کسی موجودہ Minamoto اکاؤنٹ سے XOR وصول کریں۔

رائٹ جمع کرانے سے پہلے صرف پڑھنے والی جانچ سے کینونیکل اکاؤنٹ آئی ڈی اور رقم کی موجودگی کی تصدیق کریں۔ Minamoto XOR کو پروڈکشن رقوم سمجھیں: پہلے یہی آپریشن Taira پر آزمائیں، پروڈکشن کی کلیدیں الگ رکھیں، اور یہ نہ سمجھیں کہ مین نیٹ کی ٹرانزیکشن کو ری سیٹ کیا جا سکتا ہے۔

Taira کا XOR Minamoto کی فیس ادا نہیں کر سکتا۔ ٹیسٹ نیٹ کے بیلنس اور فاسیٹ کے کلیم Minamoto پر منتقل نہیں ہوتے۔

## 7. موجودہ ڈیٹا اسپیس کے اندر کام کریں {#_7-work-inside-an-existing-dataspace}

ڈیٹا اسپیس کے اندر موجود لیجر اشیا کے لیے مکمل طور پر متعین ڈومین نام استعمال کریں۔ مثلاً عوامی ڈیٹا اسپیس میں منصوبے کے ڈومین کو یہ صورت استعمال کرنی چاہیے:

```text
apps.universal
```

ڈومین لیز پر ملتا ہے۔ رقم رکھنے والا اکاؤنٹ ایک سال کا کرایہ اور ٹرانزیکشن فیس ادا کر کے کوئی خالی نام حاصل کر سکتا ہے۔ Musubi والیٹ کرائے کا تخمینہ لیتا ہے اور ایک ہی مرحلے میں ڈومین رجسٹر کرتا ہے:

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

جمع کرائے بغیر دستخط کرنے کے لیے `--prepare` شامل کریں، پھر دکھایا گیا جرنل پاتھ `--submit` کو دیں۔

پہلے منصوبے کا فائل کی صورت میں جائزہ لینے کے لیے ڈومین کو JSON انٹینٹ میں بیان کریں اور `iroha` پلانر استعمال کریں۔ [SNS رجسٹرار API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) انٹینٹ کے فیلڈز کی وضاحت کرتا ہے:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

منصوبے کو ایک منٹ کے اندر لاگو کریں، ورنہ اسے دوبارہ بنائیں۔ منصوبہ اپنے نیٹ ورک، مجاز اکاؤنٹ، اور لیجر کی اس حالت سے منسلک ہوتا ہے جس سے وہ بنایا گیا، اس لیے Taira کا منصوبہ Minamoto پر کام نہیں کرتا۔ مین نیٹ کے لیے `minamoto.client.toml` سے الگ منصوبہ بنائیں اور اس کی منظوری دیں۔

اکاؤنٹ کے عرفی نام بھی ڈیٹا اسپیس کا یہی لاحقہ استعمال کرتے ہیں:

```text
alice@apps.universal
alice@universal
```

اکاؤنٹ کے سخت فیلڈز اب بھی کینونیکل I105 اکاؤنٹ آئی ڈیز استعمال کرتے ہیں۔ عرفی ناموں کو پڑھنے میں آسان ایسی بائنڈنگز سمجھیں جن سے کینونیکل اکاؤنٹ آئی ڈیز معلوم ہوتی ہیں۔

## 8. نئی ڈیٹا اسپیس فراہم کریں {#_8-provision-a-new-dataspace}

نیا ڈیٹا اسپیس بنیادی نیٹ ورک میں تبدیلی لاتا ہے، اس لیے بنیادی نیٹ ورک کا آپریٹر اور ڈیٹا اسپیس کا مالک دونوں اس میں حصہ لیتے ہیں۔ آپ ڈیٹا اسپیس کو ایک چھوٹی TOML فائل میں بیان کرتے ہیں، اور `iroha dataspace` کمانڈز اس کا منصوبہ بناتی ہیں، اسے لاگو کرتی ہیں اور جانچتی ہیں۔ نئے ڈیٹا اسپیس کو بنیادی نیٹ ورک کے ویلیڈیٹرز چلاتے ہیں۔

نئی ڈیٹا اسپیس ایک کیٹلاگ تبدیلی ہے جو اس کے پیرنٹ نیٹ ورک پر کمٹ ہوتی ہے، کلائنٹ کی ترتیب نہیں۔ معاون کمانڈ `iroha dataspace plan|apply|status` ہے۔ یہ پیرنٹ نیٹ ورک کے موجودہ تصدیق کنندگان پر کسی نجی ایپلیکیشن کے لیے ایک ڈیٹا اسپیس رجسٹر کرتی ہے۔ اس رن ٹائم کے لیے ایسا HTTPS پیرنٹ درکار ہے جس کے چار موجودہ NPoS تصدیق کنندگان دستخط شدہ جینیسس فہرست سے مطابقت رکھتے ہوں، اور یہ مالک کی فراہم کردہ کمیٹیوں، SSH یا ایج پروویژننگ، اور `[monitor]` ترتیبات کو مسترد کرتا ہے۔ پیرنٹ کے تصدیق کنندگان نئی ڈیٹا اسپیس کی لین پر بلاکس کی تصدیق کرتے ہیں؛ عالمی چین ان بلاکس کو حوالے کے ذریعے ضم کرتی ہے اور ان کی ٹرانزیکشنز کو مشترکہ حالت پر نافذ کرتی ہے، اس لیے یہ ڈیٹا اسپیس آزادانہ طور پر دستخط شدہ ڈیٹا اسپیس روٹ نہیں ہے۔ محدود مرئیت Torii کی پڑھائیوں اور گوسپ پیغامات کو فلٹر کرتی ہے، لیکن پیرنٹ کا ہر تصدیق کنندہ اور مشاہدہ کار پھر بھی اس لین کا ڈیٹا نافذ اور محفوظ کرتا ہے: محدود کا مطلب خفیہ نہیں ہے۔

یہ ورک فلو پروڈکشن نیٹ ورکس کے لیے منظور شدہ نہیں۔ اس کی مشق ٹیسٹ نیٹ ورک پر کریں۔

### پیشگی ضروریات {#prerequisites}

| کون | کیا درکار ہے |
| --- | --- |
| بنیادی نیٹ ورک کا آپریٹر | چار ویلیڈیٹرز جو پروف آف اسٹیک استعمال کرتے ہوں اور HTTPS پر Torii فراہم کرتے ہوں، اور ہر ویلیڈیٹر کے لیے `Committee` اسناد رجسٹر ہوں |
| بنیادی نیٹ ورک کا آپریٹر | ٹرسٹ پروفائل فائل جو نیٹ ورک اور اس کے ویلیڈیٹرز کی شناخت کرتی ہو، اور آپ کو ایسے ذریعے سے بھیجی گئی ہو جس پر آپ کو اعتماد ہو |
| ڈیٹا اسپیس کا مالک | رقم رکھنے والا اکاؤنٹ جس کے پاس `CanSetParameters` ہو، جو ڈیٹا اسپیس کی رجسٹریشن کے لیے درکار ہے |
| ڈیٹا اسپیس کا مالک | آپریٹر کلید جسے ویلیڈیٹرز تصدیق شدہ ریڈز کے لیے قبول کرتے ہوں؛ یہ مالک کی کلید نہیں ہے |

کمانڈز کو ایک عوامی ٹرسٹ پروفائل بھی درکار ہے۔ نیٹ ورک آپریٹر اسے ہر پیرنٹ نیٹ ورک کے لیے `iroha dataspace export-profile` کے ذریعے دستخط شدہ جینیسس، جینیسس کی عوامی چابی، چار تصدیق کنندہ پیئر ریکارڈز، اور آزادانہ طور پر منتخب نیٹ ورک ID، چین ID اور اکاؤنٹ امتیازی قدر سے برآمد کرتا ہے۔ اسے آپریٹر سے کسی قابل اعتماد ذریعے سے حاصل کریں: کسی اینڈ پوائنٹ کے اپنے جوابات اس کا ٹرسٹ روٹ منتخب نہیں کر سکتے۔ جب تک تصدیق کنندگان کی شناختیں اور ان کے بلڈ اور ترتیب کے فنگر پرنٹس مطابقت رکھتے ہوں، اس پیرنٹ پر نئی تعیناتیوں کے لیے پروفائل دوبارہ استعمال کریں۔ تصدیق شدہ نیٹ ورک پڑھائیوں کے لیے ایک الگ آپریٹر اسناد بھی درکار ہیں، جنہیں منتخب تصدیق کنندگان کو اجازت فہرست میں شامل کرنا ہوگا؛ انہیں مالک کی چابی سے الگ رکھیں۔

### ڈیٹا اسپیس بیان کریں {#describe-the-dataspace}

`dataspaces/payments.toml` بنائیں:

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` آپ کی تمام ادائیگیوں کی حد ہے: ناموں کی لیز اور تمام ٹرانزیکشنز۔ مالک کی کلید والی فائل صرف آپ کے لیے قابلِ مطالعہ ہونی چاہیے۔ ڈیٹا اسپیس ڈیفالٹ کے طور پر نجی ہوتا ہے، اور اس کا نام ایک سال کے لیے لیز پر لیا جاتا ہے۔

### منصوبہ بنائیں، لاگو کریں اور جانچیں {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` ویلیڈیٹرز، آپ کی اجازتوں اور آپ کی رقوم کی جانچ کرتا ہے۔ پھر جائزے کے لیے ایک منصوبہ محفوظ کرتا ہے۔ یہ کوئی ٹرانزیکشن نہیں بھیجتا۔
- `apply` ڈیٹا اسپیس کو رجسٹر کرتا ہے، اس کی ملکیت دیتا ہے، اور اس کا نام لیز پر لیتا ہے۔
- `status` نیٹ ورک سے نتیجہ پڑھتا ہے اور کبھی کچھ جمع نہیں کراتا۔

یہ کمانڈز کوئی کلائنٹ کنفیگریشن نہیں لیتیں۔ یہ اپنی حالت `~/.iroha-dataspaces` میں رکھتی ہیں۔ اس ڈائریکٹری کو محفوظ رکھیں: ٹائم آؤٹ کے بعد وہی کمانڈ دوبارہ چلائیں، اور وہ اسی آپریشن کو جاری رکھے گی۔

کارروائی کی شناخت نیٹ ورک، مالک اور ڈیٹا اسپیس کے نام سے اخذ ہوتی ہے، اس لیے کسی دوسرے پیرنٹ، جیسے Minamoto، پر ڈیٹا اسپیس کو اپنی تعریف، ٹرسٹ پروفائل اور کارروائی درکار ہے؛ Taira کی کارروائی کو ترقی نہیں دی جا سکتی۔ منصوبہ بندی اور بحالی کے مکمل قواعد کے لیے [تعیناتی کا معاہدہ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) دیکھیں۔

آپریشن اس وقت مکمل ہوتا ہے جب `status` میں `deployment_complete` کی قدر `true` ہو۔ اس کے بعد نیا ڈیٹا اسپیس عوامی کیٹلاگ میں بھی نظر آتا ہے:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

[ڈیٹا اسپیس ڈیپلائمنٹ کی تصریح](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) میں ٹرسٹ پروفائل، بحالی اور تصدیق کی تفصیل موجود ہے۔ آپریٹرز یہ بھی جانچ سکتے ہیں کہ آیا ہر لین کے پاس اپنا مینی فیسٹ ہے:

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## متعلقہ صفحات {#related-pages}

- [Iroha 3 انسٹال کریں](/ur/get-started/install-iroha.md)
- [CLI سے Iroha 3 چلائیں](/ur/get-started/operate-iroha-via-cli.md)
- [نجی ڈیٹا اسپیس کی فیس اسپانسر کریں](/ur/get-started/private-dataspace-fee-sponsor.md)
- [Torii اینڈ پوائنٹس](/ur/reference/torii-endpoints.md)
- [جینیسس کا حوالہ](/ur/reference/genesis.md)
- [SORA Nexus کا وائٹ پیپر](/downloads/sora-nexus-whitepaper.pdf) (PDF، انگریزی میں)
