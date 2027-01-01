---
translation_locale: ur
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# نجی ڈیٹا اسپیس کے لیے فیس اسپانسر کریں {#sponsor-fees-for-a-private-dataspace}

فیس کی اسپانسرشپ سے صارفین اپنے پاس XOR رکھے بغیر ٹرانزیکشنز جمع کرا سکتے ہیں۔ ٹرانزیکشن پر دستخط پھر بھی صارف ہی کرتا ہے۔ دستخط شدہ فیس سیکشن میں ایک اسپانسر پروگرام کا نام ہوتا ہے، اور لیجر فیس اس بیلنس سے لیتا ہے جو اسپانسر نے اس پروگرام میں رکھا ہو۔

اسپانسر پروگرام ایک آن چین ریکارڈ ہے جس کا مالک ایک اکاؤنٹ ہوتا ہے۔ اس میں یہ چیزیں ہوتی ہیں:

1. ایک ریویژن، یعنی قواعد اور خرچ کی حدود کا ایک مقررہ مجموعہ
2. ایک والٹ، یعنی صرف اسی پروگرام کے لیے الگ رکھا گیا بیلنس
3. اندراج شدہ صارفین، جن کی فیس اس پروگرام سے ادا ہو سکتی ہے

کلائنٹ ایک عین پروگرام اور ریویژن منتخب کرتا ہے:

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

اگر اسپانسر ادائیگی نہ کر سکے تو ٹرانزیکشن رد کر دی جاتی ہے۔ لیجر اس کے بجائے صارف سے کبھی فیس نہیں لیتا۔

اس صفحے میں دو عام پیٹرن دکھائے گئے ہیں:

- **صارف کے لیے مفت رائٹس**: اسپانسر XOR ادا کرتا ہے اور صارف کچھ ادا نہیں کرتا۔
- **مقامی ٹوکن میں فیس**: صارف اسپانسر کو ایپ ٹوکن میں ادائیگی کرتا ہے، اور اسپانسر نیٹ ورک کو XOR میں ادائیگی کرتا ہے۔

::: warning اسپانسرشپ صرف گلوبل لیجر پر کام کرتی ہے
جو نجی ڈیٹا اسپیس اپنا بنیادی لیجر خود چلاتا ہے، وہ بھی SORA Nexus سے منسلک رہتا ہے، لیکن اپنی فیس کی کرنسی خود مقرر کرتا ہے، جو صرف اسی ڈیٹا اسپیس کے اندر موجود ہوتی ہے، اور وہ اسپانسر پروگرامز کو رد کر دیتا ہے۔ اس کے صارفین کے پاس وہی کرنسی ہونی چاہیے۔
:::

اسپانسرشپ کو پہلے Taira یا کسی نجی ٹیسٹ نیٹ ورک پر آزمائیں۔ نیا نجی ڈیٹا اسپیس بنانا SORA Nexus پر آپریٹر اور گورننس کی سطح کی تبدیلی ہے؛ یہ کلائنٹ کنفیگریشن سے نہیں بنتا۔

## مثال کی قدریں {#example-values}

نیچے کی کمانڈز میں یہ پلیس ہولڈرز استعمال ہوتے ہیں:

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

کینونیکل I105 اکاؤنٹ آئی ڈیز استعمال کریں، سوائے اس کے کہ آپ کی ڈیپلائمنٹ میں انہی اکاؤنٹس کے فعال عرفی نام موجود ہوں۔

## 1. ڈیٹا اسپیس تیار کریں {#_1-prepare-the-dataspace}

نجی ڈیٹا اسپیس کے کیٹلاگ اور روٹنگ کے اس کام سے آغاز کریں جو [SORA Nexus ڈیٹا اسپیسز سے جڑیں](/ur/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace) میں بیان کیا گیا ہے۔ آپریٹر کی کنفیگریشن کا متعلقہ ٹکڑا کچھ یوں ہوتا ہے:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

لین یا تو `public` ہوتی ہے یا `restricted`۔ ڈیٹا اسپیس آئی ڈی `manifest_hash` سے اخذ ہوتی ہے۔ روٹنگ کا قاعدہ ایک عین اکاؤنٹ، کسی انسٹرکشن کے نام، یا دونوں سے مطابقت رکھتا ہے۔

ڈیٹا اسپیس کی کیٹلاگ اندراج الگ دستخط شدہ روٹ نہیں بناتی۔ اپنا روٹ رکھنے والا ڈیٹا اسپیس SORA Nexus سے منسلک رہتا ہے، لیکن اس کی اپنی کمیٹ شدہ فیس کرنسی اور پالیسی ہوتی ہے؛ عوامی اسپانسر والٹس اس کے نجی روٹ کی فیس کا اختیار نہیں دے سکتے۔ اسپانسرشپ کی ترتیب بنانے سے پہلے اجرا کا روٹ قائم کریں۔

صارفین کی ٹرانزیکشنز کی طرف بڑھنے سے پہلے یہ جانچیں:

- نجی لین نوڈ کے `/status` جواب میں نظر آتی ہے
- صارفین کے اکاؤنٹس آپ کے نجی آن بورڈنگ عمل کے ذریعے قبول کیے جا چکے ہیں
- اسپانسر اکاؤنٹ موجود ہے
- نیٹ ورک کی فیس پالیسی میں اسپانسر کا تحویلی اکاؤنٹ درج ہے (مرحلہ 5)

## 2. ڈیٹا اسپیس میں اثاثے رجسٹر کریں {#_2-register-assets-in-the-dataspace}

جو اثاثے صارفین نجی ڈیٹا اسپیس میں رکھیں گے، ان کی تعریفیں ایپلیکیشن کی منطق میں شامل کرنے سے پہلے رجسٹر کریں۔ مقامی ٹوکن میں فیس والے پیٹرن کے لیے یہ ٹیوٹوریل `usage#billing.team` استعمال کرتا ہے:

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

پہلے وہ ڈومین اور SNS لیز سیٹ اپ کریں جو اثاثے کے نیم اسپیس کے مالک ہیں۔ `$BILLING_DOMAIN` کے لیے خفیہ معلومات سے پاک ایک `AliasSetupPlanRequestV1` انٹینٹ بنائیں، جس میں `team` ڈیٹا اسپیس کی عددی آئی ڈی، کینونیکل مالک، لیز کی مدت، اور موجودہ تخمینے کا گارڈ شامل ہوں:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

پھر اثاثے کی تعریف رجسٹر کریں۔ کینونیکل `--id` نیٹ ورک کی سطح پر اثاثے کی تعریف کی آئی ڈی ہے۔ عرفی نام وہ ہے جو ڈیولپرز اور صارفین کو ڈیٹا اسپیس کے کوڈ میں استعمال کرنا چاہیے:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

آن بورڈنگ کے دوران صارف کے لیے مقامی ٹوکن جاری کریں یا اسے منتقل کریں:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

صارف کا بیلنس جانچیں:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

ڈیٹا اسپیس میں ایپلیکیشن کے اثاثوں کے لیے یہی پیٹرن استعمال کریں۔ ہر ٹوکن کے لیے اثاثے کی ایک تعریف رجسٹر کریں، ہر ایک کو ڈیٹا اسپیس کا عرفی نام دیں، اور SDK کوڈ میں اثاثے کی تعریف کی کینونیکل آئی ڈیز ہارڈ کوڈ کرنے کے بجائے عرفی نام کا حوالہ دیں۔

## 3. صارفین کے عرفی نام رجسٹر کریں {#_3-register-user-aliases}

اکاؤنٹس کی شناخت اب بھی کینونیکل I105 اکاؤنٹ آئی ڈیز ہی ہیں۔ صارفین کو نظر آنے والے نام اکاؤنٹ کے عرفی نام ہیں، اور یہ غیر حساس ہینڈل ہونے چاہییں، جیسے `alice@team` یا `alice@members.team`۔ فون نمبر یا ای میل ایڈریس کو عرفی نام کے طور پر استعمال نہ کریں۔ ان کی جگہ اگلے سیکشن میں بیان کردہ نجی آئیڈینٹیفائر کے عمل میں ہے۔

عرفی نام کا سیٹ اپ وہی اعلانیہ پلانر استعمال کرتا ہے جو ڈومین کا سیٹ اپ کرتا ہے۔ SDK یا آن بورڈنگ سروس سے خفیہ معلومات سے پاک ایک `AliasSetupPlanRequestV1` انٹینٹ بنوائیں، جس میں اکاؤنٹ کے عرفی نام کا اندراج `$USER` کو ہدف بناتا ہو، بنیادی کردار منتخب کرتا ہو، ڈیٹا اسپیس کی عددی آئی ڈی پن کرتا ہو، اور لیز کے موجودہ تخمینے کا گارڈ رکھتا ہو۔ پھر منصوبہ بنائیں اور اسے ایک اٹامک ٹرانزیکشن کے طور پر لاگو کریں:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

اگر صارف کو XOR ادا نہیں کرنا چاہیے تو سیٹ اپ کی ٹرانزیکشن بنانے اور جمع کرانے کے لیے اسپانسرشپ سپورٹ کرنے والی منظور شدہ آن بورڈنگ سروس استعمال کریں۔ لیز کے حصول اور عرفی نام کی بائنڈنگ کو ایپلیکیشن کی الگ الگ ٹرانزیکشنز میں تقسیم نہ کریں۔

عرفی نام منسلک ہونے کے بعد CLI سے اس کی تصدیق کریں:

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

نئے اکاؤنٹ بنانے کے لیے ایسی آن بورڈنگ سروس کو ترجیح دیں جو مستحکم `uaid` اور ضرورت ہو تو ابتدائی `label` کے ساتھ `NewAccount` بناتی ہو۔ سادہ کمانڈ `account register --id` صرف کینونیکل اکاؤنٹ آئی ڈی رجسٹر کرتی ہے۔

## 4. فون نمبر اور ای میل ایڈریس نجی رکھیں {#_4-keep-phone-numbers-and-email-addresses-private}

اکاؤنٹ کا عرفی نام ایک عوامی ہینڈل ہے اور اس میں نجی فون نمبر یا ای میل ایڈریس نہیں ہونا چاہیے۔ رابطے کی نجی تفصیلات کو ٹرانزیکشن میٹا ڈیٹا، لاگز اور ورلڈ اسٹیٹ سے باہر رکھیں۔

اگر صارفین کو فون نمبر یا ای میل ایڈریس سے تلاش کرنا ضروری ہو تو [RAM-LFE آئیڈینٹیفائر کلیم](/ur/blockchain/ram-lfe.md#claim-an-identifier) استعمال کریں۔ یہ لیجر پر صرف ایک غیر شفاف آئیڈینٹیفائر محفوظ کرتا ہے، لیکن پالیسی کا مالک اور درخواست پوری کرنے والا نوڈ اصل قدر دیکھ سکتے ہیں۔ انکرپٹ شدہ ان پٹ پر کلیمز دستیاب نہیں۔ فیس کی اسپانسرشپ اس مرحلے پر منحصر نہیں۔

## 5. فیس پالیسی جانچیں {#_5-check-the-fee-policy}

فیس چین کی حالت کا حصہ ہے، نوڈ کنفیگریشن کا نہیں۔ جینیسس `root_fees_v1` نامی ایک کسٹم پیرامیٹر سیٹ کرتا ہے:

| فیلڈ | مطلب |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | فیس کی کرنسی۔ گلوبل لیجر پر یہ نیٹ ورک کا XOR ہے |
| `fee_sink_account_id` | وہ اکاؤنٹ جو تلف ہونے کے بجائے منتقل ہونے والی فیس وصول کرتا ہے |
| `sponsor_vault_custody_account_id` | وہ اکاؤنٹ جو تمام اسپانسر پروگرامز کے بیلنس رکھتا ہے |
| `successful_claim_fee_exempt_authorities` | وہ اکاؤنٹس جو XOR کے کامیاب عوامی کلیم پر کوئی فیس ادا نہیں کرتے |
| `base_fee` | ہر عام ٹرانزیکشن کی فیس |
| `per_byte_fee` | دستخط شدہ ٹرانزیکشن کے ہر بائٹ کی فیس |
| `per_instruction_fee` | ہر نیٹو انسٹرکشن کی فیس |
| `per_gas_unit_fee` | عمل درآمد میں ناپی گئی گیس کی ہر اکائی کی فیس |

SORA Nexus جینیسس ٹیمپلیٹ `per_instruction_fee` کو `0.001`، `per_gas_unit_fee` کو `0.00005`، اور باقی دو شرحوں کو `0` پر سیٹ کرتا ہے۔ گورننس شرحیں اور فیس وصول کرنے والا اکاؤنٹ بدل سکتی ہے؛ تبدیلی اگلے بلاک سے لاگو ہوتی ہے۔ کرنسی اور اسپانسر کا تحویلی اکاؤنٹ جینیسس کے بعد تبدیل نہیں ہو سکتے۔

نیٹ ورک فیس تلف کر دی جاتی ہے۔ کامیاب ٹرانزیکشن اپنے کیے ہوئے کام کی فیس ادا کرتی ہے، مگر اس حد سے کبھی زیادہ نہیں جس پر اس نے دستخط کیے ہوں۔ جو ٹرانزیکشن عمل درآمد کے دوران رد ہو جائے، وہ بھی اپنے کام کی فیس ادا کرتی ہے۔ جو ٹرانزیکشن قبولیت کے مرحلے پر رد ہو جائے، وہ کچھ ادا نہیں کرتی۔

## 6. اسپانسر بنائیں اور اس میں رقم ڈالیں {#_6-create-and-fund-the-sponsor}

ضرورت ہو تو اسپانسر کے لیے کلیدی جوڑا بنائیں:

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

عوامی کلید کو اپنے نیٹ ورک کے اکاؤنٹ فارمیٹ میں تبدیل کریں:

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

اسپانسر اکاؤنٹ کو اپنے نجی آن بورڈنگ عمل کے ذریعے رجسٹر کریں:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

اسپانسر کو کسی ٹریژری، کلیم اکاؤنٹ یا رقم رکھنے والے کسی اور اکاؤنٹ سے XOR بھیجیں:

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

اسپانسر والٹ کے اثاثوں کے لیے `Global` بیلنس پالیسی لازم ہے۔ صرف اسپانسر کے عام اکاؤنٹ میں فنڈ ڈالنے سے الگ پروگرام والٹ فنڈ نہیں ہوتا، اور ایک پروگرام دوسرے پروگرام کا بیلنس خرچ نہیں کر سکتا۔

Taira پر مشق کے لیے عوامی فاسیٹ استعمال کریں، جیسا کہ [Taira پر ٹیسٹ نیٹ XOR حاصل کریں](/ur/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) میں دکھایا گیا ہے۔

### ریویژن لکھیں {#write-the-revision}

قواعد اور حدود کو `revision.json` کے نام سے محفوظ کریں۔ یہ ریویژن ایپ ٹوکن کی منتقلیوں اور لاگ پیغامات کی فیس ادا کرتا ہے، اور صرف اندراج شدہ صارفین کے لیے:

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- قاعدے میں عین آپریشنز کی فہرست ہوتی ہے۔ کوئی وائلڈ کارڈ نہیں ہوتا، اور مطابقت رکھنے والا انکار کا قاعدہ اجازت کے قاعدے پر غالب آتا ہے۔ سلیکٹرز میں کسی ڈیپلائے شدہ کنٹریکٹ کو اس کے کوڈ ہیش اور انٹری پوائنٹس کے ساتھ، کسی IVM پروگرام کا عین ہیش، یا ملٹی سگ آپریشنز بھی درج کیے جا سکتے ہیں۔
- `per_transaction` ایک ٹرانزیکشن کی زیادہ سے زیادہ لاگت ہے۔ باقی حدود ایک بلاک پر، پورے پروگرام پر، اور `epoch_length_blocks` کے ایک ایپوک میں ایک صارف پر لاگو ہوتی ہیں۔ چاروں کا صفر سے زیادہ ہونا لازم ہے۔
- `reserve_floor` وہ بیلنس ہے جسے اسپانسرشپ استعمال نہیں کر سکتی۔
- ریویژن میں ترمیم نہیں ہو سکتی۔ کوئی قاعدہ یا حد بدلنے کے لیے ریویژن 2 تیار کریں۔

### پروگرام بنائیں، اس میں رقم ڈالیں اور اسے فعال کریں {#create-fund-and-activate-the-program}

اسپانسر ان پانچ انسٹرکشنز پر اسی ترتیب سے دستخط کرتا ہے۔ CLI میں ان کے لیے کوئی مخصوص کمانڈ نہیں، اس لیے یہ مثال Python SDK استعمال کرتی ہے:

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` وہ واحد اکاؤنٹ ہے جو والٹ سے نکالی گئی رقم وصول کر سکتا ہے۔ اس کا رجسٹر ہونا لازم ہے، اور یہ بعد میں بدل نہیں سکتا۔ `activate_at_height` وہ پہلا بلاک ہے جس پر ریویژن نافذ ہو سکتا ہے۔ جب تک پروگرام میں کم از کم ایک اندراج شدہ صارف نہ ہو یا وہ ڈیٹا اسپیس کا ڈیفالٹ نہ ہو، اور اس کے والٹ میں کم از کم `reserve_floor` جمع `per_transaction` کے برابر رقم نہ ہو، اسے فعال کرنے کی درخواست رد کر دی جاتی ہے۔

اسپانسر یہ کام کسی اور کے سپرد کر سکتا ہے۔ `CanManageFeeSponsorProgram` کسی دوسرے اکاؤنٹ کو ایک اسپانسر کے تمام پروگرامز کا انتظام کرنے دیتی ہے۔ `CanEnrollFeeSponsorProgram` کسی اکاؤنٹ کو ایک پروگرام میں صارفین کا اندراج کرنے اور انہیں ہٹانے دیتی ہے۔ رقم صرف خود اسپانسر نکال سکتا ہے۔

## 7. صارف کا اندراج کریں {#_7-enroll-a-user}

ہر مزید صارف اکاؤنٹ کا پروگرام میں اندراج کریں، مثلاً اپنی آن بورڈنگ سروس سے:

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

آپ اکاؤنٹ کے وجود میں آنے سے پہلے بھی اس کی آئی ڈی کا اندراج کر سکتے ہیں۔ پھر اس کی پہلی اسپانسر شدہ ٹرانزیکشن اسے رجسٹر کر سکتی ہے، بشرطیکہ کوئی قاعدہ اس انسٹرکشن کی اجازت دیتا ہو۔ اندراج سے کوئی انسٹرکشن چلانے کی اجازت نہیں ملتی۔

ان سب کی فیس ادا کرنے کے لیے جن کی ٹرانزیکشنز آپ کے ڈیٹا اسپیس کی طرف روٹ ہوتی ہیں، ریویژن کا اہلیت موڈ `enrolled_or_route_default` پر سیٹ کریں، اور آپریٹرز سے کہیں کہ ڈیٹا اسپیس کیٹلاگ میں پروگرام کا نام درج کریں:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

ممانعت کا قاعدہ اجازت کے قاعدے پر مقدم ہے۔ ڈیٹا اسپیس کا `fee_sponsor_program_id` راستے کی بنیادی اہلیت صرف تب دیتا ہے جب فعال ریویژن اجازت دے؛ لین دین کو پھر بھی اپنے عین پروگرام اور ریویژن کا نام دینا ہوتا ہے۔ پچھلی ریویژن کی زیرِ التوا مختص رقوم کی میعاد ختم ہونے تک فعالیت مؤخر ہو سکتی ہے۔

آن بورڈنگ سروسز کے لیے یہ چیزیں لاگ کریں:

- صارف اکاؤنٹ
- اسپانسر پروگرام اور ریویژن
- ڈیٹا اسپیس یا ایپلیکیشن
- منظوری کا ٹکٹ یا گورننس کا فیصلہ

## 8. اسپانسر شدہ ٹرانزیکشن جمع کرائیں {#_8-submit-a-sponsored-transaction}

گلوبل فیس آپشنز سے پروگرام منتخب کریں:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

ہر بار جمع کرانے کی ترتیب ایک ہی ہے۔ CLI اور SDK کے معاون فنکشنز یہ کام آپ کے لیے کرتے ہیں:

1. پروگرام اور ریویژن کے ساتھ عین وہی غیر دستخط شدہ ٹرانزیکشن بنائیں جو جمع کرانی ہے۔
2. صارف کی کلید سے `POST /v1/fees/quote` پر دستخط کریں۔ نوڈ جواب میں فیس کی مدات، پروگرام کی باقی گنجائش، اور ہر مد کی زیادہ سے زیادہ حد بتاتا ہے۔
3. یہ زیادہ سے زیادہ حدود ٹرانزیکشن میں ڈالیں، اس پر دستخط کریں، اور اسے جمع کرائیں۔

فیس کا تخمینہ رقم مختص نہیں کرتا۔ نوڈ ٹرانزیکشن قبول کرتے وقت دوبارہ جانچ کرتا ہے، اور پھر بلاک کے حتمی ہونے تک دستخط شدہ زیادہ سے زیادہ رقم مختص رکھتا ہے۔

| SDK | اسپانسر منتخب کریں | تخمینہ لیں اور دستخط کریں | پروگرام پڑھیں |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

فیس کی سیٹنگز ٹرانزیکشن میٹا ڈیٹا میں نہ ڈالیں۔ `fee_sponsor`، `gas_asset_id` اور `gas_limit` کلیدیں رد کر دی جاتی ہیں۔

## نمونہ 1: صارفین کوئی فیس ادا نہیں کرتے {#pattern-1-users-pay-no-fees}

اسے اس وقت استعمال کریں جب نیٹ ورک کی تمام فیس ایپلیکیشن یا آپریٹر برداشت کرتا ہو۔

ڈیولپرز کے لیے چیک لسٹ:

1. صارف کی ٹرانزیکشن کا عام پے لوڈ تبدیل نہ کریں۔
2. اسپانسر پروگرام اور ریویژن کو فیس ادا کنندہ کے طور پر منتخب کریں۔
3. تخمینہ لیں، پھر صارف کے طور پر دستخط کریں۔
4. نجی ڈیٹا اسپیس کے روٹ سے جمع کرائیں۔

صارف اکاؤنٹ کو XOR بیلنس کی ضرورت نہیں۔ فیس پوری کرنے کے لیے پروگرام کے والٹ میں `reserve_floor` سے اوپر کافی XOR رہنا چاہیے۔

## نمونہ 2: صارفین مقامی ٹوکن میں ادائیگی کرتے ہیں {#pattern-2-users-pay-a-local-token}

اسے اس وقت استعمال کریں جب صارفین کو XOR نہیں رکھنا چاہیے، لیکن ڈیٹا اسپیس پھر بھی ایپ کی اندرونی فیس، کریڈٹ کا خرچ، یا کوٹا ٹوکن چاہتا ہو۔

اس پیٹرن میں مقامی ٹوکن ایپلیکیشن کی ادائیگی ہے۔ یہ نیٹ ورک فیس کا اثاثہ نہیں۔ نیٹ ورک فیس اسپانسر پھر بھی XOR میں ادا کرتا ہے۔

مثال کے طور پر، نجی ڈیٹا اسپیس میں ایک مقامی ٹوکن استعمال کریں:

```text
usage#billing.team
```

آن بورڈنگ، سبسکرپشن کی تجدید یا کوٹا مختص کرتے وقت صارفین کو `usage#billing.team` دیں۔ پھر صارف کی ٹرانزیکشن کو اٹامک بنائیں:

1. مقامی ٹوکن صارف سے اسپانسر کو منتقل کریں
2. ایپ کا مطلوبہ آپریشن انجام دیں
3. اسپانسر پروگرام منتخب کریں تاکہ XOR اسپانسر ادا کرے

CLI سے سب سے سادہ فوری ٹیسٹ صرف مقامی ٹوکن کی منتقلی ہے، جس کی فیس XOR میں اسپانسر ہوتی ہے:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

حقیقی ایپ میں مقامی ٹوکن کی ادائیگی کو ایسی الگ ٹرانزیکشن کے طور پر جمع نہ کرائیں جس کی کامیابی کی ضمانت نہ ہو۔ ایک ہی دستخط شدہ ٹرانزیکشن بنائیں جس میں ادائیگی اور کاروباری انسٹرکشن دونوں ہوں، یا کنٹریکٹ کا ایسا انٹری پوائنٹ فراہم کریں جو کاروباری آپریشن لاگو کرنے سے پہلے مقامی ٹوکن وصول کرے۔

تبادلے کی پالیسی اپنی ایپ یا کنٹریکٹ میں رکھیں:

- کس آپریشن پر مقامی ٹوکن کی کتنی اکائیاں خرچ ہوتی ہیں
- مقامی ٹوکن کی آمد کے مطابق اسپانسر کا XOR کیسے دوبارہ بھرا جاتا ہے
- صارف کا بیلنس بہت کم ہونے پر کیا ہوتا ہے
- پروگرام کا والٹ یا بجٹ ختم ہونے پر کیا ہوتا ہے

ٹرانزیکشن کی ہر انسٹرکشن کا، بشمول ٹوکن کی منتقلی کے، پروگرام کے ریویژن کے کسی اجازت والے قاعدے سے مطابقت رکھنا لازم ہے۔

## اسپانسر شدہ ناکام ٹرانزیکشنز کو ڈیبگ کریں {#debug-failed-sponsored-transactions}

رد ہونے کے جواب میں ایک مستحکم کوڈ، یہ بات کہ دوبارہ کوشش مددگار ہو سکتی ہے یا نہیں، لیجر کی اونچائی، اور پروگرام اور ریویژن شامل ہوتے ہیں:

| کوڈ | کیا جانچیں |
| --- | --- |
| `program_not_found`، `revision_not_found` | درخواست میں پروگرام آئی ڈی یا ریویژن نمبر۔ |
| `program_not_active`، `revision_not_active` | پروگرام ابھی تیاری میں ہے، موقوف ہے یا بند ہو رہا ہے، یا کوئی دوسرا ریویژن فعال ہے۔ |
| `beneficiary_not_eligible` | صارف کا اندراج نہیں ہوا، اور روٹ کا کوئی مطابق ڈیفالٹ پروگرام نہیں۔ |
| `operation_not_allowed`، `operation_denied` | اجازت کا کوئی قاعدہ کسی انسٹرکشن سے مطابقت نہیں رکھتا، یا انکار کا کوئی قاعدہ مطابقت رکھتا ہے۔ |
| `fee_asset_not_covered` | ریویژن میں فیس کی کرنسی کے لیے کوئی بجٹ نہیں۔ |
| `program_transaction_limit_exceeded` | فیس `per_transaction` سے زیادہ ہے۔ |
| `program_block_budget_exhausted` | اگلے بلاک کا انتظار کریں۔ |
| `program_epoch_budget_exhausted`، `beneficiary_epoch_budget_exhausted` | اگلے ایپوک کا انتظار کریں، یا زیادہ حد والا ریویژن فعال کریں۔ |
| `vault_insufficient` | پروگرام میں رقم ڈالیں۔ بیلنس `reserve_floor` سے اوپر رہنا چاہیے۔ |
| `invalid_gas_limit`, `signed_limit_exceeded` | تازہ فیس تخمینے کے مقابل گیس حد اور دستخط شدہ زیادہ سے زیادہ رقوم۔ |
| `invalid_program_configuration` | ڈیٹا اسپیس اپنا بنیادی لیجر خود چلاتا ہے، یا پروگرام کا ریکارڈ غلط ہے۔ |

غیر واضح نتیجے والی ارسال کی تحقیق میں اصل لین دین ہیش اور فیس انکار کی تفصیلات محفوظ رکھیں۔ متبادل بنانے سے پہلے اس کی حیثیت کی تصدیق کریں۔

پیٹرن 2 کی ڈیبگنگ کرتے وقت اسپانسر کا آزاد XOR بھی دیکھیں، جس سے آپ والٹ دوبارہ بھرتے ہیں، اور صارف کا ٹوکن بیلنس بھی:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## اسپانسر کا انتظام چلائیں {#operate-the-sponsor}

اسپانسر کو ٹریژری اکاؤنٹ سمجھیں:

- ٹیسٹ نیٹ، اسٹیجنگ اور مین نیٹ کے لیے اسپانسر کی الگ الگ کلیدیں رکھیں
- والٹ کا بیلنس `reserve_floor` تک پہنچنے سے پہلے الرٹ جاری کریں
- ایسی حدود مقرر کریں جو ناپی گئی ٹریفک سے مطابقت رکھتی ہوں، اور `per_beneficiary_epoch` کم رکھیں
- اپنی ایپلیکیشن یا گیٹ وے میں اسپانسر شدہ رائٹس کی شرح محدود کریں
- جب صارفین ڈیٹا اسپیس چھوڑ دیں تو ان کا اندراج ختم کریں
- صارف کی ٹرانزیکشن کے ہیشز، مقامی ٹوکن کی ادائیگیوں، اور ہر ٹرانزیکشن کے نتیجے میں موجود فیس رسید کا باہم ملان کریں

کسی ایک صارف کو `UnenrollFeeSponsorBeneficiary` سے روکیں۔ پورے پروگرام کو `PauseFeeSponsorProgram` سے روکیں:

| انسٹرکشن | اثر |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | نئی اسپانسرشپ رد کرتی ہے۔ والٹ سے رقم نکالی جا سکتی ہے |
| `BeginCloseFeeSponsorProgram` | موقوف پروگرام کو بند کرنے کا عمل شروع کرتی ہے |
| `WithdrawFeeSponsorProgram` | موقوف یا بند ہوتے پروگرام کے والٹ کا بیلنس ادائیگی وصول کرنے والے اکاؤنٹ کو بھیجتی ہے |
| `CloseFeeSponsorProgram` | پروگرام کو ہمیشہ کے لیے بند کرتی ہے۔ اس کا نام دوبارہ استعمال نہیں ہو سکتا |

Python SDK میں ہر ایک کے لیے بلڈر موجود ہے، جیسے `Instruction.pause_fee_sponsor_program`۔

## متعلقہ صفحات {#related-pages}

- [SORA Nexus ڈیٹا اسپیسز سے جڑیں](/ur/get-started/sora-nexus-dataspaces.md)
- [CLI سے Iroha 3 چلائیں](/ur/get-started/operate-iroha-via-cli.md)
- [اثاثے](/ur/blockchain/assets.md)
- [اجازتیں](/ur/blockchain/permissions.md)
- [اجازت کے ٹوکن](/ur/reference/permissions.md)
- [فیس پالیسی، پروگرام کا دورِ حیات اور تخمینے کا پروٹوکول](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [اسپانسر پروگرام کی ٹائپ شدہ ہدایات](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
