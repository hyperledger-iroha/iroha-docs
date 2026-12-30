---
translation_locale: ar
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# إرسال المعاملات والتحقق منها {#submit-and-verify-transactions}

## النتيجة {#outcome}

أجرِ فحصًا مسبقًا لمعاملة على Taira، واقبل تقديرًا دقيقًا للرسوم، ووقّع المعاملة وأرسلها، وانتظر نهائية Applied، وتحقق من المعاملة المعتمدة بقيمة تجزئتها.

<FlowScene name="feeQuote">

1. يرسل العميل المعاملة غير الموقّعة إلى Torii ويطلب تقدير الرسوم.
2. يعيد Torii الرسوم الدقيقة.
3. يضيف العميل التقدير إلى المعاملة ويوقّعها.
4. يرسل العميل المعاملة الموقّعة مرة واحدة.
5. يعتمدها المدققون في كتلة.
6. يستعلم العميل عن الحالة إلى أن يقرأ `Applied`.

</FlowScene>

## المتطلبات المسبقة {#prerequisites}

- ملف `taira.client.toml` لحساب مموَّل وقيمة `TAIRA_ACCOUNT_ID`، وكلاهما ناتج عن [الاتصال بشبكة Taira](./connect-to-taira.md).
- الإصدار الحالي من CLI `iroha`، و`jq`.
- موقّع Taira مؤقت. ولا تُعد استخدام مفتاحه أو أوامر الكتابة هذه على Minamoto.

## الخطوات {#steps}

### 1. الفحص المسبق لنقطة النهاية وحساب التفويض ورصيد الرسوم {#_1-preflight-the-endpoint-authority-and-fee-balance}

اقرأ لقطة قائمة الانتظار أولًا، ثم أثبت أن رصيد الرسوم لحساب التفويض مرئي.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

توقف إذا كان الحساب أو رصيد الرسوم غير موجود. فالتعليمة الصالحة لا تجتاز قبول الرسوم عندما لا يستطيع حساب التفويض الدفع.

### 2. طلب التقدير والتوقيع والإرسال مرة واحدة {#_2-quote-sign-and-submit-once}

ترسل CLI الحمولة غير الموقّعة نفسها للحصول على تقدير للرسوم، وتربط قصد الدفع المقبول بالمعاملة، ثم توقّع وترسل. ويعيد نمط JSON قيمة تجزئة المعاملة والمعاملة الموقّعة والتقدير المقبول معًا.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

لا تستخدم `--no-wait` في هذه الوصفة. فالأمر ينتظر التأكيد قبل أن يكتب إيصالًا ناجحًا.

### 3. انتظار الحالة النهائية لخط المعالجة {#_3-wait-for-terminal-pipeline-state}

استخدم أداة الحالة المساعدة محددة الأنواع بدلًا من استنتاج النجاح من قبول HTTP أو من القبول في قائمة الانتظار. ومع `--wait` يسأل الأمر الشبكة بأكملها ولا ينجح إلا عندما تكون المعاملة Applied.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` و`Expired` إخفاقان نهائيان، وليسا حالتي نجاح تمكن إعادة محاولتهما. سجّل سببهما قبل تغيير المعاملة أو إعادة بنائها.

### 4. قراءة المعاملة المخزّنة {#_4-read-the-stored-transaction}

تبيّن حالة خط المعالجة هل انتهت المعالجة. ويتحقق استعلام المعاملة من أن المعاملة المقبولة مخزّنة بقيمة التجزئة نفسها.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

المستكشف عرض ثانٍ للقراءة فقط للمعاملة نفسها. وهو يكتب قيمة التجزئة بأحرف كبيرة مع مجموع تحقق، بالصيغة `hash:<HEX>#<CHECKSUM>`.

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

لإرسال تعليماتك الخاصة، مرّر مصفوفة JSON منها إلى `tx stdin`. ويطبع أي أمر كتابة في CLI تعليماته بدلًا من إرسالها عندما تضيف `--emit-instructions`، ويضع `--stdin-instructions` التعليمات الممرَّرة قبل تعليمات الأمر نفسه. ويرسل هذا المثال تعليمتين في معاملة ذرية واحدة:

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

للتعليمة التي تغيّر الحالة، اختم باستعلام عن الكائن الذي تغيّر. وتتضمن وصفات [البيانات الوصفية](./metadata.md) و[الأصول القابلة للاستبدال](./fungible-assets.md) و[رموز NFT](./nfts.md) تلك القراءات للحالة اللاحقة.

## التحقق {#verify}

تحقق من أن جميع السجلات الثلاثة تتوافق على نفس التجزئة التشفيرية وأن المستكشف يبلغ عن `Committed` بدلاً من `Rejected`:

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

احتفظ بإيصال الإرسال والحالة النهائية دليلًا على الاختبار. فهما يحتويان على مواد علنية للمعاملة، لا على مفتاح التوقيع.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- يثبت HTTP `202` أو حالة الانتظار في القائمة القبول فقط. تابع الاستعلام الدوري عن الحالة محددة النوع إلى أن تصبح Applied أو Rejected أو Expired أو تنقضي المهلة المحددة.
- إذا انتهت مهلة الإرسال بعد إعادة قيمة تجزئة، فاستعلم عن تلك القيمة قبل بناء معاملة أخرى. فإعادة الإرسال من دون تحقق تنشئ حمولة جديدة بتقدير وتوقيع جديدين.
- لعملية دفع يجب ألا تُرسل مرتين، وقّعها باستخدام `tx prepare --journal <DIR> < instructions.json`، ثم أرسلها باستخدام `tx submit --journal <DIR>`. وبعد أي انقطاع، يتابع `tx resume` المعاملة الموقّعة نفسها ولا يرسل معاملة جديدة أبدًا.
- قد يُرفض تقدير الرسوم قبل التوقيع. تحقق من `--fee-payer authority` ومن رصيد XOR لحساب التفويض ومن معرّف الشبكة.
- تدل `Rejected` عادةً على مشكلة في التحقق من التعليمات أو الأذونات أو الرسوم أو على حالة قديمة. وهي دليل معتمد على تنفيذ فاشل، وينبغي ألا يعاد تصنيفها على أنها إعادة محاولة في النقل.
- قد تعني الاستجابة `404` من المستكشف بعد Applied مباشرة أن العقدة التي وصلت إليها متأخرة بكتلة واحدة. أعد محاولة القراءة؛ ولا تعد إرسال المعاملة.
- إذا نجحت تعليمة ذات امتيازات على شبكة محلية مولّدة لكن Taira رفضتها، فاحصل على إذن Taira المحدد بالضبط أو على تخصيص مساحة أسماء خاضعة للحوكمة. فالنتيجة المحلية لا تمنح صلاحية على الشبكة العامة.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [تنفيذ إرسال المعاملات وتقدير الرسوم عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [تنفيذ تأكيد المعاملات واختباراته عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [المعاملات](/ar/blockchain/transactions.md)
- [دليل CLI](/ar/get-started/operate-iroha-via-cli.md)
- [نقاط نهاية Torii](/ar/reference/torii-endpoints.md)
