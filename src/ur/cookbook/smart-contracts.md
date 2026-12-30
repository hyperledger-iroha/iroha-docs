---
translation_locale: ur
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# اسمارٹ کنٹریکٹ بنائیں اور ڈیپلائے کریں {#build-and-deploy-a-smart-contract}

## نتیجہ {#outcome}

ایک چھوٹا Kotodama کنٹریکٹ لکھیں، اسے اپنے کمپیوٹر پر ٹیسٹ کریں، مقامی نیٹ ورک پر ڈیپلائے کریں، اور کال کریں۔ یہ کنٹریکٹ لیجر کی حالت میں سلام گنتا ہے۔

## پیشگی ضروریات {#prerequisites}

- کمٹ `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` پر Iroha کا سورس چیک آؤٹ، جس میں ایک ہی بلڈ کے `kagami`، `iroha3d` اور `iroha` آپ کے `PATH` پر ہوں۔ [Iroha انسٹال کریں](/ur/get-started/install-iroha.md) دیکھیں۔
- `koto` کمپائلر، اسی صفحے سے۔
- `jq`.

آپ کو رقم والا اکاؤنٹ درکار نہیں۔ ڈیپلائے کرتے وقت `kagami` ایک مقامی نیٹ ورک بناتا ہے جس میں رقم والا ڈیولپر اکاؤنٹ ہوتا ہے۔

کام ان ٹولز میں تقسیم ہے:

| ٹول | کس لیے استعمال کریں |
| --- | --- |
| `koto` | ایک ایک Kotodama فائل کو جانچنا، ٹیسٹ کرنا، فارمیٹ کرنا اور کمپائل کرنا |
| `kagami contract` | مقامی نیٹ ورک پر کنٹریکٹس ڈیپلائے اور کال کرنا |
| `musubi` | کنٹریکٹ کا پیکج کے طور پر انتظام کرنا، اور اسے Taira یا کسی اور نیٹ ورک پر ڈیپلائے کرنا |
| `iroha contract` | بائٹ کوڈ کو مقامی طور پر ڈی بگ کرنا اور کسی بھی نیٹ ورک پر کنٹریکٹس پڑھنا |

## مراحل {#steps}

### 1. کنٹریکٹ لکھیں {#_1-write-the-contract}

اپنی Git ریپوزٹری میں ایک ڈائریکٹری بنائیں، اور یہ فائل `contracts/hello.ko` کے نام سے محفوظ کریں۔ یہ Iroha ریپوزٹری کی [`hello` مثال](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) ہے:

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| کلیدی لفظ | مطلب |
| --- | --- |
| `seiyaku` | کنٹریکٹ |
| `state` | ایک قدر جسے لیجر کالز کے درمیان محفوظ رکھتا ہے |
| `hajimari` | ابتدائی حالت مقرر کرنے والا فنکشن؛ یہ ایک بار چلتا ہے |
| `kotoage fn` | عوامی فنکشن جسے ٹرانزیکشن کال کرتی ہے؛ یہ حالت بدل سکتا ہے |
| `view fn` | عوامی فنکشن جو صرف حالت پڑھتا ہے؛ اسے ٹرانزیکشن درکار نہیں |
| `authorize(anyone)` | فنکشن کو کون کال کر سکتا ہے؛ ہر عوامی فنکشن میں یہ بتانا لازم ہے |

Kotodama، Iroha ورچوئل مشین (IVM) کے بائٹ کوڈ میں کمپائل ہوتی ہے۔ یہ WASM یا EVM کی سورس زبان نہیں۔

### 2. اسے ٹیسٹ کریں {#_2-test-it}

ٹیسٹس ایک الگ ماڈیول میں ہوتے ہیں جو کنٹریکٹ کو نامزد کرتا ہے۔ یہ فائل `tests/hello.test.ko` کے نام سے محفوظ کریں:

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

کنٹریکٹ جانچیں، پھر ٹیسٹ چلائیں۔ ٹیسٹ کمپائل شدہ کنٹریکٹ کو نیٹ ورک کے بغیر، مقامی IVM میں چلاتا ہے:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. بائٹ کوڈ کمپائل کریں اور اس کا جائزہ لیں {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` آپ کے لیے کمپائل کر دیتا ہے۔ فائل خود اس وقت بلڈ کریں جب آپ عین آرٹیفیکٹ کا جائزہ لینا یا ڈی بگر میں کوئی ایک انٹری پوائنٹ چلانا چاہیں:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` فائل بائٹ کوڈ ہے۔ مینی فیسٹ میں انٹری پوائنٹس، ان کے آرگیومنٹس، اور انہیں کال کرنے کے مجاز درج ہوتے ہیں۔ بعد میں تصدیق کرنے کے لیے کہ دونوں فائلیں اب بھی سورس سے مطابقت رکھتی ہیں، کمانڈ `--verify` کے ساتھ دہرائیں؛ یہ کچھ نہیں لکھتی۔

### 4. اسے مقامی نیٹ ورک پر ڈیپلائے کریں {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` سورس کمپائل کرتا ہے، بائٹ کوڈ اپ لوڈ کرتا ہے، مینی فیسٹ رجسٹر کرتا ہے، اور کنٹریکٹ کا انسٹینس بناتا ہے۔ یہ ہر ٹرانزیکشن پر آپ کے کمپیوٹر پر دستخط کرتا ہے اور اس کے Applied ہونے تک انتظار کرتا ہے۔ کنٹریکٹ کو عرفی نام `Hello::universal` ملتا ہے: یہ `universal` ڈیٹا اسپیس میں اس کا نام ہے۔

اگر ڈیپلائمنٹ درمیان میں رک جائے تو `kagami contract saved` اس کا جرنل دکھاتا ہے۔ انہی دستخط شدہ ٹرانزیکشنز کے ساتھ جاری رکھنے کے لیے `kagami contract deploy --resume <JOURNAL>` چلائیں۔

### 5. اسے ابتدائی حالت دیں اور کال کریں {#_5-initialize-and-call-it}

ڈیپلائمنٹ `hajimari` نہیں چلاتی۔ جب تک آپ اسے نہ چلائیں، کنٹریکٹ ہر دوسری کال رد کر دیتا ہے:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

ہر کال ایک ٹرانزیکشن ہے جس کی فیس ادا ہوتی ہے۔ `--max-fee` وہ زیادہ سے زیادہ رقم مقرر کرتا ہے جو آپ ادا کرنے پر راضی ہیں؛ ڈیفالٹ نیٹ ورک کے فیس اثاثے کی 1000 اکائیاں ہے۔ `--readback` کال کے Applied ہونے کے بعد ایک ویو فنکشن چلاتا ہے اور اس کا نتیجہ دکھاتا ہے۔

آرگیومنٹس ایک JSON آبجیکٹ کی شکل میں دیں۔ `int` قدریں اعشاری اسٹرنگز کی شکل میں لکھیں، مثلاً `--args '{"step":"2"}'`۔

### 6. Taira پر ڈیپلائے کریں {#_6-deploy-to-taira}

`kagami` آپ کے اپنے نیٹ ورکس کا انتظام کرتا ہے۔ Taira کے لیے کنٹریکٹ کو Musubi پیکج میں رکھیں، جو اسے ایک والیٹ سے اور آپ کی ملکیت والے ڈومین میں کنٹریکٹ کے عرفی نام سے جوڑتا ہے:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

رقم والا کوئی بھی عام اکاؤنٹ ڈیپلائے کر سکتا ہے؛ آپریٹر کی اجازت درکار نہیں۔ ڈومین کا سالانہ کرایہ ہوتا ہے، اس لیے تخمینہ پڑھیں۔ کالز، ویو فنکشنز اور اپ گریڈز کے لیے [Musubi پیکجز](/ur/guide/tutorials/musubi.md) دیکھیں۔

## تصدیق کریں {#verify}

ٹرانزیکشن کے بغیر کاؤنٹر پڑھیں:

```bash
kagami contract view Hello::universal --entrypoint count
```

ایک سلام کے بعد نتیجہ `"1"` ہوتا ہے۔ پھر یہی کنٹریکٹ `iroha` CLI کے ذریعے پڑھیں، جو کسی بھی نیٹ ورک اور کسی بھی کلائنٹ کنفیگریشن کے ساتھ کام کرتا ہے:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

عرفی نام سے وہی ایڈریس حاصل ہونا چاہیے جو `build/deployment.json` میں ہے۔ نیٹ ورک کو `kagami localnet down` سے بند کریں؛ یہ لیجر کو برقرار رکھتا ہے۔

## مسائل کا حل {#troubleshooting}

- `koto` کمپائلر کی ہر خرابی کے ساتھ ایک کوڈ بتاتا ہے۔ `koto explain <CODE>` دکھاتا ہے کہ اس کا مطلب کیا ہے اور اسے کیسے ٹھیک کیا جائے۔
- ابتدائی حالت مقرر ہونے سے پہلے کال رد ہونے کا مطلب ہے کہ `hajimari` ابھی نہیں چلا۔ ڈیپلائمنٹ کا آؤٹ پٹ عین کمانڈ دکھاتا ہے۔
- اگر انٹری پوائنٹ کوئی اجازت ڈیکلیئر کرے، جیسے `authorize(Increment)`، تو اجازت نہ رکھنے والے کی کال رد ہو جاتی ہے۔ کنٹریکٹ کا مالک یہ اجازت `CanUseContractPermission` کے ذریعے دیتا ہے؛ [اسمارٹ کنٹریکٹس](/ur/blockchain/smart-contracts.md) دیکھیں۔
- جو کنٹریکٹ اثاثے منتقل کرے یا لیجر کے دوسرے آبجیکٹس بدلے، وہ اپنے الگ اکاؤنٹ کے طور پر کام کرتا ہے۔ مطلوبہ اجازتیں اور بیلنس اسی اکاؤنٹ کو دیں، کال کرنے والے کو نہیں۔
- `kagami` اور `iroha3d` ایک ہی بلڈ کے ہونے چاہییں۔ اگر دوبارہ بلڈ کرنے کے بعد `localnet up` محفوظ شدہ لیجر کو رد کر دے تو `kagami localnet reset local` چلائیں۔
- `deployment authority lacks CanManageAccountAlias`، یا عملدرآمد کنندہ کا `authority is not permitted to manage contract alias`، کا مطلب ہے کہ اکاؤنٹ اس عرفی نام کو منسلک نہیں کر سکتا۔ اپنی ملکیت والے ڈومین کا عرفی نام استعمال کریں، یا اس دائرہ کار کے مالک سے عین عرفی نام کی عطا کردہ اجازت یا اس کے ڈومین یا ڈیٹا اسپیس کی عطا کردہ اجازت حاصل کریں؛ لوکل نیٹ پر اسے جینیسس میں عطا کریں۔
- مینی فیسٹ یا ABI کی عدم مطابقت کا مطلب ہے کہ بائٹ کوڈ، مینی فیسٹ اور نوڈ رن ٹائم ایک ہی آرٹیفیکٹ کی وضاحت نہیں کرتے۔ مقررہ commit پر دوبارہ تعمیر کریں، پھر `--verify` کے ساتھ بلڈ دوبارہ چلائیں۔
- نیٹ ورک کسی نیم اسپیس کو محفوظ قرار دے سکتا ہے۔ وہاں کنٹریکٹس گورننس کی منظور شدہ تجویز سے ڈیپلائے ہوتے ہیں، اور براہِ راست ڈیپلائمنٹ رد کر دی جاتی ہے۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر کنٹریکٹ کی مثالیں](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [پن شدہ کمٹ پر Kotodama ٹول چین کی کمانڈ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [پن شدہ کمٹ پر Kagami رہنما](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [پن شدہ کمٹ پر کنٹریکٹ ڈیپلائمنٹ کی تصریح](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [پن شدہ کمٹ پر کنٹریکٹ کے انٹیگریشن ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [اسمارٹ کنٹریکٹس](/ur/blockchain/smart-contracts.md)
- [CLI کا حوالہ](/ur/get-started/operate-iroha-via-cli.md)
