---
translation_locale: az
translation_source: /blockchain/payments.md
translation_source_hash: e601f22e36323789e03b7f7e92b442799c33102818b7c9c4af9a5075034277fe
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Ödənişlər {#payments}

Iroha pulu bir atomik addımda köçürə, köçürmənin baş verdiyini hər iki tərəfə sübut edə və sonradan onu ilkin ödəniş əsasında geri qaytara bilir. Bu səhifə daxili ödəniş təlimatını, qəbzləri, geri qaytarmaları, komissiyaları, ödəniş QR kodlarını, ISO 20022 körpüsünü və oflayn pulqabıları əhatə edir.

Məqsədinizə uyğun aləti seçin:

| Məqsədiniz | İstifadə edin |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| İzlənməli hesab-faktura olmadan aktivi bir dəfə köçürmək | [`Transfer`](/az/blockchain/instructions.md) təlimatı |
| Hesab-fakturanı yalnız bir dəfə ödəmək və qəbzini saxlamaq | Bir hərəkətli `SettleAtomic` |
| “Ya hamısı, ya heç biri” prinsipi ilə çox adama ödəmək və ya aktivləri mübadilə etmək | Bir neçə hərəkətli `SettleAtomic` |
| Şərt yerinə yetirilənə qədər pulu saxlamaq | Eskrou hissəsi olan `SettleAtomic` və ya [daxili eskrou](/az/blockchain/escrow.md) |
| Tərəfləri və məbləğləri gizlətmək | [Atomik məxfi hesablaşma](/az/get-started/atomic-private-settlement.md) |
| ISO 20022 ilə işləyən bank sistemini qoşmaq | [ISO 20022 körpüsü](#accept-iso-20022-messages) |
| Şəbəkəsiz, telefondan telefona ödəmək | [Oflayn pulqabılar](#pay-offline), real istismar üçün yararlılığı təsdiqlənməyib |

`SettleAtomic` ödənişləri açıqdır. Məlumat məkanını oxuya bilən hər kəs ödəyəni, alıcını, aktivi, məbləği və işgüzar istinadı görür.

## SettleAtomic ilə ödəniş {#pay-with-settleatomic}

`SettleAtomic` tam ödəniş tapşırığını daşıyan bir təlimatdır:

| Sahə | Mənası |
| ------------------- | -------------------------------------------------------------------------- |
| `network_id` | Ödənişi icra etməli olan şəbəkə |
| `settlement_id` | İşgüzar identifikator: `owner` hesabı və `reference` |
| `movements` | Hər birinin mənbə balansı, alıcısı və məbləği olan 255-ə qədər hərəkət |
| `escrows` | Şərtləri yerinə yetirilənə qədər kilidlənən 16-ya qədər məbləğ |
| `expires_at_height` | Ödənişin icra oluna biləcəyi son blok hündürlüyü |
| `metadata` | İmzanın əhatə etdiyi əlavə məlumat |

Tapşırıqda ən azı bir hərəkət və ya eskrou olmalıdır. Reyestr hər hansı balansı dəyişməzdən əvvəl bütün hissələri yoxlayır, ona görə də ya onların hamısı tətbiq olunur, ya da heç biri. Buradan üç qayda irəli gəlir:

- Hər mənbə öz ödənişlərini tapşırıqdan əvvəlki balansından maliyyələşdirə bilməlidir. Eyni tapşırıqda alınan pul başqa hərəkəti ödəyə bilməz.
- Alıcı hesabların hamısı artıq mövcud olmalıdır.
- Hərəkətlər mənbəyə və alıcıya görə, dublikatsız sıralanmalıdır. JavaScript qurucusu onları sizin üçün sıralayır.

Bu JavaScript nümunəsi hesab-faktura üzrə 12.5 vahidlik ödəniş qurur:

```js
import { buildSettleAtomicInstruction } from '@iroha/iroha-js'

const instruction = buildSettleAtomicInstruction({
  networkId,
  settlementId: { owner: payerAccountId, reference: 'invoice-2041' },
  movements: [
    {
      sourceAssetHoldingId: `${assetDefinitionId}#${payerAccountId}`,
      recipient: shopAccountId,
      quantity: '12.5',
    },
  ],
  expiresAtHeight: currentHeight + 100,
})
```

### Hər ödənişə işgüzar identifikator verin {#give-each-payment-a-business-identity}

`settlement_id` hesab-faktura və ya sifariş kimi işgüzar hadisəni göstərir. Onun `owner` sahəsindəki hesab bu tapşırıqda ödəyən hesab olmalıdır; tək ödənişdə bu, ödəyənin özüdür. İki ödəyən eyni `reference` dəyərindən ziddiyyətsiz istifadə edə bilər.

Uğurlu ödəniş öz identifikatorunu həmişəlik istifadə edilmiş edir. Təkrar cəhdi təhlükəsiz edən də budur:

- Eyni ödənişi yenidən göndərsəniz, reyestr surəti `AlreadySettled` kimi rədd edir və ilkin ödənişin blokunu göstərir.
- İdentifikatoru başqa məbləğ, alıcı və ya bitmə vaxtı ilə təkrar istifadə etsəniz, o, `ConflictingIntent` kimi rədd edilir.

Rədd edilmiş surət pul köçürmür. Ödəyənin imzaladığı, bir hərəkəti olan və eskrousuz ödəniş üçün surətə görə komissiya da tutulmur.

İstinadı məbləğdən və ya alıcıdan qurmayın. Əks halda dəyişdirilmiş sifariş yeni identifikator alar və müştəri iki dəfə ödəyə bilər.

### Birdən çox hesabdan ödəniş {#pay-from-more-than-one-account}

İmzalayan yalnız öz balanslarından vəsait silə bilər. Digər ödəyənlərin hər biri imzalayana `CanExecuteSettlement` icazəsini verməklə əvvəlcə razılıq bildirməlidir. İcazədə dəqiq balans, hesablaşmanın identifikatoru və tam tapşırığın heşi göstərilir. Hər hansı şərt dəyişərsə, heş də dəyişir və icazə tətbiq olunmur. Tapşırıq icra olunana qədər ödəyən icazəni geri ala bilər.

JavaScript-də `settleAtomicIntentHash` razılıq veriləcək heşi qaytarır.

### Şərt yerinə yetirilənə qədər pulun kilidlənməsi {#lock-money-until-a-condition-is-met}

Eskrou hissəsi mənbədən vəsait silir və məbləği reyestrin kastodisində saxlayır. Göstərilən attestasiya verən hesablar şərtləri təsdiqlədikdə benefisiar vəsaiti alır. Onlar `expires_at_ms` vaxtına qədər təsdiqləməsələr, reyestr vəsaiti mənbəyə geri qaytarır. Yaradılmış eskrou istənilən digər [şərti eskrou](/az/blockchain/escrow.md) kimi davranır.

## Qəbzin alınması və yoxlanması {#get-and-verify-a-receipt}

Uğurlu tapşırıq müəyyən edilmiş hərəkətləri, tapşırığın heşini və yaratdığı eskrouları göstərən daimi `SettlementReceipt` yazır. Uğursuz tapşırıq qəbz yazmır. Qəbzi `FindSettlementReceiptById` sorğusu ilə oxuyun. Hesablaşma identifikatorundakı sahib onu oxuya bilər. Qalan hər kəsə həmin hesab üzrə `CanReadAccountData` və ya `CanReadAllLedgerData` icazəsi lazımdır.

Sorğunun cavabı bir qovşağın məlumatıdır. Malı göndərməzdən və ya müştərinin hesabına vəsait yazmazdan əvvəl ödənişi özünüz yoxlayın. SDK ödəniş müştəriləri blok sertifikatlarını etibar etdiyiniz genezisdən ödənişə qədər, sonra isə imzalanmış tranzaksiyanı, onun nəticəsini və komissiyasını yoxlayır. Yalnız uğurlu yoxlama `VerifiedPaymentReceipt` qaytarır.

`NativePaymentSession` bu axını Rust, Node.js üçün JavaScript, Swift, Kotlin və Java dillərində idarə edir. O, qlobal balansın ödəyən tərəfindən imzalanmış bir hərəkəti üçün işləyir. O, diskdə şifrələnmiş jurnal saxlayır, ona görə də qəza dayanması ödənişi itirmir və təkrarlamır:

| Əməliyyat | Nə edir |
| --------- | ---------------------------------------------------------------------------------------------- |
| `submit` | Əvvəlki uğurlu nəticəni axtarır. Yoxdursa, ən çoxu bir yeni tranzaksiya imzalayıb göndərir |
| `resume` | Artıq imzalanmış tranzaksiya ilə davam edir. Heç vaxt yenisini imzalamır |
| `recover` | Yalnız nəticəni yoxlayır. Heç nə imzalamır və göndərmir |

Vaxt aşımından sonra yeni ödəniş yox, `resume` və ya `recover` çağırın. CLI eyni əməliyyatları təqdim edir:

```bash
iroha --config client.toml --fee-payer authority app nexus payment submit \
  --intent payment.json --journals ./journals \
  --finality-key-file payment.key --signed-genesis genesis.nrt \
  --trust-pins pins.json --fee-asset "$FEE_ASSET" --max-fee 1
```

[CLI istinad səhifəsi](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/README.md#native-payments) giriş fayllarını və `workflow-id`, `resume`, `recover` və `credit` əmrlərini təsvir edir.

### Müştərinin hesabına vəsaitin yalnız bir dəfə yazılması {#credit-a-customer-once}

Çoxlu müştəri üçün ödəniş qəbul edən bank və ya mağaza yoxlanmış qəbzi `PaymentInbox` obyektinə ötürə bilər. O, eyni dəlil bir neçə dəfə gəlsə və ya xidmət yenidən işə düşsə belə, hər ödəniş identifikatoru üçün bir mədaxil qeydi saxlayır. Mədaxil kimi məhz bu saxlanılan qeydi qəbul edin. Bundan əlavə, ayrıca balansı artırmayın.

## Ödənişin geri qaytarılması {#refund-a-payment}

Geri qaytarmanı vəsaiti almış tərəf imzalayır. Bu, əks istiqamətdə yeni `SettleAtomic` ödənişidir və metaməlumatı ilə ilkin ödənişə bağlanır:

| Növ | Metaməlumat açarı | Məbləğ |
| ------- | ------------------------------- | ------------------------------------------------------- |
| Tam | `native_payment_full_return` | İlkin məbləğin hamısı |
| Qismən | `native_payment_partial_return` | İlkin məbləğdən az, sizin təyin etdiyiniz hissə nömrəsi ilə |

Reyestr ilkin məbləğin nə qədərinin hələ geri qaytarıla biləcəyini izləyir. Bütün bağlı geri qaytarmaların cəmi, hətta bir neçəsi eyni bloka düşdükdə belə, onu heç vaxt aşa bilməz. Hər geri qaytarmanın öz qəbzi olur, ilkin qəbz isə dəyişmir.

Yalnız ödəyənin birbaşa imzaladığı və bir qlobal balansdan edilən ödənişin bağlı geri qaytarmaları ola bilər. Toplular, eskroular və smart müqavilələrdən edilən ödənişlər üçün bu mümkün deyil. Ödəyənə geri edilən adi köçürmə işləyir, lakin reyestr onu ilkin ödənişlə əlaqələndirmir.

JavaScript, Swift, Kotlin və Java tam geri qaytarmanı `fullReturn` ilə qurur. Rust SDK hər iki növü `NativePaymentFullReturnRequest` və `NativePaymentPartialReturnRequest` ilə qurur.

## Komissiyaların ödənilməsi {#pay-the-fees}

Şəbəkə hər tranzaksiya üçün komissiya tuta bilər. İmzalayan kimin ödədiyini və ən çoxu nə qədər tutula biləcəyini bildirir:

1. İmzalanmamış tranzaksiyanı `POST /v1/fees/quote` marşrutuna göndərin. Qovşaq hər ödəniş növü üçün komissiyanı qaytarır.
2. Təxmini tranzaksiyaya imzalanan maksimumlar kimi köçürün. Reyestr heç vaxt imzaladığınızdan artıq tutmur.
3. İmzalayın və göndərin. Faktiki komissiya tranzaksiyanın nəticəsində görünür.

Komissiyanı ya imzalayan, ya da sponsor ödəyir. Sponsor büdcəsi və qaydaları olan seyfi maliyyələşdirir, bundan sonra qoşulmuş istifadəçilər komissiya ödəmir. Bax: [Özəl məlumat məkanı üçün komissiyaların sponsorluğu](/az/get-started/private-dataspace-fee-sponsor.md).

Şəbəkə bir pərakəndə aktivlə edilən ödənişlər üçün ayrıca yoxlama komissiyası da tuta bilər. Əvvəlcə [SORA Parlamenti](/az/blockchain/governance.md) onun siyasətini qüvvəyə mindirməlidir. Siyasət qoşulmuş hər pulqabının ayda neçə pulsuz ödəniş edə biləcəyini, bundan sonrakı hər ödənişin qiymətini və orta balansdan asılı aylıq xidmət haqqını müəyyən edir. Dəqiq komissiyanı `POST /v1/validation-fee/quote` marşrutundan alın.

## QR kodu ilə ödəniş sorğusu {#request-a-payment-with-a-qr-code}

Ödəniş sorğusunun QR kodu alıcını və şəbəkəni, həmçinin istəyə görə aktivi, məbləği və qısa təsviri daşıyır. Rust, JavaScript, Kotlin və Swift SDK eyni formatı oxuyur və yazır. JavaScript-də funksiyalar `encodePaymentQrV1` və `decodePaymentQrV1` adlanır.

Sorğu imzalanmır. O, kim tərəfindən yaradıldığına dair heç nəyi sübut etmir. Pulqabı şəbəkənin öz şəbəkəsi ilə eyni olduğunu yoxlamalı, istifadəçiyə alıcını, aktivi, məbləği və komissiyaları göstərməli və təsviri etibarsız mətn saymalıdır.

## ISO 20022 mesajlarının qəbulu {#accept-iso-20022-messages}

ISO 20022 bankların ödənişlər üçün istifadə etdiyi mesaj formatıdır. Qovşaq həmin mesajlardan ikisini daxili ödənişlərə çevirən körpünü işlədə bilər:

| Mesaj | Mənası | Reyestrdə nəticəsi |
| ---------- | ----------------------------------------------- | ----------------------- |
| `pacs.008` | Banklar arasında müştəri kredit köçürməsi | Bir `SettleAtomic` |
| `pacs.009` | Maliyyə qurumları arasında köçürmə | Bir `SettleAtomic` |
| Digərləri | Status, geri qaytarma, ləğv, qiymətli kağızlar, təminat | Qeydə alınır, pul köçürülmür |

Körpü standart olaraq söndürülüb. Onu `[torii.iso_bridge]` bölməsində yandırın. Operator IBAN nömrələrini hesablarla və valyutaları aktivlərlə uyğunlaşdırır, hər valyuta üçün maksimum məbləği təyin edir və iştirakçı qurumları imza açarları ilə birlikdə sadalayır. Daxili profillər mesajları `generic-iso20022`, `swift-cbpr-plus`, `fedwire-funds`, `sepa-sct-inst` və ya `securities-csd` qaydalarına görə yoxlayır.

Praktikada üç məqam ən vacibdir:

- **Qəbul edilmək ödənilmək demək deyil.** Körpü mesajı saxladıqda `202 Accepted` cavabını verir. Mesajı tranzaksiyası təsdiqlənənə qədər sorğulayın və kiminsə hesabına vəsait yazmazdan əvvəl qəbzi yoxlayın.
- **Körpü razılıq olmadan pul götürə bilməz.** O, öz hesabı ilə imzalayır. Borclu başqa hesabdırsa, həmin hesab əvvəlcə dəqiq tapşırıq üçün `CanExecuteSettlement` icazəsini verməlidir.
- **`pacs.004` geri qaytarması yalnız məlumatdır.** O, vəsaiti ödəyənə qaytarmır. Bağlı geri qaytarmanı da göndərin.

Profil mesajları yoxlayır. O, qovşağı Swift, Fedwire və ya SEPA-ya qoşmur. Marşrutlar və məcburi sahələr üçün [ISO 20022 istinad səhifəsinə](/az/reference/torii-endpoints.md#iso-20022-bridge) baxın.

## Əqdlər üzrə hesablaşma {#settle-trades}

Bu təlimatlar əqdin iki tərəfi üzrə birlikdə hesablaşır. Hər biri vəsait sildiyi hər hesabın dəqiq razılığını tələb edir:

| Əqd | Təlimat | CLI |
| ----------------------------------- | ------------------------------------------ | ------------------------------------------------ |
| Ödəniş qarşılığında çatdırılma | `DvpIsi` | `iroha app settlement dvp` |
| Ödəniş qarşılığında ödəniş | `PvpIsi` | `iroha app settlement pvp` |
| Orakul məzənnəsi ilə valyuta mübadiləsi | `SettleFxCorridor` | `iroha app settlement settle-fx-corridor` |
| Repo razılaşması | `RepoIsi`, `ReverseRepoIsi` | `iroha app repo` |
| İstiqraz kuponları və geri ödəniş | `RegisterBond`, `RecordBondCashflow` və digərləri | Yoxdur |

Valyuta mübadiləsi valyuta dəhlizindən keçir: bu, iki aktivi, məzənnə məlumat axınını, rezervin sahibini, bir ödəniş və vaxt pəncərəsi üzrə limitləri göstərən, idarəetmə ilə təsdiqlənən siyasətdir. Onu dəyişmək üçün hesaba `CanSetFxCorridorPolicy` icazəsi lazımdır.

[Repo razılaşmaları](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/repo_ops.md) və [istiqrazlar](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/finance/bond_ops.md) spesifikasiyaları onların tam qaydalarını verir.

## Oflayn ödəniş {#pay-offline}

Kagemusha şəbəkəsiz, telefondan telefona ödəmək üçün pulqabı protokoludur. O, hesabdan yüklənən nağd pul kimi işləyir.

::: warning
Kagemusha qovşaqda, həmçinin Kotlin və Swift SDK daxilində reallaşdırılıb, lakin real istismar üçün yararlılığı təsdiqlənməyib. Tam axının yararlılığı hələ fiziki telefonlarda həqiqi sübutlarla təsdiqlənməlidir, sübut sisteminin müstəqil ekspertizası isə başa çatmayıb. Həqiqi vəsait yükləməyin.
:::

<FlowScene name="offlinePayment">

1. Ödəyən onlayn olarkən hesabdan vəsait yükləyir.
2. Alıcının telefonu ödəniş sorğusunu göstərir.
3. Ödəyənin telefonu sübutu olan ödənişi qaytarır. Alıcının telefonu onu şəbəkəsiz yoxlayır.
4. Alıcı sonradan onlayn olur və vəsaiti hesaba boşaldır.

</FlowScene>

1. **Qoşulma.** Telefon onlayn olarkən təhlükəsiz avadanlığında ödəniş açarı yaradır. Emitent istehsalçının avadanlıq attestasiyasını yoxlayır və pulqabı üçün etimadnamə imzalayır. Operator bu xidməti `torii.kagemusha_enrollment` ilə aktivləşdirir.
2. **Yükləmə.** Reyestr məbləği hesabdan rezervə köçürür və yükləmə qəbzini yazır. Bundan sonra pulqabı həmin məbləği oflayn xərcləyə bilər.
3. **Ödəniş.** Alıcının telefonu bu ödəyən və məbləğ üçün sorğu yaradır. Ödəyən ona razılıq verir və telefonu ödənişi vəsaitin həqiqi yükləmələrdən gəldiyini və əvvəl xərclənmədiyini göstərən sıfır bilik sübutu ilə qaytarır. Alıcının telefonu sübutu özü yoxlayır və mədaxil qəbzi ilə cavab verir. Heç bir server iştirak etmir.
4. **Boşaltma.** Vəsaiti saxlayan hər kəs onlayn olub onu yenidən hesab balansına çevirə bilər. Rezerv hər boşaltmanı bir dəfə ödəyir.

Telefon lokal sübut addımını bitirdikdən sonra alınan vəsaiti yenidən oflayn xərcləmək olar. Vəsaitin neçə dəfə əldən-ələ keçə biləcəyinə məhdudiyyət yoxdur.

Bu məhdudiyyətləri nəzərə alın:

- **Ödəniş ödəyənin telefonu onu təsdiqlədiyi anda yekun olur.** Ləğv, vaxt aşımı və ya geri qaytarma yoxdur. Bağlantı kəsilərsə, ödəyən yalnız eyni ödənişi eyni alıcıya yenidən göndərə bilər.
- **Təhlükəsizlik telefondan asılıdır.** İkiqat xərcləmədən qorunma istehsalçının məhdudiyyətləri sındırılmamış, superistifadəçi girişi açılmamış əməliyyat sisteminə və işlək təhlükəsiz avadanlığa əsaslanır. Attestasiya qoşulma zamanı yoxlanılır. O, sonradan ələ keçirilmiş telefonu qorumur.
- **Hər aktivə əvvəlcə rezerv hesabı lazımdır.** Həmin hesab özünü rezerv kimi qeydiyyatdan keçirir və ona aktiv üzrə `CanManageKagemushaWallet` icazəsi lazımdır. Qeydiyyat daimidir.

Yükləmələr və boşaltmalar adi reyestr qeydləridir: hesab, aktiv və məbləğ açıqdır. Telefonlar arasındakı ödəniş reyestrə göndərilmir, lakin anonim deyil. Telefonlar pulqabı ID-lərini və hər hesab ID-sinin heşini mübadilə edir, ona görə də hər tərəf artıq tanıdığı hesabı müəyyən edə bilər.

### Telefonlar arasında məlumat ötürülməsi {#move-data-between-phones}

Telefonlar bu mesajları QR kodu, NFC və ya yaxın məsafəli bağlantı ilə mübadilə edə bilər. Petal Stream daha bir üsuldur: bu, bir ekranın göstərdiyi, digər telefonun kamerasının isə oxuduğu, albalı ləçəklərindən ibarət animasiyalı koddur. Axın daim bərpa məlumatı göndərdiyi üçün kamera istənilən kadrdan başlaya və kadrları ötürə bilər. Alıcıdan cavab tələb olunmur.

Petal Stream istənilən kiçik məzmunu daşıyır; standart alıcı ayarları ilə bu, 65,536 bayta qədərdir. O, yalnız ötürmə xətalarını yoxlayır. Məzmunu şifrələmir və imzalamır, ona görə də ekranı çəkən hər kəs onu oxuya bilər.

Onu Rust, Kotlin, Swift, JavaScript, Python və C# kitabxanaları reallaşdırır. CLI ilə sınayın:

```bash
iroha offline petal encode --input message.bin --output ./frames
iroha offline petal simulate --help
```

## Əlaqəli səhifələr {#related-pages}

- [Daxili aktiv eskrousu](/az/blockchain/escrow.md)
- [Atomik məxfi hesablaşma](/az/get-started/atomic-private-settlement.md)
- [Qarşılıqlı uyğunluq](/az/blockchain/interoperability.md)
- [Fırıldaqçılığın monitorinqi](/az/guide/security/fraud-monitoring.md)
- [Daxili hesablaşma spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/native_atomic_settlement.md)
- [Ödəniş QR kodunun spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/payment_qr.md)
- [Petal Stream spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/petal_stream.md)
