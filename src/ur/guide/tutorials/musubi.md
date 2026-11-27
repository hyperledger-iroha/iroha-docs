---
translation_locale: ur
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama پیکجوں {#musubi-kotodama-packages}

Musubi، Kotodama سورس پیکیجز کے لیے پہلی ریلیز کا پیکیج مینیجر ہے۔ یہ عین آن چین انحصار گراف حل کرتا ہے، SoraFS سورس آرکائیوز کی تصدیق کرتا ہے، منتخب ورک اسپیس کو مرتب اور ٹیسٹ کرتا ہے، کینونیکل CAR آرکائیوز بناتا ہے، اور Iroha کے ذریعے ناقابل تبدیلی ریلیزز شائع کرتا ہے۔ یہ معاہدہ اہداف کو تعینات اور فعال بھی کرتا ہے اور ان کے انٹری پوائنٹس کو کال کرتا ہے۔ خود زبان کے لیے [Kotodama زبان کا تعارفی دورہ](/ur/guide/tutorials/kotodama.md) دیکھیں۔

Musubi کا استعمال کریں جب آپ کی ضرورت ہو:

- Kotodama معاہدہ پروجیکٹ بنائیں، ٹیسٹ کریں، تعینات کریں اور کال کریں
- مرتب شدہ معاہدے کے لیے ٹائپ شدہ TypeScript، Swift یا Kotlin کلائنٹس تیار کریں
- دوبارہ قابل استعمال Kotodama لائبریریاں شائع کریں
- `Musubi.lock` میں ایک درست ٹرانزٹیو گراف پائن کریں
- حتمی شدہ SoraFS آرکائیو کی ذمہ داریوں سے انحصار کا ذریعہ دوبارہ بنائیں
- ایک پیکج یا کثیر پیکج ورک اسپیس بنائیں اور اس کا تجربہ کریں
- آن لائن رجسٹری کے ذریعے پیکجوں کا معائنہ، شائع کرنا، کھینچنا، برقرار رکھنا یا مستعار نام

## پیکجوں کے نام {#package-names}

کینونیکل پیکج سلیکٹرز استعمال کرتے ہیں:

```text
namespace/package
```

درست ریلیز کی شناخت کرنے والے ایک ورژن شامل کریں:

```text
namespace/package@version
```

نیم اسپیس سے پہلے کوئی ابتدائی `@` نہیں ہوتا۔ نیم اسپیس یا تو ڈیٹا اسپیس روٹ ہوتی ہے جیسے `universal` یا ڈومین سے متعین نیم اسپیس جیسے `dex.universal`۔ کسی پیکیج پر دعویٰ کیے جانے سے پہلے لیجر اس ساختی نیم اسپیس کو ایک مستحکم ہوم ڈیٹا اسپیس سے باندھ دیتا ہے۔

## مینی فیسٹ اور لاک فائل {#manifest-and-lockfile}

پیکیج پہلی ریلیز کا مقررہ `Musubi.toml` اسکیما استعمال کرتا ہے۔ مینی فیسٹ کو `manifest-version = 1`، Kotodama edition `"1"` اور IVM ABI version `1` کا اعلان کرنا ہوگا؛ کوئی متبادل مینی فیسٹ یا ABI mode نہیں۔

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

انحصار درست ورژن ، دیکھ بھال یا ٹائلڈ کی ضروریات ، `1.*` جیسے وائلڈ کارڈز اور `>=1.0.0,<2.0.0` جیسے کوما سے الگ موازنہ سیٹ استعمال کرسکتے ہیں۔ انحصار ٹیبل کلید والدین مقامی درآمد کا مستعار ہے۔ `package` ہمیشہ کینونیکل رجسٹری سلیکٹر ہوتا ہے۔

`Musubi.lock` گراف کو بالکل جینیس سے اخذ شدہ `NetworkId` اور ایک حتمی رجسٹری اسنیپ شاٹ سے منسلک کرتا ہے۔ یہ منتخب کردہ ورک اسپیس جڑیں اور ناقابل تبدیل ریلیز نوڈس ریکارڈ کرتا ہے، ریلیز ، ماخذ ، انٹرفیس ، آرکائیو ، ABI ، اور عین مطابق انحصار کے کنارے کے وعدے شامل ہیں۔ جب حل شدہ گراف کی ضرورت ہوتی ہے تو متوازی ورژن کی اجازت دی جاتی ہے۔

## ایک معاہدہ پروجیکٹ بنائیں {#create-a-contract-project}

معاہدے کی مثالیں اسی Iroha نظرثانی سے بنے `musubi`، `koto` اور `iroha` قابلِ عمل پروگرام کال کرتی ہیں۔ `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` کسی بھی ڈائریکٹری سے وہی Musubi CLI چلاتا ہے، جیسا کہ نیچے پیکیج کی مثالیں کرتی ہیں۔

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

طے شدہ معاہدہ ٹیمپلیٹ یہ بناتا ہے:

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

`Counter` seiyaku میں ایک عددی کاؤنٹر، ایک `hajimari` فعال کاری ہک، اعلان کردہ `Increment` اجازت سے محفوظ ایک `increment` انٹری پوائنٹ، اور ایک عوامی `current` ویو ہے۔ چار ٹیسٹ فعال کاری، کامیاب اپ ڈیٹس، نام سے متعین معاہدہ خرابی، اور غیر مجاز کال کرنے والے کی تردید کا احاطہ کرتے ہیں۔ ان کا آزمائشی ڈیٹا انسٹینس اجازت اور لائف سائیکل اجازت واضح طور پر دیتا ہے، اس لیے مقامی ٹیسٹوں کو کسی والیٹ، رجسٹری یا چلتے ہوئے نیٹ ورک کی ضرورت نہیں۔

موجودہ ڈائریکٹری کے لیے `musubi init .` استعمال کریں؛ یہ موجودہ سورس فائلیں برقرار رکھتا ہے۔ `--name` ڈائریکٹری سے اخذ کردہ پیکیج کے نام کو بدل دیتا ہے۔ تیار شدہ مینی فیسٹ یہ ہے:

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

ہر معاہدہ ہدف ایک `.ko` سورس فائل کا نام دیتا ہے اور ایک آرٹیفیکٹ تیار کرتا ہے۔ ٹیسٹ ہدف کسی ٹیسٹ فائل یا ٹیسٹ فائلوں کی ڈائریکٹری کا نام دیتا ہے۔ ابتدائی ڈھانچے کا ٹیسٹ ماڈیول `koto_test { target: "../contracts/counter.ko" }` کے ذریعے اپنا معاہدہ منتخب کرتا ہے، اور اس کی کالز `arguments: { step: 2 }` جیسے ٹائپ شدہ دلائل کے ریکارڈ بھیجتی ہیں۔

مقامی بلڈز `dev` پروفائل استعمال کرتے ہیں اور آرٹیفیکٹ، اس کا مینی فیسٹ اور اس کا عوامی انٹرفیس `target/kotodama/local/counter/dev/` کے تحت لکھتے ہیں۔ `--profile NAME` کوئی دوسری آؤٹ پٹ ڈائریکٹری منتخب کرتا ہے؛ تعیناتی اور کالز `production` کے ساتھ بلڈ ہوتی ہیں۔ عارضی نیم اسپیس `local` مقامی کام کے لیے ہے: `musubi publish` اسے اس وقت تک مسترد کرتا ہے جب تک `[package] namespace` کسی ایسی رجسٹری نیم اسپیس کا نام نہ دے جس میں آپ کو شائع کرنے کا اختیار ہو۔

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

زبان سرور پروٹوکول بولنے والے ایڈیٹر کے لئے، شروع کریں:

```bash
musubi lsp --manifest-path Musubi.toml
```

سرور بلڈز جیسی ہی پیکیج اور لاک کی معلومات استعمال کرتا ہے۔ یہ معاہدہ اور لائبریری اہداف، غیر محفوظ شدہ سورس اور مینی فیسٹ بفرز، تشخیصات، نیویگیشن اور ٹیسٹ لینسز فراہم کرتا ہے۔ اگر کوئی مشترکہ سورس کئی معاہدوں سے تعلق رکھتا ہو تو `--contract NAME` کے ذریعے اس کا معنوی ہدف منتخب کریں۔ دوبارہ لوڈ کرنے سے انحصارات کبھی نہیں بدلتے: انحصار کی تبدیلیاں محفوظ کریں اور ایڈیٹر کو دوبارہ لوڈ کرنے سے پہلے `musubi check` چلائیں۔

مقامی `check`، `build` اور `test` میں اکاؤنٹ ایڈریس کا چین امتیازی نمبر بطور طے شدہ `753` ہوتا ہے۔ ورک اسپیس کا نیٹ ورک بندھن، `--network taira` جیسا بلٹ اِن پروفائل، `--config` کے ساتھ دی گئی کلائنٹ ترتیب، یا واضح `--chain-discriminant` کوئی دوسری قدر منتخب کر سکتا ہے۔ `--zk` منتخب معاہدوں اور ٹیسٹوں کے لیے Kotodama کی ZK سطح فعال کرتا ہے؛ ایڈیٹر سرور بھی یہی اختیار قبول کرتا ہے۔

## ٹائپ کردہ کلائنٹ بنائیں {#generate-typed-clients}

`musubi build` کے بعد مکمل آرٹیفیکٹ سے کلائنٹ تیار کریں:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

ہر فائل کو مطابقت رکھنے والے Iroha SDK کے ساتھ استعمال کریں۔ تیاری کا عمل آرٹیفیکٹ کی تصدیق کرتا ہے اور اس کے تصدیق شدہ دلیل اور واپسی کے اسکیما پڑھتا ہے؛ الگ تھلگ مینی فیسٹ قبول نہیں کیا جاتا۔ مختلف پیکیجز کی نام سے متعین اقسام الگ رہتی ہیں۔ ہر تیار شدہ بلڈر عین کوڈ ہیش، انٹری پوائنٹ اور اسکیما رکھتا ہے، اور جانچے گئے نتیجہ ڈیکوڈر کے ساتھ ویو، کال، فعال کاری (`hajimari`) یا اپ گریڈ (`kaizen`) کی الگ درخواستی قسم واپس کرتا ہے۔

بلڈرز نہ دستخط کرتے ہیں، نہ فیس چنتے ہیں اور نہ تعیناتی کا ایڈریس منتخب کرتے ہیں۔ مطابقت رکھنے والی SDK کارروائی منتخب کریں اور جانچیں کہ ہدف کا فعال کوڈ ہیش تیار شدہ کلائنٹ سے مطابقت رکھتا ہے۔ Kotodama کی `int`، اعشاری اور مقدار کی اقدار SDKs کی بغیر نقصان والی عددی اقسام استعمال کرتی ہیں؛ انہیں فلوٹنگ پوائنٹ اعداد میں تبدیل نہ کریں۔ TypeScript JSON ترسیل `DataSpaceId` کو صرف JavaScript کی محفوظ عدد صحیح کی حد میں قبول کرتی ہے، جبکہ Swift اور Kotlin پوری غیر دستخط شدہ 64 بٹ حد محفوظ رکھتے ہیں۔

ایسا معاہدہ جس کے عوامی انٹری پوائنٹس `crypto::private_input` تک پہنچ سکیں، کسی ایسے پروور یا مقامی ٹیسٹ ہوسٹ کا محتاج ہے جو خام نجی گواہیاں فراہم کرے۔ بلڈز متاثرہ انٹری پوائنٹس کے ساتھ `W_PROVER_PRIVATE_INPUT` رپورٹ کرتے ہیں، اور Musubi آرٹیفیکٹ کو تعینات کرنے سے انکار کرتا ہے کیونکہ پروڈکشن اتفاق رائے کے ہوسٹس یہ گواہیاں فراہم نہیں کر سکتے۔ صرف `--zk` سے ایسا نہیں ہوتا۔ ثبوت اتفاق رائے کے ہوسٹ سے باہر تیار کریں اور ایسا معاہدہ تعینات کریں جو عوامی ثبوتوں کی تصدیق کرے۔ متعین آخری تاریخوں، عوامی ایپوک بیجوں اور مکمل کمٹمنٹ مثال کے لیے [تعینیت اور بے ترتیبی](/ur/guide/tutorials/randomness.md) دیکھیں۔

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

## نیٹ ورک سے منسلک کریں اور تعینات کریں {#bind-a-network-and-deploy}

ایسا فنڈ شدہ اکاؤنٹ استعمال کریں جس کی کلائنٹ ترتیب پروجیکٹ سے باہر ہو، اور ایسا عرفی نام جس کا وہ انتظام کر سکے۔ ایگزیکیوٹر عین عرفی نام یا اس کے پیرنٹ دائرے کے لیے `CanManageAccountAlias` کا تقاضا کرتا ہے، جیسا کہ [اسمارٹ کنٹریکٹ بنائیں اور تعینات کریں](/ur/cookbook/smart-contracts.md#prerequisites) میں بیان کیا گیا ہے۔ نیٹ ورک اور معاہدہ ہدف کا عرفی نام منسلک کریں:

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

تعیناتی مقفل سورس کو دوبارہ بلڈ کرتی ہے، قابلِ بحالی دستخط شدہ ٹرانزیکشن منصوبہ محفوظ رکھتی ہے، اور محفوظ شدہ آرٹیفیکٹ اور عرفی نام کی تصدیق کے بعد معاہدے کے ایڈریس کے ساتھ ایک رسید پرنٹ کرتی ہے۔ چونکہ ابتدائی ڈھانچہ `hajimari` کا اعلان کرتا ہے، نئی انسٹینس فعال ہونے تک ہر دوسری کال اور ویو کو مسترد کرتی ہے، اور تعیناتی کا آؤٹ پٹ ایک فعال کاری کمانڈ پرنٹ کرتا ہے جس میں آپ نیچے دکھائے گئے فیس کی حد کے فلیگز شامل کرتے ہیں۔

`increment` کو کال کرنے سے پہلے کال کرنے والے کو انسٹینس کے دائرے والی `Increment` اجازت دیں۔ ایڈریس کو تعیناتی کی رسید والے ایڈریس سے بدل کر اس JSON کو `increment-permission.json` کے طور پر محفوظ کریں:

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

اندرونی `payload` آبجیکٹ کو دکھائے گئے مطابق مختصر رکھیں؛ CLI ایسا اجازت پے لوڈ مسترد کرتا ہے جو کینونیکل JSON شکل میں نہ ہو۔

انسٹینس کا موجودہ اکاؤنٹ مالک یا وہ اکاؤنٹ جس کے پاس پہلے سے یہی عین اجازت ہو، اسے دے سکتا ہے؛ پارلیمنٹ کی ملکیت اجازت دینے کا کوئی اختیار نہیں دیتی۔ اجازت دینے والے کی کلائنٹ ترتیب اور کال کرنے والے کی کینونیکل اکاؤنٹ ID استعمال کریں:

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

پھر معاہدے کو فعال کریں اور استعمال کریں:

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

JSON `int` دلائل کینونیکل اعشاری اسٹرنگز ہوتے ہیں، اس لیے `step` کی قدر `"1"` ہے۔ `--args-file PATH` یہی نامزد دلائل والا آبجیکٹ فائل سے پڑھتا ہے۔ جب ترتیب دیے گئے کال کرنے والے کے پاس یہ ابھی موجود نہ ہو تو فعال کاری کی کال پہلے `hajimari` کے لیے عین `CanInvokeContractEntrypoint` خود اجازت تیار کرتی ہے؛ کال ورک فلو کبھی `Increment` نہیں دیتا۔ `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` ایک ہی کمانڈ میں تعینات اور فعال کرتا ہے۔ اس ابتدائی ڈھانچے کے لیے `Increment` کی اجازت فعال کاری کے بعد دی جا سکتی ہے۔

تبدیلی والی کالز کے لیے فیس کی محدود مجموعی اجازت درکار ہے۔ اوپر کا نیٹ ورک بندھن فیس ادا کنندہ تو درج کرتا ہے لیکن فیس کی زیادہ سے زیادہ حدیں نہیں، اس لیے فیس کی حد کے فلیگز دیں: `FEE_ASSET` کو وصول کیے جانے والے اثاثے کی تعریف کی ID پر اور `MAX_FEE` کو ایسی مثبت مجموعی حد پر مقرر کریں جو کال اور کسی بھی لائف سائیکل خود اجازت کا احاطہ کرے۔ `musubi call` دستخط سے پہلے موجودہ حالت پر سمیولیشن چلاتا ہے اور سمیولیٹ شدہ گیس سے گنجائش کے ساتھ گیس کی حد اخذ کرتا ہے؛ `--gas-limit` اسے واضح طور پر مقرر کرتا ہے۔ جو کال پہلے اپنی لائف سائیکل اجازت دیتی ہے اس کی پیشگی سمیولیشن نہیں ہو سکتی، اور جب تک `--gas-limit` نہ دیا جائے وہ 1,500,000 گیس استعمال کرتی ہے۔

کال کرنے والے کی اجازتیں اور معاہدے کی اپنی اثر اجازتیں الگ ہیں۔ کال کرنے والے کو اعلان کردہ اجازت دینے سے معاہدے کا اکاؤنٹ لیجر کارروائیاں انجام نہیں دے سکتا؛ ان اثرات کے لیے معاہدے کے اپنے پاس اجازتیں ہونی چاہییں۔

`--prepare` تعیناتی یا کال کا منصوبہ جمع کرائے بغیر محفوظ رکھتا ہے اور اس کا جرنل پرنٹ کرتا ہے۔ `musubi deploy --resume JOURNAL` یا `musubi call --resume JOURNAL` انہی عین دستخط شدہ ٹرانزیکشنز کو دوبارہ بلڈ یا دوبارہ دستخط کیے بغیر بحال کرتا ہے۔

## ترتیب دیں Taira SoraFS کھینچنا {#configure-taira-sorafs-fetching}

Taira اس کام کے بہاؤ کے لئے عوامی ٹیسٹ نیٹ ورک ہے. Taira کلائنٹ کی ترتیب جس میں چیک ان چین اور موجودہ پنڈت جینس سے ماخوذ نیٹ ورک کی شناخت ہے، پھر ذیل میں فراہم کنندہ کے مخصوص تصدیق شدہ وصولی پابندیاں شامل کریں۔ Taira ری سیٹ تبدیل کر سکتے ہیں `NetworkId`; اس کو مستحکم سلسلہ سے اخذ کرنے کے بجائے دستخط شدہ تعیناتی پروفائل سے تازہ کریں۔ UUID. اکاؤنٹ پر دستخط کرنے کا مواد اور فراہم کنندہ آپریٹر کی چابیاں صرف مالکان کے رن ٹائم فائلوں میں رہیں گی۔

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

پبلک ٹیسٹ نیٹ روٹ سے Taira کے منظور شدہ فراہم کنندگان کو دریافت کریں:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

فراہم کنندہ کیٹلاگ فراہم کرنے والے کی شناخت اور اشتہاری اختتامی پوائنٹس فراہم کرتا ہے۔ منتخب کردہ فراہم کنندہ سے مماثل آپریٹر کی اجازت حاصل کریں۔ رن ٹائم اس کلید کو محدود سلسلہ ٹوکن کے لئے درخواست کرنے کے لئے استعمال کرتا ہے۔ ٹوکن نہ تو CLI دلیلیں ہیں اور نہ ہی لاک فائل کا مواد۔

استعمال نہ کریں Taira تصدیق کنندہ پن URL کے طور `url`. چیک ان کی تصدیق کرنے والوں نے داخل کیا ہے SoraFS اسٹوریج غیر فعال ہے. `https://taira-validator-{1,2,3,4}.sora.org` اختتامی پوائنٹس پن رجسٹریشن قبول کرتے ہیں، جبکہ آرکائیو ریڈ منتخب کردہ منظور شدہ فراہم کنندہ کے استعمال کرتے ہیں. HTTPS اصل۔

## مقامی ورک فلو {#local-workflow}

بہاؤ Iroha کام کی جگہ جڑ سے، پیکج ڈائرکٹری بنائیں یا داخل کریں اور کارگو کے ذریعے Musubi چلائیں:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` حتمی رجسٹری گراف کو حل کرتا ہے ، اپ ڈیٹس `Musubi.lock` جب اجازت دی جاتی ہے، اور تصدیق شدہ سے ناقابل تبدیل مقامی کیش بھرتا ہے SoraFS مقامات. `check`, `build`, `test`, اور `package` اپنے کام سے پہلے ایک ہی گراف اور کیش چیک کریں.

کسی بھی لاک فائل کی تبدیلی کو مسترد کرنے کے لئے `--locked` کا استعمال کریں۔ صرف اس وقت `--offline` کا استعمال کریں جب رجسٹری انڈیکس اور ہر مطلوبہ آرکائیو دونوں پہلے ہی کیشڈ ہوں۔ `--frozen` ان دو پابندیوں کو یکجا کرتا ہے۔ ایک آف لائن کیشے ناکام ہوجاتا ہے۔ Musubi کبھی بھی غیر حل شدہ لاک فائل نہیں لکھتا ہے۔

انحصار کے سورسز کو `math::add()` جیسی مکمل نام والی کالز کو متعین اندرونی Kotodama ناموں میں دوبارہ لکھ کر منسلک کیا جاتا ہے۔ کسی غیر برآمد شدہ نام کی انحصاری کال مسترد کر دی جاتی ہے۔ درآمد شدہ لائبریریاں صرف اپنی اعلان کردہ برآمدات ظاہر کرتی ہیں؛ مقامی `[[contract]]` اور `[[test]]` اہداف واضح پیکیج اہداف رہتے ہیں۔

## کیش کی تصدیق اور مرمت {#cache-verification-and-repair}

عوامی کیش کمانڈز غیر تبدیل شدہ ، رجسٹری کے مصروف آرکائیوز پر کام کرتے ہیں:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` قرنطینہ قابل اعتماد اولاد کو خراب کرتا ہے اور حتمی فراہم کنندہ کے ثبوت کی اجازت دیتے وقت عین مطابق آرکائیو کو دوبارہ ترتیب دیتا ہے۔ زندہ غیر خالی تغیرات کے ل pruning جان بوجھ کر ناکامی سے بند کیا جاتا ہے۔ درجہ بندی شدہ امیدواروں کا معائنہ کرنے کے لئے `--dry-run` کا استعمال کریں۔

## پیکیجنگ اور اشاعت {#packaging-and-publishing}

آرکائیو لکھنے سے پہلے صاف مثبت فائل سیٹ کی جانچ پڑتال کریں، پھر کینونیکل پیکج بنائیں:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package`، `target/package/<namespace>-<name>-<version>.car` لکھتا ہے۔ CAR کینونیکل پیکیج مینی فیسٹ، معنوی ریلیز مینی فیسٹ، عین verification lock، ماخذ درخت، انٹرفیس digest اور SoraFS archive commitment کو باندھتا ہے۔ پہلی ریلیز کی CLI میں الگ `pack`، `--car-out`، `--sorafs-manifest-out` یا `--source-plan-out` کمانڈز نہیں ہیں۔

اشاعت ایک دستخط شدہ ، دوبارہ شروع کرنے والا نیٹ ورک ورک ورک فلو ہے۔ منتخب کردہ `client.toml` میں مطلوبہ `[musubi.publication]` پابندیاں کے ساتھ ساتھ اکاؤنٹ اور Taira نیٹ ورک کی ترتیب شامل ہونی چاہئے۔ پیکج بالکل ایک کام کی جگہ کا رکن:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

آپریشن جرنل اور seed-ingress حد کے پائیدار ہو جانے کے بعد واپس آنے کے لیے `--detach` استعمال کریں۔ کسی پائیدار آپریشن کو `publish --resume <operation-id> --config client.toml` کے ساتھ جاری رکھیں۔ زیادہ محدود `--recover <operation-id>` راستہ صرف ایک بے داغ، ingress سے پہلے کے جرنل کے لیے غائب ناقابلِ تبدیلی sidecars دوبارہ بناتا ہے۔ اشاعت کے لیے کوئی `--dry-run` یا عمومی عوامی upload fallback نہیں ہے؛ مقامی preflight کے لیے `package --list` اور `package` چلائیں۔

## رجسٹری استفسارات اور زندگی کا دورانیہ {#registry-queries-and-lifecycle}

ایک ہی Taira کلائنٹ ترتیب کے ساتھ حتمی رجسٹری کی تلاش اور جانچ پڑتال کریں:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

ینکنگ نئے ریزولوشنز سے ایک ناقابل تبدیل رہائی کو خارج کرتا ہے جبکہ موجودہ عین مطابق قفلیں دوبارہ پیش کی جاسکتی ہیں۔ پہلے موجودہ ینکنج نظر ثانی پڑھیں ، پھر موازنہ اور سیٹ تغیرات جمع کرو:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

اس حالت کو تبدیل کرنے کے لئے `unyank` کا استعمال کریں اسی پیکیج، ورژن، اور تازہ طور پر پڑھا نظر ثانی. پیکیج کی ملکیت اور برقرار رکھنے کے کردار کنٹرول شائع، yank، میٹا ڈیٹا، اور آرکائیو مقام کی اجازت۔ گلوبل عرفات میں اپنی قیمتوں پر رجسٹریشن، ری ٹارگٹ ہسٹری، اور موازنہ اور سیٹ revisions ہیں؛ وہ پیکج کے مالک کا شارٹ کٹ نہیں ہیں.

## Iroha سطحیں {#iroha-surfaces}

Musubi پہلی اشاعت V1 ہدایات اور استفسارات کا استعمال کرتا ہے:

|سطح |مقصد |
| ---------------------------------------------------- | -------------------------------------------------------------- |
|`RegisterMusubiNamespaceBindingV1` |ایک نام کی جگہ کو اس کے مستحکم گھر ڈیٹا اسپیس سے منسلک کریں. |
|`RegisterMusubiArchiveV1` |ایک ناقابل تبدیل تصدیق شدہ ماخذ آرکائیو کی ذمہ داری درج کریں. |
|`AddMusubiArchiveLocationV1` |ایک ثابت شدہ SoraFS آرکائیو مقام شامل کریں یا تجدید کریں۔ |
|`PublishMusubiReleaseV1` |ایک پیکیج کا دعویٰ کریں یا اسے اپ ڈیٹ کریں اور ایک ناقابلِ تبدیلی ریلیز شائع کریں۔ |
|`SetMusubiReleaseYankV1` |ایک درست ریلیز کی کھینچی ہوئی حالت کا موازنہ کریں اور مقرر کریں۔|
|`InviteMusubiPackageMaintainerV1` |واضح پیکیج رول دعوت نامہ بہاؤ شروع کریں۔ |
|`RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` |ایک منظم عالمی عرف کو رجسٹر کریں یا دوبارہ ہدف بنائیں۔ |
|`AssertMusubiReleaseDigestV1` |درست غیر متغیر ریلیز ڈائجسٹ کی تصدیق کریں. |
|`FindMusubiExactPackageV1` |ایک عین مطابق پیکیج اور اس کے ترمیم کو پڑھیں۔ |
|`FindMusubiExactReleaseV1` |ایک عین مطابق ریلیز اسنیپ شاٹ پڑھیں۔ |
|`FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |حتمی رہائی کے امیدواروں کو حل کریں یا فہرست بنائیں۔ |
|`FindMusubiArchiveLocationsV1` |حتمی فراہم کنندہ کی طرف سے حمایت شدہ آرکائیو مقامات کو پڑھیں. |
|`FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` |موجودہ عرف ہدف یا اس کی ناقابل تبدیل تاریخ کو پڑھیں. |

Torii ذیل میں ایپ روٹ فیملی کو بے نقاب کرتا ہے `/v1/musubi/*`. MCP آلات موجودہ استعمال کرتے ہیں `iroha.musubi.queries.*` اور `iroha.musubi.instructions.*` نام. دیکھیں [Torii اختتام پوائنٹس](/ur/reference/torii-endpoints.md) اور [استفسار کا حوالہ](/ur/reference/queries.md) وسیع تر کے لئے API نقشہ.
