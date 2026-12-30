---
translation_locale: uz
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# Iroha maxsus ko‘rsatmalari {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/uz/reference/binaries.md)

[Iroha qanday ishlashi](/uz/blockchain/iroha-explained) haqida gapirganda Iroha maxsus ko‘rsatmalari (ISI) global holatni o‘zgartirishini aytgan edik. Aqlli shartnomalar ham uni xuddi shu ko‘rsatmalar orqali o‘zgartiradi. Bu qo‘llanmadagi muayyan dasturlash tillariga oid sahifalarni o‘qigan bo‘lsangiz, bir nechta ko‘rsatmani allaqachon ko‘rgansiz: `Register<Account>` va `Mint<Quantity, Asset>`.

Bu sahifada ko‘pchilik ilovalar ishlatadigan ko‘rsatmalar tushuntiriladi. [Ko‘rsatmalar ma’lumotnomasida](/uz/reference/instructions.md) har bir ko‘rsatma sanab o‘tilgan va tarmoq standart holatda ulardan qaysilarini qabul qilishi aytilgan.

| Ko‘rsatma | Tavsif |
| --------------------------------------------------------- | ------------------------------------------------ |
| [Ro‘yxatdan o‘tkazish/chiqarish](#un-register) | Blokcheyndagi yangi obyektga identifikator beradi. |
| [Mint/Burn](#mint-burn) | Sonli aktivlarni yoki trigger takrorlanishlarini zarb qiladi/yo‘q qiladi. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | Blokcheyn obyekti metama’lumotlarini yangilaydi. |
| [SetParameter](#setparameter) | Butun zanjir uchun amal qiladigan parametrni belgilaydi. |
| [Grant/Revoke](#grant-revoke) | Ruxsatlar va rollarni beradi yoki bekor qiladi. |
| [Transfer](#transfer) | Egalik huquqini yoki aktiv qiymatini o‘tkazadi. |
| [O‘rnatilgan eskrou va aktiv qulflari](#native-escrow-and-asset-locks) | Sonli aktivlarni protokol saqlovida qulflaydi. |
| [Moliyaviy ko‘rsatmalar](#financial-instructions) | Bitimlar bo‘yicha hisob-kitob qilish, obligatsiya va repolarni yuritish, limitlarni belgilash. |
| [Atomik maxfiy hisob-kitob](#atomic-private-settlement) | Maxfiy jamg‘armalar va atomik to‘plamlarni boshqaradi. |
| [ExecuteTrigger](#executetrigger) | Triggerlarni bajaradi. |
| [Log/Custom/Upgrade](#other-instructions) | Bajarish muhitida jurnalga yozadi, uni kengaytiradi yoki yangilaydi. |

Iroha maxsus ko‘rsatmalarining qisqacha bayonidan boshlaymiz: har bir ko‘rsatmani qaysi obyektlar uchun chaqirish mumkin va har bir obyekt uchun qaysi ko‘rsatmalar mavjud.

## Qisqacha ma’lumot {#summary}

Har bir ko‘rsatma uchun uni bajarish mumkin bo‘lgan obyektlar ro‘yxati bor. Masalan, o‘tkazish variantlari egalik qilinadigan reyestr obyektlari va sonli aktivlarni, zarb qilish esa sonli aktivlar va trigger takrorlanishlarini qamrab oladi.

Ba’zi ko‘rsatmalar oluvchini ko‘rsatishni talab qiladi. Masalan, aktivlarni o‘tkazayotganda ularni qaysi hisobga o‘tkazayotganingizni har doim ko‘rsatish kerak. Biror narsani ro‘yxatdan o‘tkazishda esa faqat ro‘yxatdan o‘tkazmoqchi bo‘lgan obyektning o‘zi kerak.

| Ko‘rsatma | Obyektlar | Oluvchi |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | oddiy domen, ma’lumotlar makoni taxallusi va hisob taxallusini sozlash | |
| [Ro‘yxatdan o‘tkazish/chiqarish](#un-register) | hisoblar, aktiv ta’riflari, NFT, rollar, triggerlar, tugunlar; domenni olib tashlash | |
| [Mint/Burn](#mint-burn) | sonli aktivlar, trigger takrorlanishlari | hisoblar yoki triggerlar |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | [metama’lumotlari](./metadata.md) bor obyektlar: domenlar, hisoblar, aktiv ta’riflari, NFT, RWA, triggerlar | |
| [SetParameter](#setparameter) | zanjir parametrlari | |
| [Grant/Revoke](#grant-revoke) | [rollar, ruxsat tokenlari](/uz/blockchain/permissions.md) | hisoblar yoki rollar |
| [Transfer](#transfer) | domenlar, aktiv ta’riflari, sonli aktivlar, NFT | hisoblar |
| [O‘rnatilgan eskrou va aktiv qulflari](#native-escrow-and-asset-locks) | sonli aktiv eskroulari, aktiv qulflari, shartli eskroular | xaridorlar, oluvchilar yoki nizo bo‘yicha taqsimot |
| [Moliyaviy ko‘rsatmalar](#financial-instructions) | hisob-kitob qismlari, obligatsiyalar, repo shartnomalari, aktiv o‘tkazmalarini nazorat qilish | hisoblar |
| [Atomik maxfiy hisob-kitob](#atomic-private-settlement) | marshrutga bog‘langan maxfiy jamg‘armalar, siyosatni almashtirishlar, yakunlangan to‘plamlar va bekor qilish belgilari | |
| [ExecuteTrigger](#executetrigger) | triggerlar | |
| [Log/Custom/Upgrade](#other-instructions) | jurnallar, muayyan ijrochiga xos foydali yuklar, ijrochi yangilanishlari | |

ISI-ga boshqa tomondan, ular ta’sir qiladigan reyestr obyekti nuqtayi nazaridan ham qarash mumkin:

| Obyekt | Ko‘rsatmalar |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Hisob | hisoblarni ro‘yxatdan o‘tkazish/chiqarish, aktivlarni qabul qilish, hisob metama’lumotlarini yangilash, ruxsat va rollarni berish/bekor qilish |
| Domen | domen sozlanganini ta’minlash, domenlarni ro‘yxatdan chiqarish, domenga egalikni o‘tkazish, domen metama’lumotlarini yangilash |
| Aktiv ta’rifi | ta’riflarni ro‘yxatdan o‘tkazish/chiqarish, egalikni o‘tkazish, metama’lumotlarni yangilash |
| Aktiv | sonli miqdorni zarb qilish/yo‘q qilish, sonli miqdorni o‘tkazish |
| Eskrou | o‘rnatilgan saqlash yozuvlarini ochish, qabul qilish, to‘lov yuborilganini belgilash, chiqarish, bekor qilish, nizo ochish, hal qilish, tasdiqlash, qisman yechib olish yoki muddatini tugatish |
| NFT | NFT-ni ro‘yxatdan o‘tkazish/chiqarish, egalikni o‘tkazish, metama’lumotlarni yangilash |
| RWA | lotlarni ro‘yxatdan o‘tkazish, miqdorni o‘tkazish, ushlab turish/bo‘shatish, muzlatish/muzlatishni bekor qilish, so‘ndirish, birlashtirish, metama’lumotlar va nazorat vositalarini yangilash |
| Trigger | ro‘yxatdan o‘tkazish/chiqarish, trigger takrorlanishlarini zarb qilish/yo‘q qilish, triggerni bajarish, trigger metama’lumotlarini yangilash |
| Global holat | tugunlar va rollarni ro‘yxatdan o‘tkazish/chiqarish, parametrlarni belgilash, ijrochini yangilash |

## CLI misollari {#cli-examples}

Bu sahifadagi misollar `iroha` buyrug‘idan va [mahalliy tarmoqning](/uz/get-started/launch-iroha.md) mijoz konfiguratsiyasidan foydalanadi:

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

Tranzaksiya yuboradigan har bir buyruqqa `--fee-payer` kerak. `authority` qiymati komissiyani imzolovchi hisobning o‘zi to‘lashini bildiradi. Quyidagi shartli qiymatlarni o‘z tarmog‘ingizdagi qiymatlar bilan almashtiring:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

Misollarni ommaviy Taira sinov tarmog‘ida ishga tushirish uchun Taira mijoz konfiguratsiyasidan foydalaning va avval sinov tarmog‘i XOR tokenlarini oling. [Taira tarmog‘ida sinov XOR olish](/uz/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) bo‘limiga qarang.

## EnsureAlias {#ensurealias}

`EnsureAlias` domenlarni va ularning Sora Name Service (SNS) ijaralarini yaratadi. U aniq ma’lumotlar makoni, ega, ijara muddati va smeta cheklovini deklarativ tarzda bog‘laydi, so‘ng barcha kerakli holatni atomik ravishda yaratadi yoki tuzatadi. Autentifikatsiya qilinadigan `POST /v1/aliases/setup/plan` so‘nggi nuqtasidan yoki CLI vositasidagi mos ish jarayonidan foydalaning:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

Niyat va rejada maxfiy ma’lumotlar yo‘q, lekin qo‘llash bosqichi konfiguratsiyada ko‘rsatilgan hisob bilan oddiy tranzaksiyani imzolaydi va yuboradi. Reja o‘z tarmog‘iga, vakolatli hisobiga, joriy holatdagi tayanch nuqtasiga va muddatiga bog‘langan; uni hech qachon boshqa tarmoqda qayta ishlatmang.

## Ro‘yxatdan o‘tkazish/chiqarish {#un-register}

Ro‘yxatdan o‘tkazish va chiqarish — blokcheyndagi yangi obyektga identifikator berish uchun ishlatiladigan ko‘rsatmalar.

Ro‘yxatdan o‘tkazish mumkin bo‘lgan har bir narsa ham `Registrable`, ham `Identifiable` bo‘ladi, lekin `Identifiable` bo‘lgan har bir narsa ham `Registrable` emas. Ko‘p obyektlar bevosita ro‘yxatdan o‘tkaziladi, biroq ba’zi hollarda ularning blokcheyndagi ko‘rinishida ancha ko‘p ma’lumot bo‘ladi. Xavfsizlik va unumdorlik uchun bunday ma’lumotlar tuzilmalariga tuzuvchilardan (masalan, `NewAccount`) foydalanamiz, tugunni ro‘yxatdan o‘tkazish uchun esa egalik isbotini o‘z ichiga olgan alohida ko‘rsatma bor. Odatda ro‘yxatdan o‘tkazish mumkin bo‘lgan har bir narsani ro‘yxatdan chiqarish ham mumkin, lekin bu qat’iy qoida emas.

Hisoblar, aktiv ta’riflari, NFT, tugunlar, rollar va triggerlarni ro‘yxatdan o‘tkazish mumkin. Domenni sozlash uchun `EnsureAlias` ishlatiladi; xom `Register::Domain` foydali yuki genezis va dastlabki ishga tushirish uchun ajratilgan. Tugunni ro‘yxatdan o‘tkazishda tugun kalitining egalik isbotini o‘z ichiga olgan `RegisterPeerWithPop` ishlatiladi. Obyekt nomlariga qo‘yilgan cheklovlarni bilish uchun [nomlash qoidalarimizga](/uz/reference/naming.md) qarang.

RWA lotlari alohida `RegisterRwa` ko‘rsatmasi orqali yaratiladi. `UnregisterRwa` ko‘rsatmasi mavjud emas; ifodalangan miqdorni muomaladan chiqarish uchun `RedeemRwa` dan foydalaning. Standart ijrochi RWA ko‘rsatmalarini rad etadi, shuning uchun tarmoq ularni qabul qiladigan ijrochini o‘rnatishi kerak. [Real dunyo aktivlari](/uz/blockchain/rwas.md) sahifasiga qarang.

::: info

Ro‘yxatdan o‘tgan har qanday hisob boshqa hisobni ro‘yxatdan o‘tkazishi mumkin. Iroha hisobni u birinchi marta aktiv olganda ham yaratishi mumkin. Shunday qilish-qilmasligini, bitta tranzaksiya nechta hisob yaratishi mumkinligini va qanday komissiya olinishini tarmoqning hisoblarni qabul qilish siyosati belgilaydi. [Hisoblar](/uz/blockchain/accounts.md) sahifasiga qarang.

:::

::: info

Dastlabki ishonchli tugunlar to‘plamiga kirmagan tugunni qo‘shish uchun uni ro‘yxatdan o‘tkazing.

:::

Blokcheyn obyektlarini ro‘yxatdan o‘tkazish uchun tegishli til qo‘llanmasidan foydalaning:

| Til | Qo‘llanma |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | Domenlarni sozlash hamda hisoblar va aktivlarni ro‘yxatdan o‘tkazish uchun [Iroha CLI](/uz/get-started/operate-iroha-via-cli.md) dasturidan foydalaning. |
| Rust | [Rust o‘quv qo‘llanmasidan](/uz/guide/tutorials/rust.md) foydalaning. |
| Kotlin/Java | [Kotlin/Java o‘quv qo‘llanmasidan](/uz/guide/tutorials/kotlin-java.md) foydalaning. |
| Python | [Python o‘quv qo‘llanmasidan](/uz/guide/tutorials/python.md) foydalaning. |
| JavaScript/TypeScript | [JavaScript/TypeScript o‘quv qo‘llanmasidan](/uz/guide/tutorials/javascript.md) foydalaning. |

Oddiy domen sozlamasini rejalashtiring va qo‘llang, domen kerak bo‘lmay qolganda esa uni ro‘yxatdan chiqaring:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

Hisoblarni ro‘yxatdan o‘tkazing va ro‘yxatdan chiqaring. `BOB` hisobini ro‘yxatdan chiqarish uchun imzolovchida shu hisobga tegishli `CanUnregisterAccount` ruxsati bo‘lishi kerak; bu ruxsatni `BOB` berishi mumkin. [Ro‘yxatdan o‘tkazish va ruxsatlar](/uz/blockchain/accounts.md#registration-and-permissions) bo‘limiga qarang:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

Aktiv ta’riflarini ro‘yxatdan o‘tkazing va ro‘yxatdan chiqaring. Domenda ta’rifni faqat shu domenning egasi ro‘yxatdan o‘tkazishi mumkin:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

NFT-ni ro‘yxatdan o‘tkazing va ro‘yxatdan chiqaring. NFT ro‘yxatdan o‘tkazilganda uning mazmunini ifodalovchi JSON standart kirishdan o‘qiladi:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

Rollarni ro‘yxatdan o‘tkazing va ro‘yxatdan chiqaring:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

Triggerlarni ro‘yxatdan o‘tkazing va ro‘yxatdan chiqaring. Triggerni ro‘yxatdan o‘tkazish uchun kompilyatsiya qilingan IVM baytkodi yoki serializatsiya qilingan ko‘rsatmalar ro‘yxati kerak. Bu misol CLI yordamida `Log` ko‘rsatmasini tuzadi va uni triggerni ro‘yxatdan o‘tkazish buyrug‘iga uzatadi. Trigger har soatda, jami 24 marta ishga tushadi:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

Tugunlarni ro‘yxatdan o‘tkazing va ro‘yxatdan chiqaring. Imzolovchiga `CanManagePeers` kerak, uni esa faqat genezis berishi mumkin; yaratilgan mahalliy tarmoqda bu ruxsat yo‘q. BLS kaliti va PoP sizda hali bo‘lmasa, ularni `kagami` bilan yarating:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## Zarb qilish/yo‘q qilish {#mint-burn}

Zarb qilish va yo‘q qilish sonli aktivlarga hamda takrorlanish soni cheklangan triggerlarga tegishli bo‘lishi mumkin. Aktivni necha marta zarb qilish mumkinligini aktiv ta’rifi belgilaydi: cheklovsiz, bir marta, belgilangan sonda yoki umuman mumkin emas.

Aktiv ta’rifi egasi istalgan hisobga zarb qilishi mumkin; [zarb qilish ruxsatiga](/uz/reference/permissions.md) ega hisob ham shunday qila oladi. Aktivni balans saqlanadigan hisob, ta’rif egasi yoki yo‘q qilish ruxsatiga ega hisob yo‘q qilishi mumkin. Aktiv miqdorlari manfiy bo‘lmaydi, shuning uchun sizda hech qachon `$-1.0` aktiv bo‘lishi yoki manfiy miqdorni yo‘q qilib, zarb natijasiga erishishingiz mumkin emas.

Blokcheyn aktivlarini zarb qilish uchun tegishli til qo‘llanmasidan foydalaning:

- [CLI](/uz/get-started/operate-iroha-via-cli.md)
- [Rust](/uz/guide/tutorials/rust.md)
- [Kotlin/Java](/uz/guide/tutorials/kotlin-java.md)
- [Python](/uz/guide/tutorials/python.md)
- [JavaScript/TypeScript](/uz/guide/tutorials/javascript.md)

Aktivlarni yo‘q qilish misollari:

- [CLI](/uz/get-started/operate-iroha-via-cli.md)
- [Rust](/uz/guide/tutorials/rust.md)

Sonli aktivlarni zarb qiling va yo‘q qiling:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

Trigger takrorlanishlarini zarb qiling va yo‘q qiling:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## O‘tkazish {#transfer}

O‘tkazmalar egalikni yoki qiymatni hisoblar orasida ko‘chiradi. Umumiy o‘tkazish variantlari domenlar, aktiv ta’riflari, sonli aktivlar va NFT-ni qamrab oladi. RWA miqdorini ko‘chirish uchun [Real dunyo aktivlari](/uz/blockchain/rwas.md) sahifasida tasvirlangan alohida `TransferRwa` va `ForceTransferRwa` ko‘rsatmalari ishlatiladi.

Hisob o‘z balanslarini o‘tkazishi mumkin. Boshqa hisobdagi balansni ko‘chirish uchun unga [o‘tkazish ruxsati](/uz/reference/permissions.md) kerak. Aktivlarni o‘tkazish misolini [CLI](/uz/get-started/operate-iroha-via-cli.md) yoki [Rust](/uz/guide/tutorials/rust.md) bo‘yicha ko‘ring.

Sonli aktivlarni o‘tkazing:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

Domen, aktiv ta’rifi va NFT ustidan egalik huquqini o‘tkazing:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## O‘rnatilgan eskrou va aktiv qulflari {#native-escrow-and-asset-locks}

O‘rnatilgan eskrou ko‘rsatmalari sonli aktivlarni reyestr boshqaradigan protokol saqloviga qulflaydi. Ulardan savdo maydonchasi uslubidagi hisob-kitob, umumiy aktiv qulflari va shartli to‘lovlar uchun foydalaniladi.

Savdo maydonchasi eskrousi `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute` va `ResolveEscrowDispute` ko‘rsatmalaridan foydalanadi. Umumiy aktiv qulflari `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock` va `ExpireAssetLock` ko‘rsatmalaridan foydalanadi. Shartli eskrou `OpenConditionalEscrow`, `AttestEscrowCondition` va `ExpireConditionalEscrow` ko‘rsatmalaridan foydalanadi.

CLI vositasida bu ISI uchun tiplangan buyruqlar yo‘q. Tiplangan SDK tuzuvchilaridan yoki serializatsiya qilingan ko‘rsatma foydali yuklaridan foydalaning. Hayot sikli tafsilotlari, ruxsatlar, so‘rovlar, hodisalar va Rust misollari uchun [Aktivlar uchun o‘rnatilgan eskrou](/uz/blockchain/escrow.md) sahifasiga qarang.

## Moliyaviy ko‘rsatmalar {#financial-instructions}

Iroha keng tarqalgan moliyaviy ish jarayonlari uchun o‘rnatilgan ko‘rsatmalarga ega:

- `DvpIsi`, `PvpIsi` va `SettleAtomic` bir nechta balansni bitta qadamda almashtiradi: yo barcha qismlar o‘tkaziladi, yo hech biri.
- `RepoIsi` va unga hamroh ko‘rsatmalar repo bitimlarini ochadi, tekshiradi va yopadi.
- `RegisterBond` va unga hamroh ko‘rsatmalar obligatsiya chiqaradi, uning kuponlarini va qaytarib olish summasini to‘laydi.
- `SetAssetTransferAvailability`, `SetAssetTransferControl` va `SetAssetHoldingLimit` yordamida aktiv emitenti hisobning o‘tkazmalarini to‘xtatib turishi, uning kunlik, haftalik yoki oylik chiquvchi summasini cheklashi yoki balansiga yuqori chegara qo‘yishi mumkin.

Ularning har birining hayot sikli va avtorizatsiyasi [Moliyaviy instrumentlar](/uz/blockchain/financial-instruments.md) sahifasida tushuntirilgan.

## Atomik maxfiy hisob-kitob {#atomic-private-settlement}

Boshqaruv tomonidan belgilangan atomik maxfiy hisob-kitob ko‘rsatmalari oilasi shaffof o‘rnatilgan AMX mexanizmidan alohida. `ActivatePrivateSettlementPoolV1` boshqaruvning maxfiy qismlari olib tashlangan proyeksiyasi va kanonik boshlang‘ich kommitmentlar asosida bitta marshrutga tegishli maxfiy jamg‘armani yaratadi. `RegisterAtomicPrivateSettlementPrepareV1` qo‘mitalar to‘plamni yakunlash uchun ovoz berishidan oldin tayyorlangan to‘plam ishlatadigan holatni qulflaydi. `FinalizeAtomicPrivateSettlementV1` qo‘mitalar sertifikatlagan bitta to‘liq to‘plamni atomik ravishda qo‘llaydi, `AbortAtomicPrivateSettlementV1` esa faqat homiy ruxsat bergan ochiq yakuniy belgini e’lon qiladi.

`RotatePrivateSettlementPoolPolicyV1` faqat maxfiylik bo‘yicha boshqaruvga ruxsat etilgan. U joriy boshqaruv dayjestini aniq ko‘rsatishni talab qiladi, marshrut, jamg‘arma, aktivni bog‘lash kommitmenti, holat chegarasi, takrorlanishdan himoya to‘plamlari va yakunlangan kvitansiyalarni saqlab qoladi, ochiq tahrirni bittaga oshiradi va auditor kalitining yangiroq epoxasidan foydalanadi. Almashtirish o‘zi blokka kiritilgan balandlikda faollashadi va bu balandlikda o‘sha marshrut/jamg‘armaga tegishli kvitansiya bo‘lishi mumkin emas. Ochiq tahrirlar shajarasi tufayli almashtirishdan oldin yakunlangan kvitansiyalar qayta ishga tushirishdan keyin ham yaroqli bo‘lib qoladi, bunday kvitansiyaning aynan takrorlanishi esa holatni o‘zgartirmasdan rad etiladi. Jamg‘armada tayyorlangan to‘plam ro‘yxatdan o‘tgan bo‘lsa, almashtirish rad etiladi. Operatorlar saqlangan kapsulalar uchun eski shifr ochish kalitlarini saqlab qolishi yoki ularni yo‘q qilishdan oldin kapsulalarni qayta o‘rashni boshqaruv orqali tasdiqlashi va sinab ko‘rishi shart.

Boshqaruv har bir ma’lumotlar makonida hisob-kitob jamg‘armasini faollashtirmaguncha bu yo‘l hech narsa qilmaydi va u ishlab chiqarish muhiti uchun tasdiqlanmagan. Konfiguratsiya, vakolat, audit, tiklash va reliz talablari uchun [Ma’lumotlar makonlari o‘rtasida atomik maxfiy hisob-kitobni amalga oshirish](/uz/get-started/atomic-private-settlement) sahifasiga qarang.

## Ruxsat berish/bekor qilish {#grant-revoke}

Berish va bekor qilish ko‘rsatmalari hisob uchun [ruxsatlar va rollar](permissions.md) bilan ishlashda ishlatiladi.

`Grant` hisobga yo bitta ruxsatni, yo ruxsatlar guruhini (“rol”) beradi. Berilgan ruxsat `Revoke` ko‘rsatmasi uni bekor qilmaguncha yoki ruxsatda ko‘rsatilgan obyekt ro‘yxatdan chiqarilmaguncha kuchda qoladi. Ruxsatlarni ehtiyotkorlik bilan bering.

Hisobga rol bering va uni bekor qiling:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

Ruxsat tokenlarini bering va bekor qiling. Ruxsat buyruqlari ruxsat obyektini standart kirishdan o‘qiydi:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

Rolga ruxsatlar bering va ularni bekor qiling:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

Bu ko‘rsatmalar obyekt [metama’lumotlarini](/uz/blockchain/metadata.md) yangilaydi. Metama’lumot yozuvini qo‘shish yoki almashtirish uchun `SetKeyValue`, o‘chirish uchun `RemoveKeyValue` dan foydalaning.

Metama’lumotlarning `set` buyruqlari JSON qiymatini standart kirishdan o‘qiydi:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

Xuddi shu usul hisoblar, aktiv ta’riflari, NFT, RWA va triggerlar uchun ham mavjud:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` faol ma’lumotlar modeli va ijrochi taqdim etadigan, butun zanjirga tegishli parametrlarni o‘zgartiradi.

Parametrni sozlash uchun standart kirishga bitta parametrning JSON obyektini uzating. Obyekt parametrlar guruhini va undagi bitta parametrni ko‘rsatadi. Bu misol blokni 512 ta tranzaksiya bilan cheklaydi:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

Bu ko‘rsatma [triggerlarni](./triggers.md) bajarish uchun ishlatiladi.

Faqat chaqiruv bo‘yicha ishlaydigan, ya’ni `ExecuteTrigger` filtriga ega triggerni shu usulda bajarish mumkin. Argument sifatida JSON obyektini uzatsa bo‘ladi:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## Boshqa ko‘rsatmalar {#other-instructions}

Iroha bajarish muhiti va ijrochi bilan integratsiya uchun quyiroq darajadagi ko‘rsatmalarni ham taqdim etadi:

- `Log`: bajarilish vaqtida jurnalga yozuv chiqarish
- `CustomInstruction`: ijrochiga xos JSON foydali yuklarini tashish. Standart ijrochi faqat o‘zining ko‘p imzoli hisoblarga oid foydali yuklarini qabul qiladi.
- `Upgrade`: IVM baytkodiga kompilyatsiya qilingan [ijrochini](/uz/blockchain/permissions.md#runtime-validators) o‘rnatish. Hisobga `CanUpgradeExecutor` kerak.

Ping yordamchisi bilan `Log` ko‘rsatmasini yuboring:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

O‘zingiz o‘rnatgan ijrochi uchun maxsus ko‘rsatmani serializatsiya qilingan `InstructionBox` ko‘rinishida yuboring. Foydali yuk tuzilishi ijrochiga bog‘liq, shuning uchun ko‘rsatmani mos SDK yoki ijrochi vositalari yordamida yarating:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

Ijrochini kompilyatsiya qilingan IVM baytkodi faylidan yangilang:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
