---
translation_locale: ur
translation_source: /guide/tutorials/musubi.md
translation_source_hash: f707ebae6f79dcffd092d676f830ccd07cb4793a4ccfb2f2e2be2d923213f4f4
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Musubi کے Kotodama پیکجز {#musubi-kotodama-packages}

Musubi، Iroha کی اسمارٹ کنٹریکٹ زبان Kotodama کا پیکج مینیجر اور کنٹریکٹ ٹول ہے۔ یہ آپ کے کمپیوٹر پر کنٹریکٹ بناتا، کمپائل کرتا اور ٹیسٹ کرتا ہے، اسے نیٹ ورک پر ڈیپلائے کرتا ہے، اور کال کرتا ہے۔

Musubi مشترکہ لائبریریوں کا بھی انتظام کرتا ہے۔ یہ آن چین ڈیپنڈنسیز کا عین گراف متعین کرتا ہے، SoraFS کے سورس آرکائیوز کی توثیق کرتا ہے، کینونیکل CAR آرکائیوز بناتا ہے، اور Iroha کے ذریعے ناقابلِ تبدیل ریلیزز شائع کرتا ہے۔

Musubi تب استعمال کریں جب آپ کو یہ کام کرنے ہوں:

- Kotodama کنٹریکٹ بنانا، ٹیسٹ کرنا، ڈیپلائے کرنا اور کال کرنا
- Kotodama فنکشنز کی قابلِ استعمالِ مکرر لائبریریاں شائع کرنا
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

ایک ٹیسٹ چلانے کے لیے `musubi test --filter owner_raises_the_count --exact` استعمال کریں۔ پہلے سے موجود ڈائریکٹری میں پیکج بنانے کے لیے `musubi init` استعمال کریں۔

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

### رکی ہوئی ڈیپلائمنٹ بحال کریں {#recover-an-interrupted-deployment}

`deploy` اور `call` دستخط شدہ ٹرانزیکشنز کو بھیجنے سے پہلے `target/` کے تحت ایک جرنل میں محفوظ کرتے ہیں۔ اگر کمانڈ رک جائے تو اس جرنل کے پاتھ کے ساتھ جاری رکھیں:

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

پھر Musubi انہی ٹرانزیکشنز کو آگے بڑھاتا ہے؛ وہ نئی ٹرانزیکشنز پر دستخط نہیں کرتا۔ `--prepare` بھیجے بغیر جرنل بناتا ہے، اور `--cancel <JOURNAL>` ایسا منصوبہ ختم کر دیتا ہے جو کبھی بھیجا نہیں گیا۔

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

`[lints]` ٹیبل کمپائلر کے ہر لنٹ کا لیول مقرر کرتا ہے، مثلاً `unused-local = "deny"`۔ `koto explain --list` لنٹس کی فہرست دکھاتا ہے۔ کئی پیکجز ایک ساتھ بلڈ کرنے کے لیے انہیں ایک ایسی ڈائریکٹری کے تحت رکھیں جس کی `Musubi.toml` میں `members` والا `[workspace]` ٹیبل ہو۔

ڈیپنڈنسیز میں عین ورژنز، کیرٹ یا ٹلڈا کی شرائط، `1.*` جیسے وائلڈ کارڈز، اور `>=1.0.0,<2.0.0` جیسے کوما سے الگ کیے گئے موازنے کے سیٹس استعمال ہو سکتے ہیں۔ ڈیپنڈنسی ٹیبل کی کلید پیرنٹ پیکج کے اندر امپورٹ کا مقامی عرفی نام ہے؛ `package` ہمیشہ رجسٹری کا کینونیکل سلیکٹر ہوتا ہے۔

`Musubi.lock` گراف کو جینیسس سے اخذ کردہ عین `NetworkId` اور رجسٹری کے ایک حتمی اسنیپ شاٹ سے منسلک کرتی ہے۔ اس میں ورک اسپیس کے منتخب بنیادی پیکجز اور ناقابلِ تبدیل ریلیز نوڈز درج ہوتے ہیں، جن میں ریلیز، سورس، انٹرفیس، آرکائیو، ABI اور ڈیپنڈنسی کے ہر عین تعلق کی کمٹمنٹس شامل ہیں۔ جب حل شدہ گراف کو ضرورت ہو تو ایک ہی پیکج کے متوازی ورژنز کی اجازت ہے۔

## Taira سے SoraFS مواد کا حصول کنفیگر کریں {#configure-taira-sorafs-fetching}

آپ کو اس حصے کی ضرورت صرف اس وقت ہے جب کوئی پیکج رجسٹری کی کسی لائبریری پر منحصر ہو۔

Taira اس ورک فلو کے لیے عوامی ٹیسٹ نیٹ ہے۔ Taira کی ایسی کلائنٹ کنفیگریشن سے شروع کریں جس میں ریپوزٹری میں موجود چین اور جینیسس سے اخذ کردہ نیٹ ورک کی موجودہ پن شدہ شناخت ہو، پھر نیچے دی گئی فراہم کنندہ کے لیے مخصوص تصدیق شدہ فیچ بائنڈنگز شامل کریں۔ Taira کے ری سیٹ سے `NetworkId` بدل سکتا ہے؛ اسے چین کے مستقل UUID سے اخذ کرنے کے بجائے دستخط شدہ ڈیپلائمنٹ پروفائل سے تازہ کریں۔ اکاؤنٹ کے دستخط کا مواد اور فراہم کنندہ کی آپریٹر کلیدیں ایسی فائلوں میں رہنی چاہییں جو چلنے کے وقت پڑھی جائیں اور جن تک صرف مالک کی رسائی ہو۔

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"

[musubi.fetch]
network_id = "hash:2536F59628AD89451C8B54A43AD37D59C7A002381D38041A682624624FFAEE5B#21F5"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

یہ `network_id` استعمال کرنے سے پہلے اس کا موازنہ نوڈ کی بتائی ہوئی قدر اور آپریٹر کے اعلان سے کریں:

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

ڈیپنڈنسی کے سورسز کو لنک کرنے کے لیے `math::add()` جیسی نیم اسپیس والی کالز کو Kotodama کے ڈیٹرمنسٹک اندرونی ناموں میں دوبارہ لکھا جاتا ہے۔ ڈیپنڈنسی کے ایسے فنکشن کی کال رد کر دی جاتی ہے جو ایکسپورٹ نہیں کیا گیا۔ امپورٹ کی گئی لائبریریاں فنکشنز فراہم کرتی ہیں؛ مقامی `[[contract]]` اور `[[test]]` ٹارگٹس پیکج کے واضح ٹارگٹس رہتے ہیں۔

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

## کلائنٹ کوڈ بنائیں {#generate-client-code}

`musubi bindgen` کمپائل شدہ کنٹریکٹ پڑھتا ہے اور ایپلیکیشن کے لیے درخواستوں کے ٹائپ شدہ بلڈرز اور نتائج کے ڈیکوڈرز لکھتا ہے:

```bash
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out counter.ts
```

`--language` ان قدروں کو قبول کرتا ہے: `typescript`، `swift` اور `kotlin`۔ تیار کردہ کوڈ نہ ٹرانزیکشنز پر دستخط کرتا ہے نہ فیس منتخب کرتا ہے؛ اسے مطابقت رکھنے والے [SDK](/ur/guide/tutorials/index.md) کے ساتھ استعمال کریں۔

## ایڈیٹرز اور اسکرپٹس {#editors-and-scripts}

`musubi lsp` ایڈیٹرز کے لیے ایک لینگویج سرور ہے۔ یہ ورک اسپیس کے کنٹریکٹس اور لائبریریوں کے لیے تشخیصی پیغامات اور نیویگیشن فراہم کرتا ہے۔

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
| `RegisterMusubiNamespaceBindingV1` | نیم اسپیس کو اس کے مستقل ہوم ڈیٹا اسپیس سے منسلک کرتی ہے۔ |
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
