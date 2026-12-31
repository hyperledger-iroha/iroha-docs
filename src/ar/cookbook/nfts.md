---
translation_locale: ar
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## النتيجة {#outcome}

افحص حالة رموز NFT على Taira، ثم سجّل رمز NFT فريدًا وحدّثه وانقله واستعلم عنه على شبكة محلية مولّدة. ويستخدم سير العمل معرّف NFT كاملًا بالصيغة `name$domain.dataspace` ومعرّفات I105 معيارية للمالكين.

## المتطلبات المسبقة {#prerequisites}

- `curl` و`jq`، والإصدارات الحالية من الملفات التنفيذية `iroha` و`kagami` و`musubi`.
- وصول إلى Taira للقراءة فقط.
- لعمليات الكتابة، شبكة محلية مولّدة من [تشغيل Iroha](/ar/get-started/launch-iroha.md)، مع `./localnet/client.toml` وTorii على `http://127.0.0.1:8080`.

## الخطوات {#steps}

### 1. فحص مجموعة Taira العامة {#_1-inspect-the-public-taira-collection}

الصفحة الفارغة قراءة ناجحة: فهي تعني أنه لا توجد رموز NFT ظاهرة في الصفحة المطلوبة.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

رموز NFT سجلات فريدة، وليست أرصدة عددية. ولكل منها معرّف ومالك واحد وخريطة موجزة من قيم JSON. وتسمّي المجموعة هذه الخريطة `metadata`؛ أما سجل NFT وواجهة `iroha` CLI فيسمّيانها `content`.

### 2. إعداد معرّفات المالكين المحليين {#_2-prepare-local-owner-ids}

ينتمي رمز NFT إلى نطاق، ويجوز لمالك النطاق تسجيل رموز NFT فيه. احصل على نطاق لحساب العميل المحلي:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

اشتق معرّف حساب العميل من دون كشف مفتاحه الخاص، ثم أنشئ حسابًا ثانيًا يتلقى رمز NFT:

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

إذا سبق أن شغّلت وصفة أخرى على هذه الشبكة، فتخطَّ أوامر `musubi` و`kagami` و`account register` واضبط المتغيرات فقط.

الفاصل `$` جزء من الصيغة النصية لرمز NFT. أبقِ اللاحقة الكاملة `docs.universal` المكوّنة من النطاق ومساحة البيانات.

### 3. تسجيل رمز NFT بمحتوى أولي {#_3-register-the-nft-with-initial-content}

تقرأ CLI كائن JSON الأولي من الإدخال القياسي. ويصبح حساب التفويض الحالي هو المالك.

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. تحديث خريطة المحتوى {#_4-update-the-content-map}

قيم البيانات الوصفية بصيغة JSON. ويُدرج ضبط مفتاح ذلك الإدخال وحده أو يستبدله؛ ولا يستبدل سجل NFT كاملًا.

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. نقل الملكية {#_5-transfer-ownership}

قدّم معرّفي الحسابين كليهما بصيغة I105 المعيارية. ويجب تحويل الاسم المستعار إلى حسابه قبل استخدامه قيمةً لـ `--from` أو `--to`.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning حدود الأذونات

تعمل الأوامر نفسها على Taira مع `taira.client.toml` ونطاق يستأجره حسابك هناك. ويحتاج الحساب الذي لا يملك النطاق أو رمز NFT إلى إذن محدد بالضبط: `CanRegisterNft` أو `CanTransferNft` أو `CanUnregisterNft` أو `CanModifyNftMetadata`.

:::

### 6. استخدام رموز NFT في عقد {#_6-use-nfts-in-a-contract}

لمسارات العمل التي يملكها عقد، توفر Kotodama استدعاءات مضيف محددة الأنواع لرموز NFT. ويسجّل هذا المثال رمز NFT وينقله ويحدّث محتواه ويزيله:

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

معرّفا الحسابين الثابتان قيمتا اختبار. وهما ليسا `CURRENT_OWNER` و`NEW_OWNER` من خطوات CLI. في عقد تطبيق، خذ الحسابات بوصفها وسائط، ثم صرّف العقد واختبره وانشره واستدعه من خلال [العقود الذكية](./smart-contracts.md). ويتصرف العقد بوصفه حسابًا خاصًا به في دفتر الأستاذ، لذا يحتاج ذلك الحساب إلى صلاحية على النطاق ورمز NFT.

## التحقق {#verify}

اقرأ رمز NFT مباشرةً، وتأكد من أن مالكه تغيّر وأن محتواه بقي مرفقًا به:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

للعثور على كل رمز NFT يملكه حساب، طبّق عامل تصفية على المجموعة:

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- اكتب دائمًا الصيغة الكاملة `name$domain.dataspace` لمعرّف NFT. وفي الصدفة، ضعه بين علامتي تنصيص مفردتين كي لا يُوسَّع الرمز `$`.
- يُرفض تكرار تسجيل معرّف NFT نفسه. استخدم شبكة محلية جديدة أو اختر معرّفًا جديدًا ثابتًا لسجل مختلف.
- يجب أن يكون إدخال البيانات الوصفية JSON صالحًا على الإدخال القياسي. والسلسلة النصية في الصدفة من دون علامات اقتباس JSON ليست قيمة بيانات وصفية.
- يتطلب التحويل الذي يوقعه حساب غير المالك الحالي ملكية نطاق NFT أو منح `CanTransferNft` محددًا بدقة؛ تغيير `--from` لا يغير الموقّع التشفيري.
- لا يغيّر النقل سوى `owned_by`. تبقى تحديثات البيانات الوصفية وإلغاء التسجيل بيد مالك النطاق أو حساب يحمل `CanModifyNftMetadata` أو `CanUnregisterNft` لذلك الـ NFT؛ ويمكن للمالك الجديد نقله إلى طرف آخر.
- قد تعيد Taira مجموعة NFT فارغة. ولا تعدّ `items: []` دليلًا على عدم توفر تعليمات NFT.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [اختبارات تكامل NFT عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [اختبارات استدعاءات المضيف الخاصة بـ NFT في Kotodama عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [بيانات اختبار Kotodama نفسها لدورة حياة NFT عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [اختبارات أمثلة توثيق Kotodama عند نسخة رمز المصدر المثبتة](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/ar/blockchain/nfts.md)
- [البيانات الوصفية](/ar/blockchain/metadata.md)
- [التعليمات](/ar/blockchain/instructions.md)
- [رموز الأذونات](/ar/reference/permissions.md)
