---
translation_locale: ur
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## نتیجہ {#outcome}

Taira پر NFT کی حالت دیکھیں، پھر تیار کردہ مقامی نیٹ ورک پر ایک منفرد NFT رجسٹر، اپ ڈیٹ اور منتقل کریں اور اس کی کوئری کریں۔ اس طریقۂ کار میں مکمل نام `name$domain.dataspace` والی NFT آئی ڈی اور مالکان کی کینونیکل I105 آئی ڈیز استعمال ہوتی ہیں۔

## پیشگی ضروریات {#prerequisites}

- `curl`، `jq`، اور موجودہ `iroha`، `kagami` اور `musubi` بائنریز۔
- Taira تک صرف پڑھنے کی رسائی۔
- تحریری کارروائیوں کے لیے [Iroha شروع کریں](/ur/get-started/launch-iroha.md) سے تیار کردہ مقامی نیٹ ورک، `./localnet/client.toml` سمیت، اور `http://127.0.0.1:8080` پر Torii۔

## مراحل {#steps}

### 1. Taira کے عوامی مجموعے کا جائزہ لیں {#_1-inspect-the-public-taira-collection}

خالی صفحہ بھی کامیاب ریڈ ہے: اس کا مطلب ہے کہ درخواست کردہ صفحے میں نظر آنے والے کوئی NFT نہیں۔

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT منفرد ریکارڈز ہیں، عددی بیلنس نہیں۔ ان کی ایک آئی ڈی، ایک مالک، اور JSON قدروں کا ایک مختصر میپ ہوتا ہے۔ مجموعے میں اس میپ کو `metadata` کہتے ہیں؛ NFT ریکارڈ اور `iroha` CLI اسے `content` کہتے ہیں۔

### 2. مقامی مالکان کی آئی ڈیز تیار کریں {#_2-prepare-local-owner-ids}

NFT کا تعلق ایک ڈومین سے ہوتا ہے، اور ڈومین کا مالک اس میں NFT رجسٹر کر سکتا ہے۔ مقامی کلائنٹ اکاؤنٹ کے لیے ایک ڈومین حاصل کریں:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

نجی کلید ظاہر کیے بغیر کلائنٹ کی اکاؤنٹ آئی ڈی اخذ کریں، پھر ایک دوسرا اکاؤنٹ بنائیں جو NFT وصول کرے گا:

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

اگر آپ اس نیٹ ورک پر پہلے ہی کوئی اور عملی مثال چلا چکے ہیں تو `musubi`، `kagami` اور `account register` کی کمانڈز چھوڑ دیں اور صرف متغیرات سیٹ کریں۔

`$` کی علامت NFT کی متنی شکل کا حصہ ہے۔ ڈومین اور ڈیٹا اسپیس کا مکمل لاحقہ `docs.universal` برقرار رکھیں۔

### 3. ابتدائی مواد کے ساتھ NFT رجسٹر کریں {#_3-register-the-nft-with-initial-content}

CLI ابتدائی JSON آبجیکٹ معیاری ان پٹ سے پڑھتا ہے۔ موجودہ مجاز اکاؤنٹ مالک بن جاتا ہے۔

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. مواد کا میپ اپ ڈیٹ کریں {#_4-update-the-content-map}

میٹا ڈیٹا کی قدریں JSON ہیں۔ کلید سیٹ کرنے سے وہی ایک اندراج شامل یا تبدیل ہوتا ہے؛ پورا NFT ریکارڈ تبدیل نہیں ہوتا۔

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. ملکیت منتقل کریں {#_5-transfer-ownership}

دونوں کینونیکل I105 اکاؤنٹ آئی ڈیز دیں۔ عرفی نام کو `--from` یا `--to` کے طور پر استعمال کرنے سے پہلے اس سے اکاؤنٹ آئی ڈی معلوم کرنا ضروری ہے۔

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning اجازت کی حد

یہی کمانڈز Taira پر `taira.client.toml` اور ایسے ڈومین کے ساتھ کام کرتی ہیں جو آپ کے اکاؤنٹ نے وہاں لیز پر لیا ہو۔ جو اکاؤنٹ ڈومین یا NFT کا مالک نہ ہو، اسے عین متعلقہ اجازت درکار ہے: `CanRegisterNft`، `CanTransferNft`، `CanUnregisterNft` یا `CanModifyNftMetadata`۔

:::

### 6. کنٹریکٹ میں NFT استعمال کریں {#_6-use-nfts-in-a-contract}

کنٹریکٹ کی ملکیت والے کاموں کے لیے Kotodama، NFT کی ٹائپ شدہ ہوسٹ کالز فراہم کرتا ہے۔ یہ مثال ایک NFT رجسٹر کرتی ہے، اسے منتقل کرتی ہے، اس کا مواد اپ ڈیٹ کرتی ہے، اور اسے ہٹا دیتی ہے:

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

دونوں مقررہ اکاؤنٹ آئی ڈیز آزمائشی قدریں ہیں۔ یہ CLI کے مراحل والی `CURRENT_OWNER` اور `NEW_OWNER` نہیں۔ ایپلیکیشن کے کنٹریکٹ میں اکاؤنٹس کو آرگیومنٹس کے طور پر لیں، پھر اسے [اسمارٹ کنٹریکٹس](./smart-contracts.md) کے مطابق کمپائل، ٹیسٹ، ڈیپلائے اور کال کریں۔ کنٹریکٹ لیجر پر اپنے الگ اکاؤنٹ کے طور پر کام کرتا ہے، اس لیے اس اکاؤنٹ کو ڈومین اور NFT پر اختیار درکار ہے۔

## تصدیق کریں {#verify}

NFT کو براہِ راست پڑھیں اور تصدیق کریں کہ اس کا مالک بدل گیا ہے جبکہ اس کا مواد اس کے ساتھ منسلک رہا ہے:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

کسی اکاؤنٹ کی ملکیت کے تمام NFT تلاش کرنے کے لیے مجموعے کو فلٹر کریں:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## مسائل کا حل {#troubleshooting}

- NFT آئی ڈی ہمیشہ مکمل شکل `name$domain.dataspace` میں لکھیں۔ شیل میں اسے سنگل کوٹس میں رکھیں تاکہ `$` پھیل نہ جائے۔
- ایک ہی NFT آئی ڈی کی دوبارہ رجسٹریشن رد ہو جاتی ہے۔ نیا مقامی نیٹ ورک استعمال کریں یا الگ ریکارڈ کے لیے ایک مستقل نئی آئی ڈی منتخب کریں۔
- میٹا ڈیٹا کا ان پٹ معیاری ان پٹ پر درست JSON ہونا چاہیے۔ JSON کے اقتباسی نشانوں کے بغیر شیل اسٹرنگ میٹا ڈیٹا کی قدر نہیں۔
- موجودہ مالک کے علاوہ کسی اور اکاؤنٹ کی طرف سے دستخط شدہ منتقلی کے لیے NFT کے ڈومین کی ملکیت یا عین `CanTransferNft` کی عطا کردہ اجازت درکار ہوتی ہے؛ `--from` میں تبدیلی کرنے سے دستخط کنندہ تبدیل نہیں ہوتا۔
- منتقلی صرف `owned_by` کو تبدیل کرتی ہے۔ میٹا ڈیٹا کی تازہ کاریاں اور غیر رجسٹریشن ڈومین کے مالک یا اس NFT کے لیے `CanModifyNftMetadata` یا `CanUnregisterNft` رکھنے والے اکاؤنٹ کے پاس رہتی ہیں؛ نیا مالک اسے آگے منتقل کر سکتا ہے۔
- Taira خالی NFT مجموعہ واپس کر سکتا ہے۔ `items: []` کو اس بات کا ثبوت نہ سمجھیں کہ NFT کی انسٹرکشنز دستیاب نہیں۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر NFT کے انٹیگریشن ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [پن شدہ کمٹ پر Kotodama کی NFT ہوسٹ کالز کے ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [پن شدہ کمٹ پر Kotodama کے NFT لائف سائیکل کا عین آزمائشی ڈیٹا](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [مقررہ commit پر Kotodama دستاویزی مثالوں کے ٹیسٹ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/ur/blockchain/nfts.md)
- [میٹا ڈیٹا](/ur/blockchain/metadata.md)
- [انسٹرکشنز](/ur/blockchain/instructions.md)
- [اجازت کے ٹوکن](/ur/reference/permissions.md)
