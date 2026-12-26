---
translation_locale: az
translation_source: /blockchain/fastpq.md
translation_source_hash: ae59df8ce2d7991d136985a0a2b653d72ddbf87c1e60bb8cd6a91ef09f7bee33
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# FASTPQ {#fastpq}

FASTPQ aktiv balanslarının məhz açıq bəyanatda deyildiyi kimi dəyişdiyini göstərən yığcam sübut yaradır. Bəyanata malik olan şəxs tranzaksiyaları yenidən icra etmədən sübutu yoxlaya bilər. Sübut yalnız heş funksiyalarından və sahə hesabından istifadə edir, ona görə də etibarlı ilkin quraşdırma tələb etmir.

FASTPQ konsensusu əvəz etmir, onu tamamlayır. Tranzaksiyalar ISI və ya IVM vasitəsilə icra edilir və Sumeragi vasitəsilə yekunlaşır. Lokal olaraq yoxlanmış artefakt mənbənin səlahiyyətini, yekunluğu və ya xərcləmə icazəsini təsdiq etmir.

::: warning Real istismar üçün yararlılığı təsdiqlənməyib

Sübut yaradan modul və yoxlayıcı reallaşdırılıb, lakin müstəqil kriptoqrafik ekspertizadan keçməyib. Real dəyəri qorumaq üçün FASTPQ sübutuna arxalanmayın.

:::

Artefaktın iki növü var:

| Artefakt | Nəyi sübut edir | Kim yaradır |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------- |
| Adi | Bir reyestr yazısındakı köçürmələri, emissiyaları, məhvetmələri və aktivlərin istifadədən çıxarılmasını, ardıcıllığı ilə | Blok yekunlaşdıqdan sonra arxa planda qovşaq |
| AXT | Dəqiq kontekstinə bağlanmış bir atomik çarpaz tranzaksiyanın (AXT) köçürmələrini | Tətbiq |

## Tərtibatçılar üçün API {#developer-api}

Kanonik adi və ya AXT miqdar artefaktları üçün `fastpq_prover::offline_compact` modulundan istifadə edin. Qovşağın adi zolağı eyni maskalı sübut yaradan moduldan və məhdud yoxlayıcıdan istifadə edir. Çağıranlar bəyanatı və resurs limitlərini seçir; reallaşdırma isə sabit sxemi, transkripti, maskaları və sübutun həndəsəsini seçir.

Bu nümunə AXT artefaktı üçün sübut yaradır və onu yoxlayır:

```rust
use fastpq_prover::offline_compact::{
    ExpectedAxtContext, ExpectedStatement, ProvingLimits, VerificationLimits,
    prove_quantity_axt_artifact, verify_quantity_axt_artifact,
};
use iroha_allocation::{AllocationBudget, AllocationReservation};
use iroha_data_model::fastpq::FastpqPublicTransferStatementV1;

fn prove_and_check(
    authenticated_statement: &FastpqPublicTransferStatementV1,
    context: ExpectedAxtContext<'_>,
    budget: &AllocationBudget,
    reservation: &mut AllocationReservation,
) -> Result<Vec<u8>, Box<dyn std::error::Error>> {
    let expected = ExpectedStatement::from_statement(authenticated_statement)?;
    let limits = VerificationLimits::default();
    let bytes = prove_quantity_axt_artifact(
        authenticated_statement, expected, context,
        ProvingLimits::default(), limits, budget, reservation,
    )?;
    verify_quantity_axt_artifact(&bytes, expected, context, limits)?;
    Ok(bytes)
}
```

Sübut yaradan modul nəticəni qaytarmazdan əvvəl özü yoxlayır. Ayrıca yoxlayıcı `ExpectedStatement::from_statement` dəyərini yoxlanılan artefaktdan deyil, öz autentifikasiya olunmuş bəyanatından törədir. AXT konteksti də çağıranın öz autentifikasiya olunmuş məlumatından gəlir. `budget` və `reservation` sübut yaradan modulun balans ağacı üçün istifadə edə biləcəyi yaddaşı məhdudlaşdırır.

Adi artefakt üçün `prove_quantity_ordinary_artifact` və `verify_quantity_ordinary_artifact` funksiyalarından istifadə edin. Onlar `ExpectedStatement` əvəzinə `ExpectedExecutionEffects` qəbul edir: bu, reyestr yazısının çağıran tərəfindən yekunluq vasitəsilə autentifikasiya olunmuş mənbə qeydi və onun təsirlərinin gözlənilən daycestləridir.

## Bəyanat və səlahiyyətli hesab {#statement-and-authority}

Yoxlama sıralanmış tam bəyanatı, açıq girişləri və artefaktın kimliyini bağlayır. Bəyanata məlumat məkanı, slot, toxunulan balansların kökləri, icazə konteksti, tranzaksiya kommitmenti və sıralama kommitmenti daxildir. Köklər tam qlobal vəziyyəti deyil, toxunulan balanslar ağacını əhatə edir.

Adi artefaktlar köçürmələri, emissiyaları, məhvetmələri və ümumi həcmi sıfır olan aktivin istifadədən çıxarılmasını əhatə edir. AXT artefaktları yalnız köçürmələri əhatə edir. Heç biri icazə dəyişikliklərini və ya metaməlumat yeniləmələrini sübut etmir. Qeyri-şəffaf metaməlumat daşıyıcısı köçürmə sübutu deyil. AXT uyğunluğu təkbaşına uzaqdan xərcləməyə icazə vermir; onu əhatə edən tətbiq mənbənin autentifikasiya olunmuş yekunluğunu, dəqiq niyyəti, təkrar göndərmədən qorunmanı və xərcləmənin davamlı qeydə alınmasını təmin etməlidir.

## Məxfilik və yoxlama {#privacy-and-verification}

Sübut yaradan modul yeni kriptoqrafik entropiyadan istifadə edərək məxfi iz sütunlarını, qismət parçalarını və kompozisiyanı maskalayır. Yoxlayıcı məxfi sübut girişini yenidən qurmadan autentifikasiya olunmuş açılışları, bağlanmış tam münasibəti və FRI-ni yoxlayır. Bu konstruksiyanın etibarlılığı, gizlətmə xassəsi və kvant təsadüfi orakul modelindəki təhlükəsizliyi hələ müstəqil ekspertizadan keçməlidir. Bəyanatın açıq dəyərləri açıq qalır.

Hər sabit alt sübut Goldilocks hesabından, dördüncü dərəcəli genişlənmədə təsadüfi sınaq dəyərlərindən, altı zolaqlı kommitmentlərdən, `65,536` iz sətrindən, `8,388,608` qiymətləndirmə sətrindən və `77` fərqli sorğudan istifadə edir. Kommitmenti yaradılan izin `301` məxfi sütunu var; `41` açıq sütun yenidən qurulur. Bu parametrləri tətbiqlər seçmir.

## Resurslar və avadanlıq {#resources-and-hardware}

Sübut yaradılması çox resurs tələb edən sinxron işdir. Onu işçi axında icra edin və `ProvingError::Busy` xətasını məhdud növbə və ya təkrar cəhd siyasəti ilə emal edin. Reallaşdırma hər prosesdə bir sübut yaradan modula icazə verir və dəstin seqmentlərini ardıcıl qurur.

Standart limitlərə hər alt sübut üçün `524,288` bayt, hər seqment üçün `2 GiB` hesaba alınan işçi verilən və `2^42` struktur iş vahidi daxildir. Tam artefaktların, dekodlaşdırmanın və mənbənin hazırlanmasının əlavə hədləri var. Gizli sübut girişi olmadan planlaşdırma üçün `quantity_artifact_resources` istifadə edin; sübut yaradan həqiqi modul öz dəqiq planını müstəqil yoxlayır. Hesaba alınan verilənlərin həcmi prosesin yaddaşının ölçüsü deyil.

`ProvingLimits.digest_execution` standart olaraq CPU-dan istifadə edir. Cihaz açıq seçildikdə məxfi işdən əvvəl onun əlçatanlığı yoxlanılır və cihaz yoxdursa, səssizcə ehtiyat varianta keçmədən xəta qaytarılır. Metal yolu yarpaqların kütləvi emalını və Merkle ağacının aşağı valideyn düyünlərini sürətləndirir; bütün sübutu GPU-ya köçürmür. Cihazda icra olunan hesablama kodu CPU nəticəsini saxlamalıdır. Təkcə avadanlığın mövcudluğu yararlılığı təsdiqləmir.

## Yararlılığın təsdiqlənməsi {#qualification}

Mənbə repozitoriyasında CPU və Metal ilə bayt-bayt eyni şəkildə təkrar yaradılmış və ayrıca yoxlayıcıdan keçmiş tam alt sübut qeydə alınıb. Tətbiqlərin maksimum ölçüləri, bir neçə alt sübutun resurs davranışı, yekun şəbəkə inteqrasiyası və müstəqil kriptoqrafik ekspertiza hələ ayrıca yoxlanılmalı işlərdir.

Reallaşdırmanın [API və protokol spesifikasiyasına](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_deep_protocol_contract.md) və [mənbə koduna bağlanmış yoxlama qeydinə](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_production_readiness.md) baxın. Testlərin lokal keçməsi buraxılışa hazırlığı təsdiqləmir.
