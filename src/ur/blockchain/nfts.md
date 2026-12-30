---
translation_locale: ur
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

Iroha میں NFT لیجر کا ایک منفرد آبجیکٹ ہے جس کا ایک مالک ہوتا ہے۔ NFT اس وقت استعمال کریں جب کسی ریکارڈ کو اپنی شناخت، میٹا ڈیٹا، لائف سائیکل ایونٹس اور ملکیت کی منتقلی درکار ہو، لیکن عددی بیلنس کی ضرورت نہ ہو۔

عددی [اثاثے](/ur/blockchain/assets.md) کے برعکس، NFT میں عددی درستی، اجرا کی اہلیت یا فی اکاؤنٹ مقداریں نہیں ہوتیں۔ NFT ایک رجسٹر شدہ آبجیکٹ کی صورت میں موجود ہوتا ہے، اور ملکیت کا ریکارڈ براہِ راست اسی آبجیکٹ پر رکھا جاتا ہے۔

## ساخت {#structure}

رجسٹر شدہ `Nft` میں یہ چیزیں ہوتی ہیں:

- `id`: ایک `NftId`
- `content`: میٹا ڈیٹا جو NFT کی وضاحت کرتا ہے
- `owned_by`: وہ اکاؤنٹ جو NFT کا مالک ہے

`content` فیلڈ ایک `Metadata` میپ ہے۔ اسے مختصر رکھیں: اس میں وضاحتی فیلڈز، مستحکم حوالے، ہیشز، URI یا SoraFS پاتھ محفوظ کریں۔ بڑی دستاویزات، میڈیا یا تیزی سے بدلنے والی ایپلیکیشن حالت آف چین رکھیں، اور NFT پر صرف ایک قابلِ تصدیق حوالہ رکھیں۔

## Taira پر آزمائیں {#try-it-on-taira}

جانچیں کہ عوامی Taira ٹیسٹ نیٹ پر اس وقت NFT ریکارڈز موجود ہیں یا نہیں:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

نوڈ جو NFT روٹس فراہم کرتا ہے، انہیں لائیو OpenAPI دستاویز میں دیکھیں:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

عوامی ٹیسٹ نیٹ پر خالی `items` ارے ایک درست جواب ہے۔ اس کا مطلب ہے کہ موجودہ صفحے میں کوئی NFT نہیں، یہ نہیں کہ NFT انسٹرکشنز دستیاب نہیں۔

## NFT ID {#nft-ids}

`NftId` کی متنی شکل یہ ہے:

```text
name$domain
name$domain.dataspace
```

مثلاً `badge$docs.universal`، `docs.universal` ڈومین میں موجود NFT `badge` کی شناخت کرتا ہے۔ اگر ڈیٹا اسپیس نہ لکھا جائے تو پارسر `universal` ڈیٹا اسپیس استعمال کرتا ہے، اس لیے `badge$docs` کو `badge$docs.universal` سمجھا جاتا ہے۔

NFT آئی ڈیز کے لیے مستحکم نام استعمال کریں۔ آئی ڈی آبجیکٹ کی وہ شناخت ہے جسے انسٹرکشنز، کوئریز، اجازتیں، ایونٹ فلٹرز اور ایپلیکیشن کے حوالے استعمال کرتے ہیں۔

## لائف سائیکل {#lifecycle}

NFT کے لائف سائیکل کے آپریشنز Iroha کی خصوصی انسٹرکشنز استعمال کرتے ہیں:

- [`Register`](/ur/blockchain/instructions.md#un-register) ابتدائی `content` کے ساتھ NFT بناتی ہے۔ دستخط کرنے والا اکاؤنٹ مالک بن جاتا ہے۔
- [`Unregister`](/ur/blockchain/instructions.md#un-register) NFT کو ہٹاتی ہے۔
- [`Transfer`](/ur/blockchain/instructions.md#transfer) `owned_by` کو بدلتی ہے۔
- [`SetKeyValue` اور `RemoveKeyValue`](/ur/blockchain/instructions.md#setkeyvalue-removekeyvalue) NFT کا میٹا ڈیٹا اپ ڈیٹ کرتی ہیں۔

## مقامی طور پر آزمائیں {#try-it-locally}

ان مثالوں میں فرض کیا گیا ہے کہ آپ مقامی نیٹ ورک شروع کر چکے ہیں اور آپ کے پاس [CLI رہنما](/ur/get-started/operate-iroha-via-cli.md) سے تیار کردہ کلائنٹ کنفیگریشن موجود ہے۔ ٹرانزیکشن جمع کرانے والی کمانڈز `--fee-payer authority` سے فیس ادا کنندہ بتاتی ہیں:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

تیار کردہ لوکل نیٹ اپنے کلائنٹ کے لیے کوئی ایپلیکیشن ڈومین رجسٹر نہیں کرتا۔ `NFT_DOMAIN` کو ایسے ڈومین پر مقرر کریں جس کا مالک دستخط کرنے والا اکاؤنٹ ہو، یا جس کے لیے اس کے پاس `CanRegisterNft` ہو۔ نیا ڈومین بنانے کے لیے [ڈومینز](/ur/blockchain/domains.md#registration) میں بیان کردہ اعلانیہ `app alias setup plan` اور `app alias setup apply` عمل استعمال کریں۔

NFT رجسٹر کریں۔ رجسٹریشن ابتدائی مواد کا JSON معیاری ان پٹ سے پڑھتی ہے:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

NFT کو براہِ راست دیکھیں اور پھر تمام NFT کی فہرست حاصل کریں:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

میٹا ڈیٹا کی ایک کلید شامل کریں اور NFT دوبارہ پڑھیں:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

میٹا ڈیٹا کی کلید ہٹائیں:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

اختیاری طور پر NFT منتقل کریں۔ `owned_by` سے موجودہ مالک پڑھنے کے لیے `ledger nft get` اور منزل کے اکاؤنٹ ID کو تلاش کرنے کے لیے `account list --all` استعمال کریں۔

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

مشق کے بعد مثال والا NFT ہٹا دیں۔ NFT کے ڈومین کا مالک اسے ہٹا سکتا ہے، چاہے وہ کسی دوسرے اکاؤنٹ کو منتقل ہو چکا ہو:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## کوئریز اور ایونٹس {#queries-and-events}

NFT کی فہرست کے لیے [`FindNfts`](/ur/reference/queries.md#assets-nfts-and-rwas)، کسی ایک کو پڑھنے کے لیے [`FindNftById`](/ur/reference/queries.md#assets-nfts-and-rwas)، اور کسی اکاؤنٹ کی ملکیت والے NFT کی فہرست کے لیے [`FindNftsByAccountId`](/ur/reference/queries.md#assets-nfts-and-rwas) استعمال کریں۔

NFT کی رجسٹریشن، حذف، منتقلی اور میٹا ڈیٹا کی اپ ڈیٹس پر NFT ڈیٹا ایونٹس جاری ہوتے ہیں۔ لیجر کی تبدیلیوں کو سبسکرائب کرتے وقت یا ایسے ٹرگرز بناتے وقت جو NFT کے لائف سائیکل ایونٹس پر ردعمل دیتے ہوں، `Nft` ڈیٹا ایونٹ فلٹر استعمال کریں۔

## اجازتیں {#permissions}

ڈومین کا مالک اس میں موجود NFT کو کنٹرول کرتا ہے۔ NFT کا مالک اسے منتقل کر سکتا ہے، لیکن اجازت کے ٹوکن کے بغیر نہ اس کا مواد بدل سکتا ہے اور نہ اسے ہٹا سکتا ہے:

| کارروائی | ڈیفالٹ کے طور پر کون کر سکتا ہے | دوسرے اکاؤنٹ کے لیے ٹوکن |
| --- | --- | --- |
| NFT رجسٹر کرنا | ڈومین کا مالک | `CanRegisterNft` |
| NFT کی رجسٹریشن ختم کرنا | ڈومین کا مالک | `CanUnregisterNft` |
| NFT منتقل کرنا | NFT کا مالک یا ڈومین کا مالک | `CanTransferNft` |
| NFT کا مواد بدلنا | ڈومین کا مالک | `CanModifyNftMetadata` |

یہ قواعد نیٹ ورک کا [ایگزیکیوٹر](/ur/blockchain/permissions.md#runtime-validators) نافذ کرتا ہے، اس لیے نیٹ ورک اسے اپ گریڈ کر کے اجازت کے قواعد اپنی ضرورت کے مطابق بدل سکتا ہے۔ ڈیفالٹ ٹوکنز کی فہرست کے لیے [اجازت کے ٹوکن](/ur/reference/permissions.md) دیکھیں۔

## NFT کی فروخت {#selling-nfts}

سادہ منتقلی کوئی ادائیگی وصول نہیں کرتی۔ ڈیٹا ماڈل میں مقررہ قیمت پر فروخت بھی موجود ہے: بیچنے والا ایک قیمت پر NFT کی پیشکش کرتا ہے، اور خریدار ایک ہی قدم میں ادائیگی کر کے اسے حاصل کر لیتا ہے۔ ڈیفالٹ ایگزیکیوٹر یہ انسٹرکشنز رد کرتا ہے۔ [NFT کی پیشکشیں](/ur/blockchain/financial-instruments.md#nft-offers) دیکھیں۔

## NFT کا انتخاب {#choosing-nfts}

NFT ایسے ریکارڈز کے لیے استعمال کریں جن میں انفرادیت اور ملکیت اہم ہوں:

- سرٹیفکیٹس، بیجز، لائسنس اور تصدیق نامے
- رکنیت یا رسائی کے ریکارڈز
- شناخت سے منسلک یا اکاؤنٹ کی ملکیت والے ایپلیکیشن ریکارڈز
- آف چین میڈیا، دستاویزات یا مینی فیسٹس کے حوالے

فنجیبل بیلنس کے لیے عددی اثاثہ استعمال کریں، اور جب ڈیٹا لیجر کے کسی موجودہ آبجیکٹ کی صرف ایک مختصر خصوصیت ہو تو سادہ [میٹا ڈیٹا](/ur/blockchain/metadata.md) استعمال کریں۔

یہ بھی دیکھیں:

- [اثاثے](/ur/blockchain/assets.md)
- [میٹا ڈیٹا](/ur/blockchain/metadata.md)
- [انسٹرکشنز](/ur/blockchain/instructions.md)
- [کوئریز](/ur/blockchain/queries.md)
