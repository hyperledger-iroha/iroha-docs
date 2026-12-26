---
translation_locale: az
translation_source: /blockchain/filters.md
translation_source_hash: 6b8b0a14462a55363db2caefd19a1adef0db426c250f1356b164bf59ee287536
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Filtrlər {#filters}

Filtrlər hadisə axınlarını və trigger şərtlərini daraldır. Abunəçi filtrdən yalnız ona lazım olan hadisələri almaq üçün istifadə edir. Trigger isə onu nəyin işə saldığını bildirmək üçün istifadə edir. Üst səviyyəli hadisə filtri `EventFilterBox` tipidir və bu hadisə ailələrinə uyğun gələ bilər:

- `Pipeline`
- `Data`
- `Time`
- `ExecuteTrigger`
- `TriggerCompleted`

İş axınına uyğun gələn ən dar filtrdən istifadə edin. `DataEventFilter::Any` kimi geniş filtrlər diaqnostika üçün faydalıdır, lakin onlarla hər hadisə trigger və ya abunəçi uyğunluğunun yoxlanması xərcini yaradır.

## Məlumat hadisəsi filtrləri {#data-event-filters}

`DataEventFilter` reyestrin məlumat hadisələrinə uyğun gəlir. Onun bu variantları var:

| Variant | Hadisə ailəsi |
| --- | --- |
| `Any` | İstənilən məlumat hadisəsi |
| `Peer` | Qovşağın həyat dövrü hadisələri |
| `Domain` | Domenin həyat dövrü və metaməlumat hadisələri |
| `Account` | Hesabın həyat dövrü, metaməlumat, ləqəb və kimlik hadisələri |
| `Asset` | Aktivin balans və metaməlumat hadisələri |
| `AssetDefinition` | Aktiv tərifinin həyat dövrü, siyasət və metaməlumat hadisələri |
| `Nft` | NFT-nin həyat dövrü və metaməlumat hadisələri |
| `Rwa` | Real dünya aktivinin həyat dövrü hadisələri |
| `Trigger` | Triggerin həyat dövrü və metaməlumat hadisələri |
| `Role` | Rolun həyat dövrü hadisələri |
| `Configuration` | Zəncirdəki konfiqurasiya hadisələri |
| `Executor` | İcra mühitinin icraçısı üzrə hadisələr |
| `Proof` | Sübut yoxlamasının həyat dövrü hadisələri |
| `VerifyingKey` | Yoxlama açarları reyestrinin hadisələri |
| `RuntimeUpgrade` | İcra mühitinin yeniləmə hadisələri |
| `Soradns` | Həlledicilər kataloqunun idarəetmə hadisələri |
| `Sorafs` | SoraFS şlüzünün uyğunluq hadisələri |
| `Musubi` | Müqavilə paketləri reyestrinin hadisələri |
| `SpaceDirectory` | Məkan kataloqu manifestinin həyat dövrü hadisələri |
| `Escrow` | Açıq daxili aktiv eskrousunun həyat dövrü hadisələri |
| `Oracle` | Orakul məlumat axınının hadisələri |
| `Social` | Viral təşviq hadisələri |
| `Bridge` | Körpü hadisələri |
| `Governance` | İdarəetmə hadisələri |
| `GameSession` | Bir və ya bütün sessiyalar üçün oyun sessiyası hadisələri |
| `Sccp` | Zəncirlərarası mesaj hadisələri |
| `KagemushaLoadCommitted` | Bir və ya bütün qəbzlər üçün təsdiqlənmiş oflayn nağd vəsait yükləmələri |
| `Bond` | Bir və ya bütün istiqrazlar üçün istiqrazın həyat dövrü hadisələri |

Smart müqavilənin həyat dövrü hadisələrinin öz filtri yoxdur. Onlara yalnız `Any` uyğun gəlir.

Konkret filtrlərin əksəriyyəti istəyə bağlı ID uyğunlaşdırıcısını və hadisə dəsti maskasını da qəbul edir. Məsələn, aktiv filtri bir aktivə və ya aktiv hadisələrinin bir sinfinə, trigger filtri isə triggerin ID-sinə və triggerin hadisə dəstinə uyğun gələ bilər.

Bu filtr bir hesaba daxil olan bir aktivin hər ödənişinə uyğun gəlir:

```rust
let payments = DataEventFilter::Asset(
    AssetEventFilter::new()
        .for_asset_definition(asset_definition_id)
        .for_transfer_destination_account(account_id)
        .for_events(AssetEventSet::Transferred),
);
```

## Konveyer filtrləri {#pipeline-filters}

Konveyer filtrləri emal hadisələrinə uyğun gəlir: tranzaksiya, blok və witness hadisələrinə. Onlardan əməliyyat abunələri, blokların emalı panelləri və reyestrin məlumat obyektlərinə deyil, konveyerin vəziyyətinə reaksiya verən triggerlər üçün istifadə edin.

| Filtr | İstəyə bağlı şərtlər |
| ------------- | ------------------------------------------------------ |
| `Transaction` | Heş, blokun hündürlüyü, zolağın ID-si, məlumat məkanının ID-si və status |
| `Block` | Hündürlük və status |
| `Witness` | Blokun heşi, hündürlük və raund |

Bu filtr bir tranzaksiyanı izləyir:

```rust
let filter = TransactionEventFilter::default().for_hash(transaction_hash);
```

## Trigger filtrləri {#trigger-filters}

Triggerlər şərtini `EventFilterBox` kimi saxlayır. Trigger əməliyyatı bunları da saxlayır:

- icra olunan məzmun
- təkrar siyasəti
- səlahiyyətli hesab
- vaxt triggeri üçün istəyə bağlı təkrar cəhd siyasəti
- metaməlumat

Bütün validatorlar eyni trigger şərtlərini görməlidir, ona görə də trigger yalnız bütün qovşaqlarda eyni olan hadisələrdən istifadə edə bilər. Triggerdəki konveyer filtri tranzaksiya üçün `Approved` və ya `Rejected`, blok üçün isə `Approved` statusunu seçməlidir. Trigger `TriggerCompleted` filtrindən istifadə edə bilməz. Abunələrdə belə məhdudiyyətlər yoxdur.

Triggerin səlahiyyətli hesabında icra olunan məzmunun tələb etdiyi icazələr olmalıdır. Uzunmüddətli triggerlər üçün ayrıca texniki hesablara üstünlük verin.

## Sorğu filtrləri {#query-filters}

Sorğu filtrləri hadisə filtrlərindən ayrıdır. İterasiyalı sorğular predikat və selektor dəstəyi təqdim edə bilər. Filtrin giriş tipi sorğunun çıxış tipinə uyğun olsun deyə SDK-dakı sorğuya xas tipləşdirilmiş filtrlərdən istifadə edin.

Həmçinin bax:

- [Hadisələr](/az/blockchain/events.md)
- [Daxili aktiv eskrousu](/az/blockchain/escrow.md#queries-and-events)
- [Triggerlər](/az/blockchain/triggers.md)
- [Sorğular](/az/blockchain/queries.md)
- [Sorğular üzrə istinad](/az/reference/queries.md)
