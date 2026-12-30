---
translation_locale: ar
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# شبكة نموذجية: نادٍ للأعضاء {#example-network-a-members-club}

يبني هذا الدرس التعليمي تطبيقًا واحدًا صغيرًا ومكتملًا على شبكة محلية. وموضوعه نادٍ له أعضاء يدفعون اشتراكات، وخزينة يتحكم فيها شخصان، وقاعدة خاصة به تحدد من يستطيع أن يصبح عضوًا.

ستستخدم هذه الأجزاء من Iroha معًا:

| ما يحتاج إليه النادي | الجزء المستخدم من Iroha |
| --- | --- |
| شخص يُنشئ النادي | [حساب مدير](#_1-start-the-network) |
| لا يستطيع شخص واحد بمفرده إنفاق المال | [خزينة متعددة التوقيعات](#_3-create-the-treasury) |
| يدفع الأعضاء كل شهر من دون تذكير | [عقد له محفز زمني](#_4-collect-the-dues) |
| يتبادل الأعضاء فيما بينهم من دون حاجة إلى ثقة متبادلة | [مبادلة ذرية](#_5-exchange-two-assets) |
| للنادي قاعدة وصول خاصة به | [إذن خاص بعقد](#_6-add-your-own-access-rule) |

يعرض هذا الفيديو الخطوات من 1 إلى 5 في دقيقتين ونصف. وهو بلا صوت، ونصه بالإنجليزية:

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

تحتاج إلى الملفات التنفيذية `iroha` و`iroha3d` و`kagami` و`musubi` وإلى `jq`. راجع [تثبيت Iroha](/ar/get-started/install-iroha.md). نفّذ كل الأوامر في طرفية واحدة وفي مجلد جديد واحد.

## 1. بدء الشبكة {#_1-start-the-network}

ينشئ Kagami أربعة مدققين وحسابًا فيه رصيد مسبقًا. وهذا الحساب هو مدير النادي:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

إذا كان الحاسوب بطيئًا ويحتاج إلى وقت أطول، فاستخدم `kagami localnet up --timeout 600`.

::: tip أين توجد المفاتيح

لا يحتوي دفتر الأستاذ على أي مفتاح خاص أبدًا. فكل مفتاح يبقى في ملف مالكه أو جهازه، ولا ترى الشبكة إلا التوقيعات. لا تضع مفتاحًا أو كلمة مرور أو وثيقة شخصية في [البيانات الوصفية](/ar/blockchain/metadata.md): فكل عقدة تخزّنها، ولا يمكنك إزالتها من السجل التاريخي. راجع [تخزين المفاتيح التشفيرية](/ar/guide/security/storing-cryptographic-keys.md).

:::

## 2. إنشاء حسابات الأشخاص {#_2-create-the-people}

أنشئ ملف عميل لكل شخص. وتمنحهم عملية النقل رصيدًا لدفع الرسوم وتسجّل حساباتهم:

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

إن Alice وBob عضوان. أما Carol وDan فيتوليان أمر الخزينة.

## 3. إنشاء الخزينة {#_3-create-the-treasury}

الخزينة [حساب متعدد التوقيعات](/ar/cookbook/multisig.md). وليس لها مفتاح خاص. ولا يخرج منها المال إلا عندما يوافق أمينا الخزينة كلاهما:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

الدور طريقة أخرى لتقاسم العمل. ويستطيع كل حامل للدور أن يتصرف **بمفرده**. استخدم الدور للمهام اليومية، واستخدم حسابًا متعدد التوقيعات للإجراءات التي تحتاج إلى عدة أشخاص.

## 4. تحصيل الاشتراكات {#_4-collect-the-dues}

يحتفظ هذا العقد بقائمة الأعضاء. ويستدعي محفز زمني `collect` كل دقيقة، حتى تتمكن من مشاهدته وهو يعمل. أما النادي الحقيقي فيستخدم 30 يومًا:

<<< @/public/examples/contracts/dues.ko{kotodama}

لا يعمل المؤقّت إلا ضمن كتلة، والشبكة الخاملة لا تنشئ كتلًا. ومع `native_progress_attempts`، ينشئ المدققون كتلة عندما يحين موعد التحصيل. راجع [الجداول الزمنية على شبكة خاملة](/ar/blockchain/triggers.md#schedules-on-an-idle-network).

ليس للحساب نطاق في Iroha 3، ولذلك لا وجود لمفهوم «كل حسابات النطاق». ويحتفظ العقد بقائمته الخاصة بدلًا من ذلك. وهذا أكثر أمانًا أيضًا: فلا يصبح الشخص عضوًا إلا بتوقيعه هو.

احفظ العقد باسم `dues.ko`. ويبنيه [Musubi](/ar/guide/tutorials/musubi.md) وينشره ويرسل الاستدعاءات إليه. وينتمي اسم العقد إلى نطاق، ولذلك يستأجر المدير نطاقًا أولًا. وتوفّر الدالتان عليك الكتابة لاحقًا:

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

يحجز كل استدعاء أولًا رسوم حد الغاز كله، أي نحو 75 XOR هنا. ثم لا يدفع إلا مقابل الغاز الذي استهلكه، وهو أقل من 1 XOR.

انشر العقد وعيّن حالته الأولى:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

ينشئ `musubi new` أيضًا اختبارًا لمثاله الخاص. استبدل ذلك الاختبار قبل أن تشغّل `musubi test`.

يتصرف العقد بصفة حسابه الخاص. ويحتاج إلى حقّين، ويمنح كلًا منهما الشخص الذي يملك الشيء المعني:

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

هنا يتشارك جميع الأشخاص طرفية واحدة. أما في نادٍ حقيقي، فلكل عضو نسخته الخاصة من الحزمة، وليس لديه إلا ملف العميل الخاص به.

انتظر أكثر من دقيقة، ثم اقرأ النتيجة:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

يعرض `status` عضوين وعدد عمليات التحصيل، بما فيها العمليات التي جرت قبل انضمام أول عضو. ومع وجود عضوين، تزيد الخزينة بمقدار 10 XOR في كل مرة. والعضو الذي يريد التوقف يستدعي `leave` ويسحب الإذن.

::: warning إذن من دون حد

ليس للإذن `CanTransferAsset` مبلغ أقصى. ويثق الأعضاء بشيفرة العقد، ويستطيع مالك العقد استبدال تلك الشيفرة. اجعل ملكية عقد كهذا لحساب متعدد التوقيعات، وانشر الشيفرة المصدرية.

:::

## 5. مبادلة أصلين {#_5-exchange-two-assets}

يريد كل من Alice وBob إجراء مبادلة من دون شخص ثالث يحتفظ بالأصلين كليهما. وفي هذا العقد، ينفّذ `accept` عمليتي النقل في معاملة واحدة. وإذا فشلت إحداهما، لا تحدث أي منهما:

<<< @/public/examples/contracts/exchange.ko{kotodama}

أولًا، ينشئ المدير أصلًا ثانيًا، هو نقاط النادي، ويعطي Alice منه 10 نقاط:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

احفظ العقد باسم `exchange.ko` وانشره. وليست له دالة `hajimari`، ولذلك يمكنك استخدامه فورًا. تبيع Alice عدد 3 نقاط مقابل 6 XOR. ولا يسمح كل طرف للعقد إلا بنقل الأصل الذي يقدّمه هذا الطرف:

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

لدى Bob الآن 3 نقاط، ولدى Alice 7 نقاط:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

لترى الحماية، اجعل Alice تعرض نقاطًا أكثر مما لديها. سترفض الشبكة استدعاء Bob لـ `accept`. ويحتفظ Bob بمبلغ 6 XOR ولا يدفع إلا الرسوم. وللصفقات بين المؤسسات، استخدم [تعليمات التسوية](/ar/blockchain/payments.md#settle-trades). فهي لا تحتاج إلى عقد.

## 6. إضافة قاعدة وصول خاصة بك {#_6-add-your-own-access-rule}

يريد النادي قاعدة خاصة به: لا يدخل إلا الأعضاء. ولا تحتاج إلى تغيير الشبكة من أجل ذلك. ويكفي عقد له إذن خاص به:

<<< @/public/examples/contracts/club.ko{kotodama}

يشرح القسم [ترك إدارة الوصول لعقد](/ar/blockchain/executor.md#let-a-contract-manage-access) كيف يمنح العقد `Member`. أما القاعدة التي تسري على **كل** معاملة في الشبكة، فتحتاج إلى وحدة تنفيذ جديدة. ويعرض القسم [استبدال وحدة التنفيذ](/ar/blockchain/executor.md#replace-the-executor) الأمر والمخاطر والمراجعة.

## بيانات وصفية أم مفاتيح {#metadata-or-keys}

يخزّن النادي ثلاثة أنواع من البيانات في ثلاثة أماكن:

| البيانات | المكان | السبب |
| --- | --- | --- |
| المفاتيح الخاصة | جهاز كل شخص أو ملفه | من لديه المفتاح يتحكم في الحساب |
| قائمة الأعضاء، والعروض المفتوحة | حالة عقد | يجب أن تحمي قواعد العقد كل تغيير |
| اسم معروض، ورابط إلى قواعد النادي | [البيانات الوصفية](/ar/blockchain/metadata.md) لحساب أو نطاق | تصف كائنًا، ويستطيع كل من لديه حق القراءة أن يراها |

## إيقاف الشبكة {#stop-the-network}

```bash
kagami localnet down
```

يبقى دفتر الأستاذ على القرص. ويتابع `kagami localnet up` من حيث توقفت، ويُنهي `kagami localnet reset local` استخدام دفتر الأستاذ هذا.

## صفحات ذات صلة {#related-pages}

- [التوقيع المتعدد الموزون](/ar/cookbook/multisig.md)
- [بناء عقد ذكي ونشره](/ar/cookbook/smart-contracts.md)
- [المحفزات](/ar/blockchain/triggers.md)
- [الأذونات والأدوار](/ar/cookbook/permissions-and-roles.md)
