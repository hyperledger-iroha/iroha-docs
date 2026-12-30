---
translation_locale: az
translation_source: /blockchain/trigger-examples.md
translation_source_hash: 6f9f1486ea263d24b9f8a6e8b7cc60ac4cc2809de153aa1f6cc6e9dd7d33cc71
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Hadisə triggeri nümunəsi {#event-trigger-example}

Bu nümunə məlumat triggerini addım-addım planlaşdırır. Məlumat triggeri reyestr obyekti dəyişəndə əməliyyat icra edir. Nümunədəki hesab ID-lərində domen yoxdur.

Fərz edək ki, şəbəkədə bunlar var:

- Alice-in açarı ilə idarə olunan kanonik hesab
- Mad Hatter-in açarı ilə idarə olunan kanonik hesab
- `wonderland.universal` altında `tea` kimi göstərilən aktiv tərifi
- hər hesabda həmin aktivin balansı

Məqsəd Alice-in çay balansını müşahidə edən və uyğun məlumat hadisəsi yarandıqda Mad Hatter hesabından çay köçürən triggeri qeydiyyatdan keçirməkdir.

## 1. Hesabların və aktivlərin hazırlanması {#_1-prepare-accounts-and-assets}

Əvvəlcə iştirak edən hesabları və aktiv tərifini qeydiyyatdan keçirin. Hesab ID-si hesabın kontrollerindən, məsələn, onun açarından əldə edilir. Domenlər `domain.dataspace` formasından istifadə edir:

```text
domain: wonderland.universal
asset definition projection: tea in wonderland.universal
holder accounts: AccountId(controller=alice_key), AccountId(controller=mad_hatter_key)
```

Aktiv tərifinin yenə də kanonik qeyri-şəffaf ünvanı var. Qeydiyyatdan sonra həmin ünvanı saxlayın və ya sorğulayın və trigger əməliyyatında istifadə edin.

## 2. Triggerin səlahiyyətli hesabının seçilməsi {#_2-choose-the-trigger-authority}

Triggerin səlahiyyətli hesabı triggerin adından icra olunduğu hesabdır. Məlumat triggeri üçün bu hesab həm də triggerin nəyi izləyə biləcəyini müəyyən edir. O, filtrdə göstərilən dəqiq obyektin sahibi olmalıdır.

Alice-in çay balansını izləmək üçün səlahiyyətli hesab bunlardan biri ola bilər:

- balans onda olduğu üçün Alice-in hesabı
- `tea` tərifinin sahibi olan hesab

Başqa heç bir hesab, o cümlədən ayrıca texniki hesab, bu balansı izləyə bilməz. İstisna Parlamentin `CanRegisterGlobalDataTrigger` icazəsi verdiyi səlahiyyətli hesabdır. Bax: [Məlumat triggerinin əhatə dairəsi](/az/blockchain/triggers.md#data-trigger-scope-and-capacity).

Bu nümunədə `tea` tərifinin sahibindən istifadə olunur. Mad Hatter-in çayı həmin hesabda deyil, ona görə də onu köçürmək üçün icazə lazımdır. Mad Hatter məhz həmin balans üçün səlahiyyətli hesaba `CanTransferAsset` icazəsini verir.

## 3. İcra olunan məzmunun təyin edilməsi {#_3-define-the-executable}

İcra olunan məzmun hadisə filtri uyğun gəldikdə triggerin göndərdiyi təlimatlar ardıcıllığıdır. Bu nümunədə orada bir köçürmə var:

```text
Transfer(
  source = AssetId(tea_definition, mad_hatter_account),
  value = Quantity(1),
  destination = alice_account
)
```

Yekun tranzaksiya məzmunu üçün SDK-nın tipləşdirilmiş qurucularından istifadə edin. İcra olunan məzmunu qurmazdan əvvəl kanonik ID-ləri təhlil edin və ya sorğulayın.

## 4. Hadisə filtrinin təyin edilməsi {#_4-define-the-event-filter}

Hadisələri sizə lazım olan obyektə qədər daraldan məlumat hadisəsi filtrindən istifadə edin:

```text
EventFilterBox::Data(
  DataEventFilter for asset changes involving
  AssetId(tea_definition, alice_account)
)
```

Yalnız sizə lazım olan hadisəni seçin, məsələn, aktivlərin əlavə edilməsi və ya çıxarılması. Bu köçürmənin özü Alice-in balansını dəyişir. Filtr həmin dəyişikliyə də uyğun gəlirsə, trigger dərinlik limitinə çatana qədər təkrar-təkrar işə düşür və bütün tranzaksiya uğursuz olur. Burada yalnız çıxarılan aktivləri seçin ki, çay əlavə edən köçürmə uyğun gəlməsin.

Bütün məlumat hadisələrinə uyğun gələn filtr üçün `CanRegisterGlobalDataTrigger` lazımdır.

## 5. Triggerin qeydiyyatı {#_5-register-the-trigger}

Triggeri bunlarla qeydiyyatdan keçirin:

- sabit `TriggerId`
- icra olunan təlimatlar ardıcıllığı
- `Repeats::Indefinitely` və ya `Repeats::Exactly(n)`
- triggerin səlahiyyətli hesabı
- hadisə filtri
- istəyə bağlı metaməlumat

Triggerin qeydiyyatı adi tranzaksiyadır. Onu triggerin səlahiyyətli hesabı imzalaya bilər. Başqa hesaba həmin səlahiyyətli hesab üçün `CanRegisterTrigger` icazəsi lazımdır.

## İcra ardıcıllığı {#execution-order}

Məlumat triggeri hadisəyə səbəb olan tranzaksiyanın daxilində icra olunur:

1. Tranzaksiyanın təlimatları icra olunur və məlumat hadisələri yaradır.
2. Hər hadisə qeydiyyatdan keçmiş məlumat triggerləri ilə tutuşdurulur.
3. Uyğun gələn trigger dərhal icra olunur. Onun təlimatları daha çox hadisə yarada, onlar da başqa triggerləri işə sala bilər. Standart olaraq bu zəncirin dərinliyi üç trigger ola bilər.
4. Tranzaksiya və bütün triggerlər ya birlikdə uğurla başa çatır, ya da birlikdə uğursuz olur. Mad Hatter-in çayı qalmayıbsa, trigger uğursuz olur və Alice-in balansını dəyişən tranzaksiya da uğursuz olur.

Trigger `Repeats::Exactly(n)` istifadə edirsə, Iroha onu son icradan sonra silir. Bundan əvvəl əlavə təkrarlar emissiya edin və ya triggeri yenidən qeydiyyatdan keçirin.
