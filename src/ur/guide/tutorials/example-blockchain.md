---
translation_locale: ur
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# مثالی نیٹ ورک: ارکان کا کلب {#example-network-a-members-club}

یہ ٹیوٹوریل مقامی نیٹ ورک پر ایک چھوٹی مگر مکمل ایپلیکیشن بناتا ہے۔ ایک کلب کے ارکان رکنیت کا چندہ دیتے ہیں، اس کے خزانے کو دو افراد کنٹرول کرتے ہیں، اور کون رکن بن سکتا ہے، اس کے لیے کلب کا اپنا قاعدہ ہے۔

آپ Iroha کے یہ حصے ایک ساتھ استعمال کریں گے:

| کلب کی ضرورت | Iroha کا حصہ |
| --- | --- |
| کوئی کلب قائم کرے | [ایڈمنسٹریٹر اکاؤنٹ](#_1-start-the-network) |
| کوئی ایک شخص اکیلا رقم خرچ نہ کر سکے | [ملٹی سگ خزانہ](#_3-create-the-treasury) |
| ارکان یاد دہانی کے بغیر ہر مہینے ادائیگی کریں | [ٹائم ٹرگر والا کنٹریکٹ](#_4-collect-the-dues) |
| ارکان ایک دوسرے پر بھروسا کیے بغیر آپس میں لین دین کریں | [اٹامک تبادلہ](#_5-exchange-two-assets) |
| کلب کا رسائی کا اپنا قاعدہ ہو | [کنٹریکٹ کی اجازت](#_6-add-your-own-access-rule) |

یہ ویڈیو ڈھائی منٹ میں مرحلہ 1 سے 5 تک دکھاتی ہے۔ اس میں آواز نہیں ہے، اور اس کا متن انگریزی میں ہے:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

آپ کو `iroha`، `iroha3d`، `kagami` اور `musubi` بائنریز اور `jq` درکار ہیں۔ [Iroha انسٹال کریں](/ur/get-started/install-iroha.md) دیکھیں۔ تمام کمانڈز ایک ہی ٹرمینل میں اور ایک ہی نئی ڈائریکٹری میں چلائیں۔

## 1. نیٹ ورک شروع کریں {#_1-start-the-network}

Kagami چار ویلیڈیٹرز اور ایک ایسا اکاؤنٹ بناتا ہے جس میں پہلے سے رقم موجود ہوتی ہے۔ یہی اکاؤنٹ کلب کا ایڈمنسٹریٹر ہے:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

اگر سست کمپیوٹر کو زیادہ وقت درکار ہو تو `kagami localnet up --timeout 600` استعمال کریں۔

::: tip کلیدیں کہاں ہوتی ہیں

لیجر میں کبھی کوئی نجی کلید نہیں ہوتی۔ ہر کلید اپنے مالک کی فائل یا ڈیوائس میں رہتی ہے، اور نیٹ ورک صرف دستخط دیکھتا ہے۔ کوئی کلید، پاس ورڈ یا ذاتی دستاویز [میٹا ڈیٹا](/ur/blockchain/metadata.md) میں نہ ڈالیں: ہر نوڈ اسے محفوظ کرتا ہے، اور آپ اسے تاریخ سے نہیں ہٹا سکتے۔ [کرپٹوگرافک کلیدیں محفوظ رکھیں](/ur/guide/security/storing-cryptographic-keys.md) دیکھیں۔

:::

## 2. افراد کے اکاؤنٹس بنائیں {#_2-create-the-people}

ہر شخص کے لیے ایک کلائنٹ فائل بنائیں۔ منتقلی انہیں فیس کے لیے رقم دیتی ہے اور ان کے اکاؤنٹس رجسٹر کرتی ہے:

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice اور Bob ارکان ہیں۔ Carol اور Dan خزانے کی دیکھ بھال کرتے ہیں۔

## 3. خزانہ بنائیں {#_3-create-the-treasury}

خزانہ ایک [ملٹی سگ اکاؤنٹ](/ur/cookbook/multisig.md) ہے۔ اس کی کوئی نجی کلید نہیں۔ اس سے رقم صرف اس وقت نکلتی ہے جب خزانے کے دونوں نگران متفق ہوں:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

کام بانٹنے کا ایک اور طریقہ کردار ہے۔ کردار رکھنے والا ہر اکاؤنٹ **اکیلا** کارروائی کر سکتا ہے۔ روزمرہ کے کاموں کے لیے کردار استعمال کریں، اور جن کارروائیوں کے لیے کئی افراد ضروری ہوں ان کے لیے ملٹی سگ اکاؤنٹ۔

## 4. رکنیت کا چندہ وصول کریں {#_4-collect-the-dues}

یہ کنٹریکٹ ارکان کی فہرست رکھتا ہے۔ ایک ٹائم ٹرگر ہر منٹ `collect` کو کال کرتا ہے، تاکہ آپ اسے کام کرتے دیکھ سکیں۔ حقیقی کلب 30 دن استعمال کرے گا:

<<< @/public/examples/contracts/dues.ko{kotodama}

ٹائمر صرف کسی بلاک کے اندر چلتا ہے، اور غیر مصروف نیٹ ورک کوئی بلاک نہیں بناتا۔ `native_progress_attempts` کے ساتھ، جب وصولی کا وقت آتا ہے تو ویلیڈیٹرز ایک بلاک بناتے ہیں۔ [غیر مصروف نیٹ ورک پر شیڈول](/ur/blockchain/triggers.md#schedules-on-an-idle-network) دیکھیں۔

Iroha 3 میں اکاؤنٹ کا کوئی ڈومین نہیں ہوتا، اس لیے “کسی ڈومین کے تمام اکاؤنٹس” جیسی کوئی چیز نہیں ہے۔ اس کے بجائے کنٹریکٹ اپنی فہرست خود رکھتا ہے۔ یہ زیادہ محفوظ بھی ہے: کوئی شخص صرف اپنے دستخط سے رکن بنتا ہے۔

کنٹریکٹ کو `dues.ko` کے نام سے محفوظ کریں۔ [Musubi](/ur/guide/tutorials/musubi.md) اسے بلڈ کرتا ہے، ڈیپلائے کرتا ہے اور اسے کالز بھیجتا ہے۔ کنٹریکٹ کا نام کسی ڈومین کا ہوتا ہے، اس لیے ایڈمنسٹریٹر پہلے ایک ڈومین لیز پر لیتا ہے۔ یہ دو فنکشنز بعد میں بار بار ٹائپ کرنے سے بچاتے ہیں:

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

ہر کال پہلے اپنی پوری گیس کی حد کی فیس مختص کرتی ہے، جو یہاں تقریباً 75 XOR ہے۔ پھر وہ صرف استعمال شدہ گیس کی ادائیگی کرتی ہے، جو 1 XOR سے کم ہے۔

کنٹریکٹ ڈیپلائے کریں اور اس کی ابتدائی حالت سیٹ کریں:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` اپنی مثال کے لیے ایک ٹیسٹ بھی بناتا ہے۔ `musubi test` چلانے سے پہلے اس ٹیسٹ کو بدل دیں۔

کنٹریکٹ اپنے ہی اکاؤنٹ کے طور پر کام کرتا ہے۔ اسے دو حقوق درکار ہیں، اور ہر حق وہ شخص دیتا ہے جو متعلقہ چیز کا مالک ہے:

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

یہاں سب افراد ایک ہی ٹرمینل استعمال کرتے ہیں۔ حقیقی کلب میں ہر رکن کے پاس پیکج کی اپنی کاپی اور صرف اپنی کلائنٹ فائل ہوتی ہے۔

ایک منٹ سے زیادہ انتظار کریں، پھر نتیجہ پڑھیں:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` دو ارکان اور وصولیوں کی تعداد دکھاتا ہے، جس میں پہلے رکن کے شامل ہونے سے پہلے کی وصولیاں بھی گنی جاتی ہیں۔ دو ارکان ہوں تو خزانہ ہر بار 10 XOR بڑھتا ہے۔ جو رکن رکنا چاہے، وہ `leave` کو کال کرتا ہے اور اجازت واپس لے لیتا ہے۔

::: warning ایسی اجازت جس کی کوئی حد نہیں

`CanTransferAsset` میں زیادہ سے زیادہ مقدار کی کوئی حد نہیں۔ ارکان کنٹریکٹ کے کوڈ پر بھروسا کرتے ہیں، اور اس کا مالک وہ کوڈ بدل سکتا ہے۔ ایسے کنٹریکٹ کی ملکیت کسی ملٹی سگ اکاؤنٹ کو دیں، اور سورس کوڈ شائع کریں۔

:::

## 5. دو اثاثوں کا تبادلہ کریں {#_5-exchange-two-assets}

Alice اور Bob کسی ایسے تیسرے شخص کے بغیر تبادلہ کرنا چاہتے ہیں جو دونوں اثاثے اپنے پاس رکھے۔ اس کنٹریکٹ میں `accept` دونوں منتقلیاں ایک ہی ٹرانزیکشن میں کرتا ہے۔ اگر ان میں سے ایک ناکام ہو تو دونوں میں سے کوئی نہیں ہوتی:

<<< @/public/examples/contracts/exchange.ko{kotodama}

پہلے ایڈمنسٹریٹر دوسرا اثاثہ، یعنی کلب کے پوائنٹس، بناتا ہے اور ان میں سے 10 Alice کو دیتا ہے:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

کنٹریکٹ کو `exchange.ko` کے نام سے محفوظ کریں اور ڈیپلائے کریں۔ اس میں `hajimari` فنکشن نہیں ہے، اس لیے آپ اسے فوراً استعمال کر سکتے ہیں۔ Alice 6 XOR کے بدلے 3 پوائنٹس بیچتی ہے۔ ہر فریق کنٹریکٹ کو صرف وہ اثاثہ منتقل کرنے کی اجازت دیتا ہے جو وہ خود دے رہا ہے:

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

اب Bob کے پاس 3 پوائنٹس ہیں اور Alice کے پاس 7:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

حفاظت دیکھنے کے لیے Alice سے اس کے پاس موجود پوائنٹس سے زیادہ کی پیشکش کروائیں۔ نیٹ ورک Bob کی `accept` کال رد کر دیتا ہے۔ اس کے 6 XOR اسی کے پاس رہتے ہیں، اور وہ صرف فیس ادا کرتا ہے۔ اداروں کے درمیان سودوں کے لیے [تصفیے کی انسٹرکشنز](/ur/blockchain/payments.md#settle-trades) استعمال کریں۔ انہیں کسی کنٹریکٹ کی ضرورت نہیں۔

## 6. رسائی کا اپنا قاعدہ شامل کریں {#_6-add-your-own-access-rule}

کلب اپنا قاعدہ چاہتا ہے: اندر صرف ارکان جا سکیں۔ اس کے لیے آپ کو نیٹ ورک بدلنے کی ضرورت نہیں۔ اپنی اجازت رکھنے والا ایک کنٹریکٹ کافی ہے:

<<< @/public/examples/contracts/club.ko{kotodama}

[رسائی کا انتظام کنٹریکٹ کے سپرد کریں](/ur/blockchain/executor.md#let-a-contract-manage-access) میں بتایا گیا ہے کہ کنٹریکٹ `Member` کیسے دیتا ہے۔ اس کے برعکس، نیٹ ورک کی **ہر** ٹرانزیکشن پر لاگو ہونے والے قاعدے کے لیے نیا ایگزیکیوٹر درکار ہے۔ [ایگزیکیوٹر تبدیل کریں](/ur/blockchain/executor.md#replace-the-executor) میں کمانڈ، خطرات اور جائزے کا طریقہ دیا گیا ہے۔

## میٹا ڈیٹا یا کلیدیں {#metadata-or-keys}

کلب تین قسم کا ڈیٹا تین جگہوں پر محفوظ کرتا ہے:

| ڈیٹا | جگہ | وجہ |
| --- | --- | --- |
| نجی کلیدیں | ہر شخص کی ڈیوائس یا فائل | جس کے پاس کلید ہو، وہی اکاؤنٹ کو کنٹرول کرتا ہے |
| ارکان کی فہرست، کھلی پیشکشیں | کنٹریکٹ کی حالت | کنٹریکٹ کے قواعد کو ہر تبدیلی کی حفاظت کرنی ہوتی ہے |
| دکھانے کا نام، کلب کے قواعد کا لنک | کسی اکاؤنٹ یا ڈومین کا [میٹا ڈیٹا](/ur/blockchain/metadata.md) | یہ کسی آبجیکٹ کی وضاحت کرتا ہے، اور پڑھنے کی رسائی رکھنے والا ہر شخص اسے دیکھ سکتا ہے |

## نیٹ ورک بند کریں {#stop-the-network}

```bash
kagami localnet down
```

لیجر ڈسک پر موجود رہتا ہے۔ `kagami localnet up` وہیں سے جاری رہتا ہے جہاں آپ رکے تھے، اور `kagami localnet reset local` اس لیجر کو ریٹائر کر دیتا ہے۔

## متعلقہ صفحات {#related-pages}

- [وزنی ملٹی سگ](/ur/cookbook/multisig.md)
- [اسمارٹ کنٹریکٹ بنائیں اور ڈیپلائے کریں](/ur/cookbook/smart-contracts.md)
- [ٹرگرز](/ur/blockchain/triggers.md)
- [اجازتیں اور کردار](/ur/cookbook/permissions-and-roles.md)
