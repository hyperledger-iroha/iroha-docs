---
translation_locale: ur
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 6dd64043891b0b87953a5b5eb7e1e6bd73bc99a56ffd23de645480b8069d5f6a
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Musubi کے Kotodama پیکجز {#musubi-kotodama-packages}

Musubi، Iroha کی اسمارٹ کنٹریکٹ زبان Kotodama کا پیکج مینیجر اور کنٹریکٹ ٹول ہے۔ یہ آپ کے کمپیوٹر پر کنٹریکٹ بناتا، کمپائل کرتا اور ٹیسٹ کرتا ہے، اسے نیٹ ورک پر ڈیپلائے کرتا ہے، اور کال کرتا ہے۔

Musubi مشترکہ لائبریریوں کا بھی انتظام کرتا ہے۔ یہ آن چین ڈیپنڈنسیز کا عین گراف متعین کرتا ہے، SoraFS کے سورس آرکائیوز کی توثیق کرتا ہے، کینونیکل CAR آرکائیوز بناتا ہے، اور Iroha کے ذریعے ناقابلِ تبدیل ریلیزز شائع کرتا ہے۔

Musubi تب استعمال کریں جب آپ کو یہ کام کرنے ہوں:

- Kotodama کنٹریکٹ بنانا، ٹیسٹ کرنا، ڈیپلائے کرنا اور کال کرنا
- مرتب شدہ معاہدے کے لیے ٹائپ شدہ TypeScript، Swift یا Kotlin کلائنٹس تیار کریں
- دوبارہ قابل استعمال Kotodama لائبریریاں شائع کریں
- `Musubi.lock` میں بالواسطہ ڈیپنڈنسیز سمیت عین گراف پن کرنا
- SoraFS آرکائیوز کی حتمی کمٹمنٹس سے ڈیپنڈنسی کا سورس دوبارہ تشکیل دینا
- ایک پیکج یا کئی پیکجز والا ورک اسپیس بلڈ اور ٹیسٹ کرنا
- آن چین رجسٹری کے ذریعے پیکجز کا معائنہ کرنا، انہیں شائع یا ینک کرنا، ان کی دیکھ بھال کرنا یا انہیں عرفی نام دینا

## Musubi انسٹال کریں {#install-musubi}

Iroha ریپوزٹری کی روٹ ڈائریکٹری سے کمانڈ بلڈ کریں:

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## کنٹریکٹ بنائیں اور ٹیسٹ کریں {#create-and-test-a-contract}

`musubi new` ایسا پیکج بناتا ہے جو پہلے ہی کام کرتا ہے: ایک کاؤنٹر کنٹریکٹ، چار ٹیسٹس، ایک README اور ایک `.gitignore`۔

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` خرابیاں تلاش کرتا ہے، `test` آپ کے کمپیوٹر پر Iroha ورچوئل مشین میں ٹیسٹس چلاتا ہے، اور `build` بائٹ کوڈ `target/kotodama/local/counter/dev/counter.to` میں لکھتا ہے۔ ان میں سے کسی کمانڈ کو نیٹ ورک یا والیٹ درکار نہیں۔

`Counter` seiyaku میں ایک عددی کاؤنٹر، ایک `hajimari` فعال کاری ہک، اعلان کردہ `Increment` اجازت سے محفوظ ایک `increment` انٹری پوائنٹ، اور ایک عوامی `current` ویو ہے۔ چار ٹیسٹ فعال کاری، کامیاب اپ ڈیٹس، نام سے متعین معاہدہ خرابی، اور غیر مجاز کال کرنے والے کی تردید کا احاطہ کرتے ہیں۔ ان کا آزمائشی ڈیٹا انسٹینس اجازت اور لائف سائیکل اجازت واضح طور پر دیتا ہے، اس لیے مقامی ٹیسٹوں کو کسی والیٹ، رجسٹری یا چلتے ہوئے نیٹ ورک کی ضرورت نہیں۔

ایک ٹیسٹ چلانے کے لیے `musubi test --filter owner_raises_the_count --exact` استعمال کریں۔ پہلے سے موجود ڈائریکٹری میں پیکج بنانے کے لیے `musubi init` استعمال کریں۔

## جانچ، ٹیسٹ اور معائنہ {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

ورک اسپیس میں `--workspace` ہر رکن کو منتخب کرتا ہے اور `-p namespace/package` ایک پیکیج منتخب کرتا ہے۔ `--manifest-path PATH` آبائی ڈائریکٹریوں کی تلاش کے بجائے ایک واضح مینی فیسٹ کا نام دیتا ہے۔ `--format json` ایک ورژن شدہ دستاویز لکھتا ہے؛ `--format sarif` `check`، `build` اور `test` پر لاگو ہوتا ہے اور وہی Kotodama تشخیصات رکھتا ہے۔

Kotodama لِنٹس بطور طے شدہ انتباہ دیتے ہیں۔ `[lints]` ٹیبل ہر لِنٹ نام کے لیے ایک سطح مقرر کرتا ہے:

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

جس پیکیج کا اپنا ٹیبل نہ ہو وہ اپنی ورک اسپیس روٹ کا ٹیبل استعمال کرتا ہے۔ `musubi check`، `build` اور `test` ایک بار چلانے کے لیے `--deny-warnings` قبول کرتے ہیں۔ `koto explain --list` تشخیصی کوڈز اور لِنٹس کی فہرست دیتا ہے، اور `koto explain K5013` کسی ایک کی وضاحت کرتا ہے؛ [Kotodama تشخیصات](/ur/reference/kotodama-diagnostics.md) بھی دیکھیں۔

مقامی `check`، `build` اور `test` میں اکاؤنٹ ایڈریس کا چین امتیازی نمبر بطور طے شدہ `753` ہوتا ہے۔ ورک اسپیس کا نیٹ ورک بندھن، `--network taira` جیسا بلٹ اِن پروفائل، `--config` کے ساتھ دی گئی کلائنٹ ترتیب، یا واضح `--chain-discriminant` کوئی دوسری قدر منتخب کر سکتا ہے۔ `--zk` منتخب معاہدوں اور ٹیسٹوں کے لیے Kotodama کی ZK سطح فعال کرتا ہے؛ ایڈیٹر سرور بھی یہی اختیار قبول کرتا ہے۔

ایسا معاہدہ جس کے عوامی انٹری پوائنٹس `crypto::private_input` تک پہنچ سکیں، کسی ایسے پروور یا مقامی ٹیسٹ ہوسٹ کا محتاج ہے جو خام نجی گواہیاں فراہم کرے۔ بلڈز متاثرہ انٹری پوائنٹس کے ساتھ `W_PROVER_PRIVATE_INPUT` رپورٹ کرتے ہیں، اور Musubi آرٹیفیکٹ کو تعینات کرنے سے انکار کرتا ہے کیونکہ پروڈکشن اتفاق رائے کے ہوسٹس یہ گواہیاں فراہم نہیں کر سکتے۔ صرف `--zk` سے ایسا نہیں ہوتا۔ ثبوت اتفاق رائے کے ہوسٹ سے باہر تیار کریں اور ایسا معاہدہ تعینات کریں جو عوامی ثبوتوں کی تصدیق کرے۔ متعین آخری تاریخوں، عوامی ایپوک بیجوں اور مکمل کمٹمنٹ مثال کے لیے [تعینیت اور بے ترتیبی](/ur/guide/tutorials/randomness.md) دیکھیں۔

## کلائنٹ کوڈ بنائیں {#generate-client-code}

`musubi bindgen` کمپائل شدہ کنٹریکٹ پڑھتا ہے اور ایپلیکیشن کے لیے درخواستوں کے ٹائپ شدہ بلڈرز اور نتائج کے ڈیکوڈرز لکھتا ہے:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language kotlin --out bindings/Counter.kt
```

ہر فائل کو مطابقت رکھنے والے Iroha SDK کے ساتھ استعمال کریں۔ تیاری کا عمل آرٹیفیکٹ کی تصدیق کرتا ہے اور اس کے تصدیق شدہ دلیل اور واپسی کے اسکیما پڑھتا ہے؛ الگ تھلگ مینی فیسٹ قبول نہیں کیا جاتا۔ مختلف پیکیجز کی نام سے متعین اقسام الگ رہتی ہیں۔ ہر تیار شدہ بلڈر عین کوڈ ہیش، انٹری پوائنٹ اور اسکیما رکھتا ہے، اور جانچے گئے نتیجہ ڈیکوڈر کے ساتھ ویو، کال، فعال کاری (`hajimari`) یا اپ گریڈ (`kaizen`) کی الگ درخواستی قسم واپس کرتا ہے۔

بلڈرز نہ دستخط کرتے ہیں، نہ فیس چنتے ہیں اور نہ تعیناتی کا ایڈریس منتخب کرتے ہیں۔ مطابقت رکھنے والی SDK کارروائی منتخب کریں اور جانچیں کہ ہدف کا فعال کوڈ ہیش تیار شدہ کلائنٹ سے مطابقت رکھتا ہے۔ Kotodama کی `int`، اعشاری اور مقدار کی اقدار SDKs کی بغیر نقصان والی عددی اقسام استعمال کرتی ہیں؛ انہیں فلوٹنگ پوائنٹ اعداد میں تبدیل نہ کریں۔ TypeScript JSON ترسیل `DataSpaceId` کو صرف JavaScript کی محفوظ عدد صحیح کی حد میں قبول کرتی ہے، جبکہ Swift اور Kotlin پوری غیر دستخط شدہ 64 بٹ حد محفوظ رکھتے ہیں۔

## ماخذ لائبریریوں کا دوبارہ استعمال {#reuse-source-libraries}

معاہدہ پروجیکٹ کے ساتھ ایک واضح عوامی انٹرفیس والی لائبریری بنائیں:

```bash
cd ..
musubi new arithmetic --template library --export twice
```

لائبریری مینی فیسٹ میں یہ شامل ہے:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

`arithmetic/src/lib.ko` میں تیار شدہ TODO فنکشن کو بدل دیں:

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

لائبریری ایک `module` ہے۔ یہ فنکشنز، مستقل اقدار، اسٹرکٹس، اینوم اقسام اور خرابی کی اینوم اقسام برآمد کر سکتی ہے؛ دیگر اعلانات نجی رہتے ہیں۔ ماڈیول اور پیکیج کی شناختیں نام سے متعین قسم کی شناخت کا حصہ رہتی ہیں۔ مستقل حالت اور لائف سائیکل ہکس کسی `seiyaku` معاہدہ ہدف میں ہوتے ہیں۔

معاہدہ پروجیکٹ پر واپس جائیں اور مقامی انحصار شامل کریں:

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

پاتھ انحصارات کو ایک ورک اسپیس روٹ کے نیچے رہنا چاہیے۔ دو الگ الگ ہم سطح پیکیجز کے لیے `--create-workspace` ایک پیرنٹ `Musubi.toml` لکھتا ہے جو دونوں کو اراکین کے طور پر درج کرتا ہے۔ یہ ان پیکیجز کو مسترد کرتا ہے جن کے پاس پہلے سے نیٹ ورک بندھن، تعیناتی یا کال کے جرنل، یا اشاعت کی حالت ہو، اور یہ ہر اس رکن `Musubi.lock` کو درج کرتا ہے جسے ورک اسپیس اب نہیں پڑھتی تاکہ آپ اسے حذف کر سکیں۔ اگر ورک اسپیس پہلے سے موجود ہو تو دونوں پیکیجز کو اس کے `members` میں درج کریں اور `--create-workspace` چھوڑ دیں۔

انحصار کا عرفی نام برآمد شدہ ناموں کو معاہدے کے لیے دستیاب کرتا ہے، اس لیے اس کا سورس `arithmetic::twice(3)` کو کال کر سکتا ہے۔ غیر برآمد شدہ نام کی کال مسترد کر دی جاتی ہے۔ رجسٹری انحصارات، [مقامی ورک فلو](#local-workflow) کی طرح، کینونیکل پیکیج سلیکٹر اور ورژن کی شرط استعمال کرتے ہیں۔

مرتب شدہ انٹرفیس کی درآمد، `import seiyaku "./interfaces/pool.to" as Pool;`، درآمد کرنے والے پیکیج سے مکمل `.to` آرٹیفیکٹ پڑھتی ہے۔ Musubi یہی عین بائٹس پیکیج کی سورس فہرست اور کمٹمنٹ میں شامل کرتا ہے؛ الگ تھلگ JSON مینی فیسٹ آرٹیفیکٹ کا متبادل نہیں ہے۔ [زبان کا تعارفی دورہ](/ur/guide/tutorials/kotodama.md#typed-contract-calls-and-events) درآمد شدہ انٹرفیسز کے ذریعے ٹائپ شدہ کالز دکھاتا ہے۔

## کنٹریکٹ ڈیپلائے کریں اور کال کریں {#deploy-and-call-a-contract}

یہ مراحل `../localnet` میں موجود [مقامی نیٹ ورک](/ur/guide/tutorials/index.md#prepare-a-local-network) استعمال کرتے ہیں۔ پہلے Musubi کو ایک والیٹ دیں، اور کنٹریکٹ کے نام کے لیے ایک ڈومین حاصل کریں:

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi والیٹس کو آپ کے پروجیکٹ سے باہر ایک نجی ڈائریکٹری میں رکھتا ہے۔ عوامی ٹیسٹ نیٹ کے لیے اس کے بجائے `musubi wallet create` اور `musubi wallet fund` استعمال کریں: یہ Taira پر اکاؤنٹ بناتے ہیں اور فاسیٹ سے اس میں رقم ڈالتے ہیں۔

پیکج کو نیٹ ورک سے جوڑیں اور کنٹریکٹ کو ایک آن چین نام دیں۔ پھر اسے ڈیپلائے کریں:

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` فائل `Musubi.networks.toml` لکھتا ہے۔ اس میں نیٹ ورک آئی ڈی اور والیٹ کنفیگریشن کا پاتھ محفوظ ہوتا ہے، کلید کبھی نہیں۔

`deploy` کنٹریکٹ کو `production` پروفائل کے ساتھ دوبارہ بلڈ کرتا ہے، فیس دکھاتا ہے، ٹرانزیکشنز بھیجتا ہے، اور ان کے `Applied` ہونے تک انتظار کرتا ہے۔ کاؤنٹر ایک `hajimari` ہک ڈیکلیئر کرتا ہے، جو اس کی ابتدائی حالت مقرر کرتا ہے۔ جب تک یہ ہک نہ چل جائے، کنٹریکٹ ہر دوسری کال رد کر دیتا ہے۔ `--activate` اسے ڈیپلائمنٹ کے بعد چلاتا ہے۔

`--max-fee` وہ زیادہ سے زیادہ رقم ہے جو آپ ہک کے لیے ادا کرنے پر راضی ہیں، اس اثاثے میں جسے `--max-fee-asset` نامزد کرتا ہے۔ اوپر دی گئی آئی ڈی تیار کردہ مقامی نیٹ ورک پر XOR کی ہے۔ کنٹریکٹ کال پہلے اپنی پوری گیس کی حد کی فیس مختص کرتی ہے، جو وہاں تقریباً 75 XOR ہے، اور پھر صرف استعمال شدہ گیس کی ادائیگی کرتی ہے، جو اس کنٹریکٹ کے لیے 1 XOR سے کم ہے۔

کاؤنٹر صرف ان اکاؤنٹس کو اپنی قدر بدلنے دیتا ہے جن کے پاس اس کی `Increment` اجازت ہو۔ یہ فائل `increment.json` کے نام سے محفوظ کریں، اور اس میں `deploy` کا دکھایا ہوا کنٹریکٹ ایڈریس لکھیں:

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

`payload` کو خالی جگہوں کے بغیر ایک ہی سطر میں رکھیں۔ CLI اسے صرف [کینونیکل JSON](/ur/blockchain/metadata.md#json-input-for-the-cli) کی شکل میں قبول کرتا ہے۔

اپنے اکاؤنٹ کو اجازت دیں، کنٹریکٹ کال کریں، اور نتیجہ پڑھیں:

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

`int` آرگیومنٹس کو اعشاری اسٹرنگز کی شکل میں لکھیں، جیسے `"1"`۔ `call` دستخط کرنے سے پہلے کال کی نقلی آزمائش کرتا ہے، اور آزمائش ناکام ہو تو رک جاتا ہے۔ `view` حالت پڑھتا ہے اور اس کی کوئی لاگت نہیں۔

کال کرنے والے کی اجازتیں اور معاہدے کی اپنی اثر اجازتیں الگ ہیں۔ کال کرنے والے کو اعلان کردہ اجازت دینے سے معاہدے کا اکاؤنٹ لیجر کارروائیاں انجام نہیں دے سکتا؛ ان اثرات کے لیے معاہدے کے اپنے پاس اجازتیں ہونی چاہییں۔

### رکی ہوئی ڈیپلائمنٹ بحال کریں {#recover-an-interrupted-deployment}

`deploy` اور `call` دستخط شدہ ٹرانزیکشنز کو بھیجنے سے پہلے `target/` کے تحت ایک جرنل میں محفوظ کرتے ہیں۔ اگر کمانڈ رک جائے تو اس جرنل کے پاتھ کے ساتھ جاری رکھیں:

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

پھر Musubi انہی ٹرانزیکشنز کو آگے بڑھاتا ہے؛ وہ نئی ٹرانزیکشنز پر دستخط نہیں کرتا۔ `--prepare` بھیجے بغیر جرنل بناتا ہے، اور `--cancel <JOURNAL>` ایسا منصوبہ ختم کر دیتا ہے جو کبھی بھیجا نہیں گیا۔

## نیٹ ورک سے منسلک کریں اور تعینات کریں {#bind-a-network-and-deploy}

ایسا فنڈ شدہ اکاؤنٹ استعمال کریں جس کی کلائنٹ ترتیب پروجیکٹ سے باہر ہو، اور ایسا عرفی نام جس کا وہ انتظام کر سکے۔ ایگزیکیوٹر عین عرفی نام یا اس کے پیرنٹ دائرے کے لیے `CanManageAccountAlias` کا تقاضا کرتا ہے، جیسا کہ [اسمارٹ کنٹریکٹ بنائیں اور تعینات کریں](/ur/cookbook/smart-contracts.md#troubleshooting) میں بیان کیا گیا ہے۔ نیٹ ورک اور معاہدہ ہدف کا عرفی نام منسلک کریں:

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

`counter::your-domain.universal` کو اپنی ملکیت والے ڈومین میں کسی عرفی نام (`name::domain.dataspace`) سے بدلیں۔ بندھن نیٹ ورک کی شناخت، ایڈریس پروفائل، فیس ادا کنندہ، کلائنٹ ترتیب کا حوالہ اور ہدف کا عرفی نام درج کرتا ہے، اور ورک اسپیس کا طے شدہ بن جاتا ہے۔ پیکیج نیم اسپیسز اور تعیناتی کے عرفی نام آزادانہ طور پر منتخب کیے جاتے ہیں۔

تبدیلی والی کالز کے لیے فیس کی محدود مجموعی اجازت درکار ہے۔ اوپر کا نیٹ ورک بندھن فیس ادا کنندہ تو درج کرتا ہے لیکن فیس کی زیادہ سے زیادہ حدیں نہیں، اس لیے فیس کی حد کے فلیگز دیں: `FEE_ASSET` کو وصول کیے جانے والے اثاثے کی تعریف کی ID پر اور `MAX_FEE` کو ایسی مثبت مجموعی حد پر مقرر کریں جو کال اور کسی بھی لائف سائیکل خود اجازت کا احاطہ کرے۔ `musubi call` دستخط سے پہلے موجودہ حالت پر سمیولیشن چلاتا ہے اور سمیولیٹ شدہ گیس سے گنجائش کے ساتھ گیس کی حد اخذ کرتا ہے؛ `--gas-limit` اسے واضح طور پر مقرر کرتا ہے۔ جو کال پہلے اپنی لائف سائیکل اجازت دیتی ہے اس کی پیشگی سمیولیشن نہیں ہو سکتی، اور جب تک `--gas-limit` نہ دیا جائے وہ 1,500,000 گیس استعمال کرتی ہے۔

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
```

JSON `int` دلائل کینونیکل اعشاری اسٹرنگز ہوتے ہیں، اس لیے `step` کی قدر `"1"` ہے۔ `--args-file PATH` یہی نامزد دلائل والا آبجیکٹ فائل سے پڑھتا ہے۔ جب ترتیب دیے گئے کال کرنے والے کے پاس یہ ابھی موجود نہ ہو تو فعال کاری کی کال پہلے `hajimari` کے لیے عین `CanInvokeContractEntrypoint` خود اجازت تیار کرتی ہے؛ کال ورک فلو کبھی `Increment` نہیں دیتا۔ `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` ایک ہی کمانڈ میں تعینات اور فعال کرتا ہے۔ اس ابتدائی ڈھانچے کے لیے `Increment` کی اجازت فعال کاری کے بعد دی جا سکتی ہے۔

## پیکجز کے نام {#package-names}

پیکج کے کینونیکل سلیکٹرز کی شکل یہ ہے:

```text
namespace/package
```

عین ریلیز کے آئیڈینٹیفائرز میں ورژن بھی شامل ہوتا ہے:

```text
namespace/package@version
```

نیم اسپیس سے پہلے `@` نہیں آتا۔ نیم اسپیس یا تو `universal` جیسا بنیادی ڈیٹا اسپیس ہوتا ہے یا `dex.universal` جیسا ڈومین کے ساتھ لکھا گیا ڈیٹا اسپیس۔ پیکج کا دعویٰ کیے جانے سے پہلے لیجر اس ساختی نیم اسپیس کو ایک مستقل ہوم ڈیٹا اسپیس سے منسلک کرتا ہے۔

## مینی فیسٹ اور لاک فائل {#manifest-and-lockfile}

پیکج پہلی ریلیز کا بند `Musubi.toml` اسکیما استعمال کرتا ہے۔ مینی فیسٹ میں `manifest-version = 1`، Kotodama ایڈیشن `"1"` اور IVM ABI ورژن `1` ڈیکلیئر ہونے چاہییں؛ مینی فیسٹ یا ABI کا کوئی متبادل موڈ نہیں۔

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

یہ مثال ایک لائبریری ہے۔ پیکج کنٹریکٹس اور ٹیسٹس بھی ڈیکلیئر کر سکتا ہے:

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

ہر معاہدہ ہدف ایک `.ko` سورس فائل کا نام دیتا ہے اور ایک آرٹیفیکٹ تیار کرتا ہے۔ ٹیسٹ ہدف کسی ٹیسٹ فائل یا ٹیسٹ فائلوں کی ڈائریکٹری کا نام دیتا ہے۔ ابتدائی ڈھانچے کا ٹیسٹ ماڈیول `koto_test { target: "../contracts/counter.ko" }` کے ذریعے اپنا معاہدہ منتخب کرتا ہے، اور اس کی کالز `arguments: { step: 2 }` جیسے ٹائپ شدہ دلائل کے ریکارڈ بھیجتی ہیں۔

`[lints]` ٹیبل کمپائلر کے ہر لنٹ کا لیول مقرر کرتا ہے، مثلاً `unused-local = "deny"`۔ `koto explain --list` لنٹس کی فہرست دکھاتا ہے۔ کئی پیکجز ایک ساتھ بلڈ کرنے کے لیے انہیں ایک ایسی ڈائریکٹری کے تحت رکھیں جس کی `Musubi.toml` میں `members` والا `[workspace]` ٹیبل ہو۔

ڈیپنڈنسیز میں عین ورژنز، کیرٹ یا ٹلڈا کی شرائط، `1.*` جیسے وائلڈ کارڈز، اور `>=1.0.0,<2.0.0` جیسے کوما سے الگ کیے گئے موازنے کے سیٹس استعمال ہو سکتے ہیں۔ ڈیپنڈنسی ٹیبل کی کلید پیرنٹ پیکج کے اندر امپورٹ کا مقامی عرفی نام ہے؛ `package` ہمیشہ رجسٹری کا کینونیکل سلیکٹر ہوتا ہے۔

`Musubi.lock` گراف کو جینیسس سے اخذ کردہ عین `NetworkId` اور رجسٹری کے ایک حتمی اسنیپ شاٹ سے منسلک کرتی ہے۔ اس میں ورک اسپیس کے منتخب بنیادی پیکجز اور ناقابلِ تبدیل ریلیز نوڈز درج ہوتے ہیں، جن میں ریلیز، سورس، انٹرفیس، آرکائیو، ABI اور ڈیپنڈنسی کے ہر عین تعلق کی کمٹمنٹس شامل ہیں۔ جب حل شدہ گراف کو ضرورت ہو تو ایک ہی پیکج کے متوازی ورژنز کی اجازت ہے۔

## Taira سے SoraFS مواد کا حصول کنفیگر کریں {#configure-taira-sorafs-fetching}

آپ کو اس حصے کی ضرورت صرف اس وقت ہے جب کوئی پیکج رجسٹری کی کسی لائبریری پر منحصر ہو۔

Taira اس ورک فلو کے لیے عوامی ٹیسٹ نیٹ ہے۔ Taira کی ایسی کلائنٹ کنفیگریشن سے شروع کریں جس میں ریپوزٹری میں موجود چین اور جینیسس سے اخذ کردہ نیٹ ورک کی موجودہ پن شدہ شناخت ہو، پھر نیچے دی گئی فراہم کنندہ کے لیے مخصوص تصدیق شدہ فیچ بائنڈنگز شامل کریں۔ Taira کے ری سیٹ سے `NetworkId` بدل سکتا ہے؛ اسے چین کے مستقل UUID سے اخذ کرنے کے بجائے دستخط شدہ ڈیپلائمنٹ پروفائل سے تازہ کریں۔ اکاؤنٹ کے دستخط کا مواد اور فراہم کنندہ کی آپریٹر کلیدیں ایسی فائلوں میں رہنی چاہییں جو چلنے کے وقت پڑھی جائیں اور جن تک صرف مالک کی رسائی ہو۔

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"

[musubi.fetch]
network_id = "<TAIRA_NETWORK_ID>"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Taira کے ری سیٹ ہونے سے نیٹ ورک آئی ڈی بدل جاتی ہے۔ اپنی قدر کا موازنہ نیٹ ورک کی بتائی ہوئی قدر اور آپریٹر کے اعلان دونوں سے کریں:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

عوامی ٹیسٹ نیٹ کے روٹ ایڈریس سے Taira کے قبول شدہ فراہم کنندگان معلوم کریں:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

فراہم کنندگان کا کیٹلاگ ان کی شناختیں اور اعلان کردہ اینڈ پوائنٹس دیتا ہے۔ متعلقہ آپریٹر کی اجازت منتخب کردہ فراہم کنندہ سے حاصل کریں۔ رن ٹائم اس کلید سے محدود اسٹریم ٹوکنز کی درخواست کرتا ہے؛ یہ ٹوکنز نہ CLI کے آرگیومنٹس ہیں اور نہ لاک فائل کا مواد۔

Taira ویلیڈیٹر کا پن URL، `url` کے طور پر استعمال نہ کریں۔ ریپوزٹری میں موجود کنفیگریشن والے ویلیڈیٹرز میں شامل SoraFS اسٹوریج غیر فعال ہے۔ ان کے `https://taira-validator-{1,2,3,4}.sora.org` اینڈ پوائنٹس پن کی رجسٹریشن قبول کرتے ہیں، جبکہ آرکائیو منتخب کردہ قبول شدہ فراہم کنندہ کے HTTPS اوریجن سے پڑھے جاتے ہیں۔

## مقامی ورک فلو {#local-workflow}

لائبریری پیکج بنائیں، ایک ڈیپنڈنسی شامل کریں، اور ہر مرحلہ اوپر والے حصے کی کلائنٹ کنفیگریشن کے ساتھ چلائیں:

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` رجسٹری کا حتمی گراف حل کرتا ہے، اجازت ہو تو `Musubi.lock` کو اپ ڈیٹ کرتا ہے، اور SoraFS کے تصدیق شدہ مقامات سے ناقابلِ تبدیل مقامی کیش بھرتا ہے۔ `check`، `build`، `test` اور `package` اپنے کام سے پہلے گراف اور کیش کی یہی جانچیں کرتے ہیں۔

لاک فائل کی ہر تبدیلی رد کرنے کے لیے `--locked` استعمال کریں۔ `--offline` صرف تب استعمال کریں جب رجسٹری انڈیکس اور ہر مطلوبہ آرکائیو پہلے سے کیش میں ہوں۔ `--frozen` ان دونوں پابندیوں کو یکجا کرتا ہے۔ آف لائن موڈ میں کیش میں فائل نہ ملے تو کمانڈ ناکام ہو جاتی ہے؛ Musubi کبھی غیر حل شدہ لاک فائل نہیں لکھتا۔

انحصار کے سورسز کو `math::add()` جیسی مکمل نام والی کالز کو متعین اندرونی Kotodama ناموں میں دوبارہ لکھ کر منسلک کیا جاتا ہے۔ کسی غیر برآمد شدہ نام کی انحصاری کال مسترد کر دی جاتی ہے۔ درآمد شدہ لائبریریاں صرف اپنی اعلان کردہ برآمدات ظاہر کرتی ہیں؛ مقامی `[[contract]]` اور `[[test]]` اہداف واضح پیکیج اہداف رہتے ہیں۔

## کیش کی تصدیق اور مرمت {#cache-verification-and-repair}

عوامی کیش کمانڈز رجسٹری میں کمٹ شدہ ناقابلِ تبدیل آرکائیوز پر کام کرتی ہیں:

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` خراب ہو جانے والے قابلِ اعتماد ذیلی اندراجات کو قرنطینہ کرتا ہے، اور جب فراہم کنندہ کے حتمی شواہد اجازت دیں تو عین وہی آرکائیوز دوبارہ حاصل کرتا ہے۔ لائیو اور غیر خالی کیش میں تبدیلی کی صورت میں صفائی جان بوجھ کر محفوظ طور پر رد ہو جاتی ہے؛ درجہ بند امیدواروں کا معائنہ کرنے کے لیے `--dry-run` استعمال کریں۔

## پیکجنگ اور اشاعت {#packaging-and-publishing}

آرکائیو لکھنے سے پہلے شامل ہونے والی فائلوں کے صاف مجموعے کا معائنہ کریں، پھر کینونیکل پیکج بنائیں:

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` فائل `target/package/<namespace>-<name>-<version>.car` لکھتا ہے۔ CAR پیکج کے کینونیکل مینی فیسٹ، ریلیز کے سیمینٹک مینی فیسٹ، تصدیق کے عین لاک، سورس ٹری، انٹرفیس ڈائجسٹ اور SoraFS آرکائیو کی کمٹمنٹ کو آپس میں منسلک کرتا ہے۔ پہلی ریلیز کے CLI میں الگ سے `pack`، `--car-out`، `--sorafs-manifest-out` یا `--source-plan-out` کمانڈز نہیں ہیں۔

اشاعت نیٹ ورک کا ایک دستخط شدہ عمل ہے جسے رکنے کے بعد وہیں سے جاری رکھا جا سکتا ہے۔ منتخب `client.toml` میں اکاؤنٹ اور Taira نیٹ ورک کی کنفیگریشن کے علاوہ مطلوبہ `[musubi.publication]` بائنڈنگز بھی ہونی چاہییں:

| کلید | قدر |
| --- | --- |
| `seed_ingress_url` | آرکائیو وصول کرنے والی سروس کا HTTPS ایڈریس |
| `storage_coordinator_url` | اسے پن اور ریپلیکیٹ کرنے والی سروس کا HTTPS ایڈریس |
| `ingress_broker` | قبول شدہ اِن گریس سروس کی اکاؤنٹ آئی ڈی |
| `seed_provider` | پہلے SoraFS اسٹوریج فراہم کنندہ کی آئی ڈی |
| `expected_policy_revision` | رجسٹری پالیسی کا وہ ریویژن جس کی آپ توقع کرتے ہیں |
| `provider_gateways` | ہر فراہم کنندہ کے لیے: `provider_id`، `url` اور `attestation_url` |
| `request_timeout_ms` | درخواست کا اختیاری ٹائم آؤٹ |
| `namespace_delegation_file` | اختیاری ثبوت کہ نیم اسپیس کا مالک آپ کو شائع کرنے دیتا ہے |

یہ قدریں رجسٹری کے آپریٹر سے حاصل کریں۔ پیکج کا نیم اسپیس لیجر پر رجسٹر ہونا چاہیے، اور `musubi publish` عارضی نیم اسپیس `local` کو رد کر دیتا ہے۔ ورک اسپیس کے صرف ایک رکن کو پیکج کریں:

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

`--detach` استعمال کریں تاکہ کمانڈ آپریشن جرنل اور سیڈ اِن گریس کی حد پائیدار طور پر محفوظ ہوتے ہی واپس آ جائے۔ پائیدار آپریشن کو `publish --resume <operation-id> --config client.toml` سے جاری رکھیں۔ اس سے محدود `--recover <operation-id>` راستہ صرف ایسے اچھوتے جرنل کی غائب، ناقابلِ تبدیل معاون فائلیں دوبارہ بناتا ہے جو ابھی اِن گریس تک نہ پہنچا ہو۔ اشاعت کے لیے کوئی `--dry-run` یا عمومی عوامی اپ لوڈ کا متبادل نہیں؛ مقامی پیشگی جانچ کے لیے `package --list` اور `package` چلائیں۔

## رجسٹری کی کوئریز اور لائف سائیکل {#registry-queries-and-lifecycle}

Taira کی اسی کلائنٹ کنفیگریشن سے حتمی رجسٹری میں تلاش کریں اور اس کا معائنہ کریں:

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

ینک کرنے سے ناقابلِ تبدیل ریلیز نئی ریزولوشنز سے خارج ہو جاتی ہے، جبکہ موجودہ عین لاکس سے وہی نتیجہ دوبارہ حاصل ہوتا رہتا ہے۔ پہلے ینک کا موجودہ ریویژن پڑھیں، پھر موازنہ کر کے مقرر کرنے والی تبدیلی جمع کرائیں۔ یہ ریویژن `/v1/musubi/queries/exact-release` کوئری کے نتیجے میں `revisions.yank` ہے:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

اس حالت کو واپس بدلنے کے لیے اسی پیکج، ورژن اور تازہ پڑھے گئے ریویژن کے ساتھ `unyank` استعمال کریں۔ پیکج کی ملکیت اور مینٹینر کے کردار شائع کرنے، ینک کرنے، میٹا ڈیٹا اور آرکائیو کے مقامات کی اجازتیں کنٹرول کرتے ہیں۔ گلوبل عرفی ناموں کی اپنی قیمت والی رجسٹریشن، ہدف بدلنے کی تاریخ، اور موازنہ کر کے مقرر کیے جانے والے ریویژنز ہوتے ہیں؛ وہ پیکج کی ملکیت کا مختصر راستہ نہیں ہیں۔

`musubi owner` پیکج سے وابستہ لوگوں کا انتظام کرتا ہے۔ `invite` کردار کی پیشکش کرتا ہے، `accept` اسے قبول کرتا ہے، اور `list`، `set-role` اور `remove` ارکان کا انتظام کرتے ہیں۔ مالک ہر چیز کو کنٹرول کرتا ہے۔ مینٹینر کو چار اجازتوں میں سے کوئی بھی مل سکتی ہے: `--publish`، `--yank`، `--metadata` اور `--archive-locations`۔

## ایڈیٹرز اور اسکرپٹس {#editors-and-scripts}

زبان سرور پروٹوکول بولنے والے ایڈیٹر کے لئے، شروع کریں:

```bash
musubi lsp --manifest-path Musubi.toml
```

سرور بلڈز جیسی ہی پیکیج اور لاک کی معلومات استعمال کرتا ہے۔ یہ معاہدہ اور لائبریری اہداف، غیر محفوظ شدہ سورس اور مینی فیسٹ بفرز، تشخیصات، نیویگیشن اور ٹیسٹ لینسز فراہم کرتا ہے۔ اگر کوئی مشترکہ سورس کئی معاہدوں سے تعلق رکھتا ہو تو `--contract NAME` کے ذریعے اس کا معنوی ہدف منتخب کریں۔ دوبارہ لوڈ کرنے سے انحصارات کبھی نہیں بدلتے: انحصار کی تبدیلیاں محفوظ کریں اور ایڈیٹر کو دوبارہ لوڈ کرنے سے پہلے `musubi check` چلائیں۔

اسکرپٹس کے لیے `--format json` معیاری آؤٹ پٹ پر ایک JSON دستاویز لکھتا ہے۔ `check`، `build` اور `test` کوڈ اسکیننگ ٹولز کے لیے `--format sarif` بھی قبول کرتے ہیں۔ ایگزٹ اسٹیٹس ناکامی کی قسم بتاتا ہے:

| اسٹیٹس | مطلب |
| --- | --- |
| 0 | کامیابی |
| 2 | غلط استعمال، مینی فیسٹ یا ورک اسپیس |
| 3 | لاک فائل کا مسئلہ |
| 4 | ڈیپنڈنسی کا مسئلہ، یا آف لائن موڈ میں غائب فائل |
| 5 | رجسٹری یا نیٹ ورک کی ناکامی |
| 6 | اجازت نہیں |
| 7 | غلط پیکج، آرکائیو یا کیش |
| 8 | کمپائلر کی خرابی |
| 9 | اشاعت کی ناکامی |
| 10 | فائل کی خرابی |
| 11 | کوئی ٹیسٹ ناکام ہوا |
| 70 | اندرونی خرابی |

## Iroha کے انٹرفیس {#iroha-surfaces}

Musubi پہلی ریلیز کی V1 انسٹرکشنز اور کوئریز استعمال کرتا ہے:

| انٹرفیس | مقصد |
| ---------------------------------------------------- | -------------------------------------------------------------- |
|`RegisterMusubiNamespaceBindingV1` |ایک نام کی جگہ کو اس کے مستحکم گھر ڈیٹا اسپیس سے منسلک کریں. |
| `RegisterMusubiArchiveV1` | سورس آرکائیو کی ناقابلِ تبدیل تصدیق شدہ کمٹمنٹ رجسٹر کرتی ہے۔ |
| `RegisterMusubiProviderBundleAttestationV1` | یہ ثبوت درج کرتا ہے کہ آرکائیو اسٹوریج فراہم کنندہ کے پاس موجود ہے۔ |
| `AddMusubiArchiveLocationV1` | SoraFS میں آرکائیو کا ثابت شدہ مقام شامل کرتی ہے یا اس کی تجدید کرتی ہے۔ |
| `RetireMusubiArchiveLocationV1` | آرکائیو کا مقام ریٹائر کرتا ہے۔ |
| `PublishMusubiReleaseV1` | پیکج کا دعویٰ یا اپ ڈیٹ کرتی ہے اور ایک ناقابلِ تبدیل ریلیز شائع کرتی ہے۔ |
| `SetMusubiReleaseYankV1` | موازنہ کر کے کسی عین ریلیز کی ینک حالت مقرر کرتی ہے۔ |
| `SetMusubiPackageMetadataV1` | پیکج کا قابلِ تبدیل میٹا ڈیٹا بدلتا ہے۔ |
| `InviteMusubiPackageMaintainerV1` | پیکج کے کردار کے لیے واضح دعوت کا عمل شروع کرتی ہے۔ |
| `RecoverMusubiPackageV1` | گورننس کے ذریعے پیکج کا کنٹرول بحال کرتا ہے۔ |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | گورننس کے تحت چلنے والا گلوبل عرفی نام رجسٹر کرتی ہے یا اس کا ہدف بدلتی ہے۔ |
| `SetMusubiArtifactTakedownV1` | گورننس کے ذریعے آرٹیفیکٹ کو بلاک یا بحال کرتا ہے۔ |
| `AssertMusubiReleaseDigestV1` | ناقابلِ تبدیل ریلیز کے عین ڈائجسٹ کی توثیق لازم کرتی ہے۔ |
| `FindMusubiExactPackageV1` | ایک عین پیکج اور اس کے ریویژنز پڑھتی ہے۔ |
| `FindMusubiExactReleaseV1` | ایک عین ریلیز کا اسنیپ شاٹ پڑھتی ہے۔ |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | حتمی ریلیز کے امیدوار حل کرتی ہے یا ان کی فہرست دیتی ہے۔ |
| `FindMusubiMaintainersV1` | پیکج کے ارکان کی فہرست دیتا ہے۔ |
| `FindMusubiArchiveLocationsV1` | فراہم کنندگان کے پاس موجود آرکائیوز کے حتمی مقامات پڑھتی ہے۔ |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | عرفی نام کا موجودہ ہدف یا اس کی ناقابلِ تبدیل تاریخ پڑھتی ہے۔ |
| `FindMusubiOrderedPrefixV1` | نام کے ابتدائی حصے سے پیکجز کی فہرست دیتا ہے۔ |

Torii ایپ روٹس کا یہ گروپ `/v1/musubi/*` کے تحت فراہم کرتا ہے۔ MCP ٹولز موجودہ نام `iroha.musubi.queries.*` اور `iroha.musubi.instructions.*` استعمال کرتے ہیں۔ API کے وسیع تر نقشے کے لیے [Torii اینڈ پوائنٹس](/ur/reference/torii-endpoints.md) اور [کوئریز کا حوالہ](/ur/reference/queries.md) دیکھیں۔
