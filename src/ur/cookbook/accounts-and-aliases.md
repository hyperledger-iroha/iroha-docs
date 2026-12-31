---
translation_locale: ur
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# اکاؤنٹس اور عرفی نام {#accounts-and-aliases}

## نتیجہ {#outcome}

ڈومین کے بغیر کینونیکل I105 اکاؤنٹ آئی ڈیز اور ان سے الگ منسلک کیے گئے پڑھنے میں آسان عرفی ناموں، جیسے `treasury@payments.universal`، کے ساتھ محفوظ طریقے سے کام کریں۔ آپ Taira کے اکاؤنٹس دیکھیں گے، اپنی کینونیکل آئی ڈی اخذ کریں گے، اور عرفی ناموں سے اکاؤنٹ معلوم کریں گے۔ مقامی نیٹ ورک پر آپ ایک دوسرا اکاؤنٹ بھی رجسٹر کریں گے اور اپنے اکاؤنٹ کو عرفی نام دیں گے۔

## پیشگی ضروریات {#prerequisites}

- `curl`، `jq`، Python 3.11 یا بعد کا ورژن، اور موجودہ `iroha` CLI۔
- اپنا اکاؤنٹ دیکھنے کے لیے [Taira سے جڑیں](./connect-to-taira.md) سے حاصل کردہ `taira.client.toml`۔
- Taira فاسیٹ یا نیٹ ورک کے گورننس کے تحت آن بورڈنگ کے راستے سے بنایا گیا اکاؤنٹ، اس سے پہلے کہ آپ کسی مخصوص اکاؤنٹ کی ریڈ کے کامیاب ہونے کی توقع کریں۔
- تحریری مراحل کے لیے [Iroha شروع کریں](/ur/get-started/launch-iroha.md) والا مقامی نیٹ ورک اور `kagami` اور `musubi` بائنریز۔

## مراحل {#steps}

### 1. Taira پر کینونیکل اکاؤنٹس کا جائزہ لیں {#_1-inspect-canonical-accounts-on-taira}

اکاؤنٹس کی عوامی فہرست ہمیشہ کینونیکل I105 آئی ڈیز واپس کرتی ہے۔ عرفی نام اختیاری ہیں۔ انہیں `select` سے مانگیں:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id` سے ملنے والی آئی ڈی اکاؤنٹ کے سخت فیلڈز کے لیے درست ہے۔ اس کے ساتھ ڈومین نہ جوڑیں۔ عرفی نام صارف کو نظر آنے والی تلاش کی کلید ہے، کوئی دوسری کینونیکل شناخت نہیں۔

### 2. اپنی Taira I105 آئی ڈی اخذ کریں اور اسے معیاری شکل دیں {#_2-derive-and-normalize-your-taira-i105-id}

مقامی کنفیگریشن سے صرف عوامی کلید پڑھیں۔ ایک ہی عوامی کلید مختلف عوامی نیٹ ورکس کے پروفائلز کے لیے مختلف طریقے سے انکوڈ ہوتی ہے، اس لیے `taira` واضح طور پر منتخب کریں۔

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

معیاری شکل میں لائی گئی قدر کو `TAIRA_ACCOUNT_ID` کے بالکل برابر ہونا چاہیے۔ آئی ڈی عوامی کلید کی کمٹمنٹ ہے: یہ اکاؤنٹ کی شناخت کرتی ہے مگر کلید ظاہر نہیں کرتی۔

### 3. اکاؤنٹ اور اس کے اثاثے پڑھیں {#_3-read-the-account-and-its-assets}

اکاؤنٹ بننے کے بعد اس کی براہِ راست کوئری کریں اور اثاثوں کا ایک محدود صفحہ حاصل کریں۔ I105 قدر کو پاتھ میں استعمال کرنے سے پہلے URL انکوڈ کریں۔

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

آخری صفحے پر `next_cursor` کی قدر `null` ہوتی ہے۔ ورنہ اسے `cursor` کے طور پر واپس بھیجیں۔

### 4. اکاؤنٹ سے منسلک عرفی نام تلاش کریں {#_4-look-up-aliases-bound-to-the-account}

ریورس ریزولور ایک عین مطابق کینونیکل اکاؤنٹ ID کو قبول کرتا ہے۔ عوامی ڈیٹا بیس صفوں کو درخواست دستخط ہیڈر کے بغیر پڑھا جاسکتا ہے۔ محدود ڈیٹا بیسوں میں مجاز دستخط شدہ درخواست کی ضرورت ہوتی ہے۔

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

`total: 0` درست ہے: اکاؤنٹ کے لیے عرفی نام ضروری نہیں۔ جب عرفی نام منسلک ہو تو اس کے عین مکمل عرفی نام سے اکاؤنٹ معلوم کریں اور واپس آنے والی اکاؤنٹ آئی ڈی کا موازنہ کریں:

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. مقامی نیٹ ورک پر اکاؤنٹ رجسٹر کریں {#_5-register-an-account-on-a-local-network}

Kagami نئی کلیدوں کے ساتھ کلائنٹ کنفیگریشنز بنا سکتا ہے۔ یہ `alice` کے لیے `./localnet/clients/alice.toml` میں ایک کنفیگریشن بناتا ہے۔ آؤٹ پٹ ڈائریکٹری نئی یا خالی ہونی چاہیے، اس لیے بعد میں مزید کنفیگریشنز بناتے وقت کوئی اور `--out-dir` استعمال کریں:

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` تیار کردہ مقامی نیٹ ورک کا ایڈریس پریفکس ہے۔ ایسی آئی ڈی رجسٹر کرنا جس کی نجی کلید ضائع ہو چکی ہو، ایک ناقابلِ استعمال اکاؤنٹ بناتا ہے، اس لیے `alice.toml` کو اپنی دوسری مقامی کلیدوں کے ساتھ رکھیں۔

### 6. مقامی نیٹ ورک پر عرفی نام منسلک کریں {#_6-bind-an-alias-on-a-local-network}

عرفی نام، ڈومین کی طرح، لیز پر لیا گیا نام ہے۔ پہلے اسے رکھنے کے لیے ایک ڈومین حاصل کریں:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

پھر کلائنٹ اکاؤنٹ کے لیے عرفی نام `treasury@docs.universal` بیان کریں۔ تخمینے کا گارڈ کرائے کی بالائی حد مقرر کرتا ہے اور قیمت کی اس پالیسی کو نامزد کرتا ہے جسے آپ قبول کرتے ہیں:

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` اکاؤنٹ کے عرفی نام کی قیمت کی پالیسی کی آئی ڈی ہے۔ تبدیلی کا منصوبہ بنائیں، کرائے کا تخمینہ دیکھیں، اور ایک منٹ کے اندر منصوبہ لاگو کریں:

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

حاصل ہونے والی `account_id` وہی قدر ہے جو `OWNER` کی ہے۔

::: warning اجازت کی حد

Taira فاسیٹ کلیم کرنے والے کا اکاؤنٹ بنا سکتا ہے، مگر اس سے اکاؤنٹس رجسٹر کرنے یا عرفی ناموں کا انتظام کرنے کا عمومی اختیار نہیں ملتا۔ کوئی اور اکاؤنٹ رجسٹر کرنے کے لیے `CanRegisterAccount` درکار ہو سکتی ہے۔ عرفی نام کے لیے فعال لیز اور اس کے ڈومین یا ڈیٹا اسپیس پر اختیار بھی درکار ہے۔

:::

## تصدیق کریں {#verify}

ثابت کریں کہ کنفیگریشن کی عوامی کلید، I105 انکوڈنگ اور منسلک عرفی نام، تینوں ایک ہی کینونیکل اکاؤنٹ آئی ڈی تک پہنچتے ہیں:

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

کینونیکل اکاؤنٹ آئی ڈیز محفوظ کریں۔ دستخط، اجازتوں اور ٹرانزیکشن کی انسٹرکشنز کے لیے کینونیکل آئی ڈیز استعمال کریں۔ عرفی نام سے اکاؤنٹ ایپلیکیشن کی سرحد پر معلوم کریں۔ کارروائی میں استعمال ہونے والی کینونیکل اکاؤنٹ آئی ڈی محفوظ رکھیں۔

## مسائل کا حل {#troubleshooting}

- پارسنگ یا پریفکس کی خرابی کا مطلب عموماً یہ ہے کہ ایڈریس کسی دوسرے نیٹ ورک پروفائل کے لیے انکوڈ کیا گیا تھا۔ `--profile taira` سے اسے معیاری شکل میں لائیں اور عدم مطابقت کو رد کریں۔
- اکاؤنٹ کے لیے `404` کا مطلب ہے کہ اکاؤنٹ ابھی موجود نہیں۔ تحریری ٹرانزیکشن بھیجنے سے پہلے فاسیٹ کا کلیم مکمل کریں۔
- ریورس ریزولور سے `total: 0` کا مطلب ہے کہ کوئی نظر آنے والا عرفی نام منسلک نہیں؛ یہ اکاؤنٹ کی تلاش کی ناکامی نہیں۔
- `401` یا `403` ایک عرفی راستہ سے محدود ڈیٹا اسپیس یا ناکافی درست حل کی اجازت کا اشارہ کرتا ہے۔ واپسی کے طور پر وسیع سابقہ تلاش کا استعمال نہ کریں۔
- پڑھنے میں آسان `name@domain.dataspace` قدر ہر اس جگہ قبول نہیں ہوتی جہاں کینونیکل I105 آئی ڈی درکار ہو۔ پہلے اس سے اکاؤنٹ آئی ڈی معلوم کریں۔
- اگر مقامی نیٹ ورک پر اکاؤنٹ کی رجسٹریشن کامیاب ہو لیکن Taira اسے رد کر دے تو فرق اختیار کا ہے۔ `CanRegisterAccount` حاصل کریں؛ توثیق سے بچنے کے لیے اکاؤنٹ آئی ڈی نہ بدلیں۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر کینونیکل اکاؤنٹ ایڈریس کی امپلیمنٹیشن](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- مقررہ commit پر [اکاؤنٹ اینڈ پوائنٹ کے Torii اسموک ٹیسٹ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) اور [عرفی نام کے روٹ ٹیسٹ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [اکاؤنٹس](/ur/blockchain/accounts.md)
- [ڈیٹا ماڈل کے عرفی نام](/ur/blockchain/data-model.md#aliases)
- [نام رکھنے کے اصول](/ur/reference/naming.md)
- [اجازت کے ٹوکن](/ur/reference/permissions.md)
