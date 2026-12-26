---
translation_locale: az
translation_source: /blockchain/financial-instruments.md
translation_source_hash: d2f2eaf42c0f53d9fcb6c655a1dc894687359ed08b9b5edbe573a336a98cd2a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Maliyyə alətləri {#financial-instruments}

Iroha-da geniş yayılmış maliyyə iş axınları üçün daxili təlimatlar var. İki aktivi təhlükəsiz şəkildə mübadilə edə, istiqraz buraxa, təminat qarşılığında nağd vəsait götürə, abunə haqqını tuta və ya hesabın nə qədər göndərə biləcəyini məhdudlaşdıra bilərsiniz. Qaydaları reyestr tətbiq edir, ona görə də bunlar üçün smart müqaviləyə ehtiyac yoxdur.

| Alət | Nə edir | Standart icraçıda |
| --- | --- | --- |
| [Hesablaşma](#settlement) | Bir neçə balansı birlikdə köçürür və ya heç birini köçürmür | Mövcuddur |
| [İstiqrazlar](#bonds) | Borc buraxır, kuponları və geri ödənişi həyata keçirir | Mövcuddur |
| [Repo razılaşmaları](#repurchase-agreements) | Müəyyən tarixə qədər təminat qarşılığında nağd vəsait verir | Mövcuddur |
| [Aktiv köçürmələrinə nəzarət](#asset-transfer-controls) | Bir hesabın aktivdən istifadəsini bloklayır və ya məhdudlaşdırır | Mövcuddur |
| [Pərakəndə gündəlik limitlər](#retail-daily-limits) | Bir şəxsin bütün hesabları üzrə gündəlik xərcini məhdudlaşdırır | Mövcuddur |
| [Abunələr](#subscriptions) | Hesabdan cədvəl üzrə ödəniş tutur | Mövcuddur |
| [NFT təklifləri](#nft-offers) | NFT-ni sabit qiymətə satır | Rədd edilir |
| [DeFi qeydləri](#defi-records) | Seyflər, bazarlar və niyyətlər üçün qeydlər saxlayır | Rədd edilir |
| [Məxfi mübadilələr](#private-swaps) | İki özəl valyutanı fond qiyməti ilə mübadilə edir | Aktivləşdirmə tələb edir |

“Rədd edilir” o deməkdir ki, şəbəkə həmin təlimatları qəbul edən [icraçı](/az/blockchain/permissions.md#runtime-validators) quraşdırmalıdır. “Aktivləşdirmə tələb edir” o deməkdir ki, şəbəkə bu funksiyanı genezisdə seçməli və ya idarəetmə vasitəsilə aktivləşdirməlidir. Vəsaiti bir tərəflə və ya şərt yerinə yetirilənə qədər kilidləmək üçün [Daxili aktiv eskrousu](/az/blockchain/escrow.md) səhifəsinə baxın.

## Hesablaşma {#settlement}

Hesablaşma balansları bir atomik addımda mübadilə edir. Ya bütün hərəkətlər uğurla başa çatır, ya da heç biri. Heç bir tərəf birinci göndərib digərinə etibar etməli olmur.

| Təlimat | Nə üçündür |
| --- | --- |
| `DvpIsi` | Ödəniş qarşılığında çatdırılma (DvP): istiqraz kimi bir aktiv nağd vəsait qarşılığında |
| `PvpIsi` | Ödəniş qarşılığında ödəniş (PvP): bir valyuta digərinin qarşılığında |
| `SettleAtomic` | Bir addımda 255-ə qədər köçürmə və 16 [şərti eskrou](/az/blockchain/escrow.md#conditional-escrow) |

### Razılıq {#consent}

Hesablaşmanı bir hesab imzalayır. DvP və ya PvP zamanı bu, birinci hissəni göndərən tərəfdir. Nəsə ödəyən digər hesabların hər biri əvvəlcə dəqiq şərtlərə razılıq verməlidir. O, bunu aşağıdakıları göstərən `CanExecuteSettlement` icazəsi ilə edir:

- hesablaşmanın vəsait silə biləcəyi balans
- hesablaşmanın ID-si
- tam hesablaşmanın heşi

Hər hansı məbləğ, hesab və ya aktiv dəyişərsə, heş də dəyişir və icazə daha uyğun gəlmir. Hesablaşma ID-si sahib hesabdan və istinaddan ibarətdir və yalnız bir dəfə uğurla icra edilə bilər.

### Əqd üzrə hesablaşma {#settle-a-trade}

<FlowScene name="settlement">

1. Alıcı və satıcı şərtlər üzrə razılığa gəlir. Hər ikisi onlardan eyni heşi hesablayır.
2. Alıcı həmin heş üçün `CanExecuteSettlement` icazəsini verir.
3. Satıcı hesablaşmanı imzalayır və göndərir.
4. Qiymətli kağızın və nağd vəsaitin sahibi eyni addımda dəyişir. Bir hissə uğursuz olarsa, heç biri köçürülmür.

</FlowScene>

Bu nümunədə satıcı 10 vahid qiymətli kağız təhvil verir və 1,000 vahid nağd vəsait alır. Alıcı razılıq verir, sonra satıcı hesablaşmanı icra edir:

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::settlement::{DvpIsi, SettlementId, SettlementLeg, SettlementPlan},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::permission::settlement::CanExecuteSettlement,
};

fn deliver_versus_payment(
    seller_client: &Client,
    buyer_client: &Client,
    seller: AccountId,
    buyer: AccountId,
    security: AssetDefinitionId,
    cash: AssetDefinitionId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);
    let settlement_id = SettlementId {
        owner: seller.clone(),
        reference: "trade-2026-001".parse()?,
    };
    let trade = DvpIsi::new(
        settlement_id.clone(),
        SettlementLeg::new(security, Quantity::from(10_u64), seller.clone(), buyer.clone()),
        SettlementLeg::new(cash.clone(), Quantity::from(1_000_u64), buyer.clone(), seller.clone()),
        SettlementPlan::default(),
    );

    // The buyer agrees to these exact terms.
    let consent = CanExecuteSettlement {
        debited_asset: AssetId::new(cash, buyer),
        settlement_id,
        intent_hash: trade.intent_hash(),
    };
    buyer_client.submit(
        Grant::account_permission(Permission::from(consent), seller),
        fee.clone(),
    )?;

    // Both legs move in this transaction.
    seller_client.submit(trade, fee)?;
    Ok(())
}
```

Standart plan əvvəlcə çatdırılma hissəsini icra edir. Atomiklik həmişə “ya hamısı, ya heç biri” prinsipi ilə işləyir. CLI-də `iroha app settlement dvp` və `iroha app settlement pvp` əmrləri var. Qəbzi sonra oxumaq üçün `FindSettlementReceiptById` [sorğusundan](/az/reference/queries.md) istifadə edin.

### FX dəhlizləri {#fx-corridors}

FX dəhlizi hesablara iki valyutanı zəncirdaxili qiymət məlumat axınından götürülən məzənnə ilə mübadilə etməyə imkan verir. Operator siyasəti `SetFxCorridorPolicy` ilə təyin edir, eskrounu `FundFxCorridorEscrow` ilə maliyyələşdirir, hesablar isə `SettleFxCorridor` ilə hesablaşır. Standart icraçı bu təlimatları qəbul edir, lakin məzənnəni dərc edən orakul təlimatlarını rədd edir. Buna görə şəbəkəyə valyuta dəhlizindən istifadə etməzdən əvvəl orakul təlimatlarını qəbul edən icraçı lazımdır.

## İstiqrazlar {#bonds}

İstiqraz ödəniş cədvəli olan ədədi aktivdir. Aktiv tərifi qiymətli kağızdır və hər tam vahid bir istiqraz kağızıdır. `RegisterBond` şərtləri əlavə edir: emitent, ödəniş agenti, ödəniş aktivi, nominal, kupon dərəcəsi, buraxılış və ödənilmə tarixləri və 400-ə qədər pul axını.

İstiqrazı hazırlamaq üçün emitent onluq yeri olmayan və qlobal balanslı aktiv tərifini qeydiyyatdan keçirir və bütün həcmi öz hesabına emissiya edir. Qeydiyyatdan sonra heç kim yeni vahid emissiya edə bilməz.

Hər kupon və yekun geri ödəniş eyni addımlardan keçir:

| Addım | Təlimat | Kim | Nə vaxt |
| --- | --- | --- | --- |
| Sahibləri qeydə almaq | `RecordBondCashflow` | İstənilən hesab | Qeydə alma tarixindən. Hər çağırış 512-yə qədər yazını əhatə edir; status `Recorded` olana qədər təkrarlayın. |
| Vəsaiti yatırmaq | `FundBondCashflow` | Ödəniş agenti və ya emitent | Qeydə almadan sonra. Məbləğ ödənilməli ümumi məbləğə bərabər olmalıdır. |
| Sahibə ödəmək | `ClaimBondCashflow` | Sahib və ya onun adından ödəniş agenti | Ödəniş tarixindən. |
| Bağlamaq | `CloseBondCashflow` | Ödəniş agenti | Ödəniş tarixindən. Hələ vəsaiti tələb etməmiş sahib onu sonra da tələb edə bilər. |

Qeydə alma tarixindən sahiblər qeydə alınana qədər vahidlər köçürülə bilməz. Eskroudakı vahidlər eskrounu yaradan hesaba aid sayılır. Emitentin saxladığı vahidlər gəlir gətirmir. Geri ödəniş tələbi sahibin vahidlərini məhv edir.

Digər təlimatlar istisna halları idarə edir:

- `CallBond` şərtlər icazə verirsə, emitentə istiqrazı vaxtından əvvəl geri ödəməyə imkan verir.
- `DeclareBondDefault` ödəniş agentinə güzəşt müddətindən sonra buraxılmış ödənişi qeydə almağa imkan verir.
- `ReplaceBondPayingAgent` emitentə başqa ödəniş agenti seçməyə imkan verir.
- `RetireBondTreasuryUnits` emitentə özündə saxladığı vahidləri məhv etməyə imkan verir.

Şərtlərdə ISIN kimi identifikatorlar və hüquqi sənədin heşi də ola bilər. Günlərin hesablanma qaydası yalnız etiketdir: reyestr cədvəldəki məbləğləri ödəyir və faizi hesablamır.

İstiqrazları `FindBondById` və `FindBonds` ilə və ya `GET /v1/bonds`, `GET /v1/bonds/{bond_id}` və `GET /v1/bonds/{bond_id}/entitlements` vasitəsilə oxuyun.

## Repo razılaşmaları {#repurchase-agreements}

Repo razılaşmasında (repo) bir hesab nağd vəsait borc alır və təminat kimi aktiv verir. Ödəniş tarixində o, nağd vəsaiti faizi ilə qaytarır və təminatı geri alır. Təminat kreditorda və ya üçüncü hesabda, yəni kastodiandə qala bilər.

| Təlimat | Kim | Təsiri |
| --- | --- | --- |
| `RepoIsi` | Borc alan (*təşəbbüskar*) | Nağd vəsaiti və təminatı birlikdə köçürür və razılaşmanı qeydə alır |
| `RepoMarginCallIsi` | İstənilən iştirakçı | Marja yoxlamasını qeydə alır. Vəsait köçürmür. |
| `ReverseRepoIsi` | Ödəniş tarixindən istənilən iştirakçı, şərtlər icazə verirsə, daha tez borc alan | Nağd vəsaiti faizi ilə qaytarır və təminatı geri verir |

Borc alana başlamazdan əvvəl iki `CanExecuteSettlement` icazəsi lazımdır: biri nağd vəsait üçün kreditordan, digəri isə təminatın sonradan buraxılması üçün onu saxlayacaq hesabdan.

Faiz ödəniş tarixinə qədər olan faktiki günlərin sayına və 360 günlük ilə əsasən hesablanır və aşağı yuvarlaqlaşdırılır. Diskont, marja yoxlamasının tezliyi və vaxtından əvvəl ödəniş razılaşmanın bir hissəsidir. Razılaşma ID-si bir dəfə istifadə edilə bilər və müddət ərzində təminat dəyişdirilə bilməz.

CLI əmrləri `iroha app repo initiate`, `unwind`, `margin`, `list` və `get` əmrləridir. Tətbiqlər `GET /v1/repo/agreements` marşrutunu oxuya bilər.

## Aktiv köçürmələrinə nəzarət {#asset-transfer-controls}

Aktiv tərifinin sahibi bir hesabın aktivdən necə istifadə etdiyini məhdudlaşdıra bilər:

| Təlimat | Təsiri | Başqa hesab üçün token |
| --- | --- | --- |
| `SetAssetTransferAvailability` | Daxil olan və çıxan köçürmələri açır və ya bağlayır | `CanSetAssetTransferAvailability` |
| `SetAssetTransferBlacklist` | Çıxan köçürmələri bloklayır və ya onlara icazə verir | Yoxdur |
| `SetAssetTransferControl` | Gün, həftə və ya ay üzrə çıxan məbləği məhdudlaşdırır | `CanSetAssetTransferDailyLimit`, yalnız gündəlik limit üçün |
| `SetAssetHoldingLimit` | Hesabın saxlaya biləcəyi balansı məhdudlaşdırır | `CanSetAssetHoldingLimit` |

`SetAssetTransferControl` hesabın bütün limitlərini əvəz edir, ona görə də hər dəfə tam siyahını göndərin. Pəncərələr UTC üzrə hesablanır: gün gecəyarısı, həftə isə bazar ertəsi başlayır.

`SetAssetTransferAvailability` 0-dan başlayan redaksiya nömrəsi daşıyır. Başqa dəyişiklik daha əvvəl baş veribsə, redaksiya fərqlənir və təlimat uğursuz olur. Bu ayar emissiyaya və məhvetməyə təsir etmir.

Tokenlərin məzmunu üçün [İcazə tokenləri](/az/reference/permissions.md) səhifəsinə baxın.

## Pərakəndə gündəlik limitlər {#retail-daily-limits}

Bir hesab üçün gündəlik limit bir neçə hesabı olan şəxsi dayandırmır. Pərakəndə gündəlik limit şəxsə tətbiq edilir: onun bütün hesabları UTC günü üzrə bir ümumi məbləği bölüşür.

1. `ActivateRetailDailyLimitV1` yeni aktiv tərifini onun limiti, kimlikləri verən tərəf və pulu buraxan hesab ilə birlikdə qeydiyyatdan keçirir. Limit növbəti UTC günündən tətbiq olunur.
2. Kimlikləri verən tərəf hesabın şəxsə məxsus olduğunu bildirən bəyanatı imzalayır. `BindRetailIdentityV1` onu qeydə alır. Bu əlaqə sonradan dəyişdirilə bilməz.
3. `RetailMonetaryMovementV1` rezervə emissiya edir, pərakəndə hesaba vəsait köçürür, vəsaiti geri götürür və ya rezervi məhv edir.

Aktiv məlumat məkanı ilə məhdudlaşdırılmış balanslardan və iki onluq yerdən istifadə etməlidir; o, yalnız siyasətində göstərilən özəl məlumat məkanında işləyir.

Aktivin pərakəndə qaydaları olmadan bir şəxsin bütün hesablarına aid siyasəti də ola bilər. [Təlimatlar üzrə istinad](/az/reference/instructions.md#assets) səhifəsində `SetAssetUidPolicyV1` təlimatına baxın.

## Abunələr {#subscriptions}

Abunə abunəçidən cədvəl üzrə ödəniş tutur. O, adi reyestr obyektlərindən qurulur:

- *Plan* aktiv tərifində `subscription_plan` açarı altında saxlanan metaməlumatdır.
- *Abunə* məzmununda `subscription` açarı olan NFT-dir.
- [Vaxt triggeri](/az/blockchain/triggers.md#time-triggers) ödənişi tutur və nəticəni `subscription_invoice` açarına yazır.

Bu plan hər ayın əvvəlində 120 vahid tutur:

```json
{
  "provider": "<provider-account-id>",
  "billing": {
    "cadence": {
      "kind": "monthly_calendar",
      "detail": { "anchor_day": 1, "anchor_time_ms": 0 }
    },
    "bill_for": { "period": "next_period", "value": null },
    "retry_backoff_ms": 86400000,
    "max_failures": 3,
    "grace_ms": 604800000
  },
  "pricing": {
    "kind": "fixed",
    "detail": { "amount": "120", "asset_definition": "<asset-definition-base58>" }
  }
}
```

Dövrilik `fixed_period` də ola bilər. İstifadəyə əsaslanan qiymətlər üçün `pricing.kind` sahəsini `usage` olaraq, `unit_price`, `unit_key` və `asset_definition` ilə birlikdə təyin edin. Bundan sonra provayder dövr ərzində istifadəni qeydə alır.

Abunənin vəziyyəti `active`, `paused`, `past_due`, `canceled` və ya `suspended` olur. Uğursuz ödənişdən sonra Iroha `retry_backoff_ms` müddəti keçəndə yenidən cəhd edir. Uğursuzluqların sayı `max_failures` dəyərinə çatanda abunəni dayandırır.

Tətbiqlər bu Torii marşrutlarından istifadə edir:

| Marşrut | Məqsəd |
| --- | --- |
| `/v1/subscriptions/plans` | Planları yaratmaq və ya sadalamaq |
| `/v1/subscriptions` | Abunələri yaratmaq və ya sadalamaq |
| `/v1/subscriptions/{subscription_id}` | Bir abunəni oxumaq |
| `/v1/subscriptions/{subscription_id}/pause`, `/resume`, `/cancel`, `/keep`, `/usage`, `/charge-now` | Abunəni dəyişmək və ya onun haqqını tutmaq |

`POST` sorğusu imzalanmamış tranzaksiya qaytarır. Onu müştəridə imzalayın və göndərin. Torii heç vaxt şəxsi açarı qəbul etmir. CLI əmrləri `iroha app subscriptions` altındadır.

## NFT təklifləri {#nft-offers}

NFT təklifi bir [NFT](/az/blockchain/nfts.md) obyektini sabit qiymətə satır. Standart icraçı bu təlimatları rədd edir.

| Təlimat | Kim | Təsiri |
| --- | --- | --- |
| `OfferNftV1` | NFT sahibi | NFT-ni protokolun kastodisinə köçürür və qiyməti, bitmə hündürlüyünü və istəyə bağlı əvvəlcədən müəyyən edilmiş alıcını dərc edir. |
| `BuyNftV1` | Alıcı | Bir addımda qiyməti ödəyir və NFT-ni alır. Şərtlər təklifə tam uyğun olmalıdır. |
| `CancelNftOfferV1` | Satıcı və ya təklifin müddəti bitdikdən sonra istənilən şəxs | NFT-ni satıcıya qaytarır. |

NFT təklifdə olduqca onun məzmunu dəyişə bilməz. Iroha-da hərrac təlimatı yoxdur. `GET /v1/nft-offers/capabilities` `qualified: false` bildirir, yəni bu buraxılış həmin funksiyanı real istismara hazır saymır.

## DeFi qeydləri {#defi-records}

`DeFiInstructionBox` kredit seyfləri, marja bazarları, ticarət niyyətləri və oxşar məhsullar üçün qeydləri hesab metaməlumatında saxlayır. Qeydlər aktivləri köçürmür, kilidləmir və emissiya etmir; standart icraçı isə bu təlimatı rədd edir. Iroha-da daxili açıq mübadilə fondu yoxdur. Onu qurmaq üçün [smart müqavilə](/az/blockchain/smart-contracts.md) yazın.

## Məxfi mübadilələr {#private-swaps}

Məxfi mübadilə hər biri öz emitentinin özəl məlumat məkanında qalmalı olan iki valyutanı mübadilə edir. Fondun sahibi hər iki valyutanı təmin edir və qiyməti təyin edir. Ödəyən bir məlumat məkanında ödəyir, alıcı isə digər valyutanı ikinci məlumat məkanında alır. Müşahidəçilər mübadilənin adı məlum olan fonddan istifadə etdiyini və hansı qiymət pillələrindən keçdiyini görür, lakin məbləğləri və ya fondun rezervlərini görmür.

Bu funksiya standart olaraq söndürülüb. Yeni şəbəkə onu genezis blokunda seçə, işləyən şəbəkə isə idarəetmə vasitəsilə aktivləşdirə bilər. Bax: [məxfi mübadilə spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_swap.md).

## Əlaqəli sənədlər {#related-docs}

- [Aktivlər](/az/blockchain/assets.md)
- [Daxili aktiv eskrousu](/az/blockchain/escrow.md)
- [Təlimatlar üzrə istinad](/az/reference/instructions.md#financial-instruments)
- [Sorğular üzrə istinad](/az/reference/queries.md)
- [İcazə tokenləri](/az/reference/permissions.md)
