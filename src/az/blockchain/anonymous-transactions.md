---
translation_locale: az
translation_source: /blockchain/anonymous-transactions.md
translation_source_hash: 2039ee0429d6b59537fc90b4208ad9ff9bf9a813d9fffc2a409466adced8b455
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Anonim tranzaksiyalar {#anonymous-transactions}

Iroha məxfi fondların köməyi ilə ödəniş təfərrüatlarını ictimai reyestrdən kənarda saxlaya bilər. Fondda hesab balansları əvəzinə şifrələnmiş qeydlər olur və hər köçürmə gizli qeydlərin cəminin düz gəldiyini göstərən sıfır bilik sübutu daşıyır. Hansı fondların mövcud olduğunu, hər birinin nəyi gizlətdiyini və nəyin açıq qaldığını bu səhifədən öyrənin.

::: warning Real istismar üçün yararlılığı təsdiqlənməyib
Fond şəbəkədə yalnız idarəetmə onu yaratdıqdan sonra mövcud olur. Aşağıdakı protokollar qovşaqda reallaşdırılıb, lakin onların yığmada olması təhlükəsizlik auditi və ya yerləşdirmənin hazır olduğuna dair bəyanat deyil. Buna əsaslanaraq onlardan real dəyər üçün istifadə etməyin.
:::

## Məxfi fondlar {#private-pools}

Pulqabı köçürməni lokal olaraq sübut edir və `SubmitPrivacyProofV1` ilə göndərir. Qovşaq göstərilən protokol üçün kompilyasiya edilmiş yoxlayıcını seçir, idarəetmənin təsdiqlədiyi limitləri tətbiq edir, sübutu yoxlayır və sonra fondu yeniləyir: xərclənmiş qeydlərin nullifikatorlarını qeydə alır və yeni qeyd kommitmentlərini əlavə edir. Nullifikator qeydin iki dəfə xərclənməsinin qarşısını alan, lakin onun hansı qeyd olduğunu göstərməyən birdəfəlik nişandır.

| Protokol identifikatoru | Dəyər necə daxil olur və çıxır | Nəyi gizlətmək üçün nəzərdə tutulub |
| ------------------------------ | ---------------------------------------------------------- | ---------------------------------------------- |
| `orchard-halo2-actions-v1` | Fondun rezervi vasitəsilə açıq depozit və çıxarış | Fond daxilində məbləği, göndərəni və alanı |
| `iroha-ivm-private-note-stark-v1` | Fondun rezervi vasitəsilə açıq depozit və çıxarış | Fond daxilində məbləği, göndərəni və alanı |
| `monero-fcmp-plus-plus-v1` | Yoxdur. İdarəetmə qeydləri yaradılış zamanı təyin edir | Göndərəni |
| `pq-masp-stark-v1` | Yoxdur. İdarəetmə qeydləri yaradılış zamanı təyin edir | Məbləği, göndərəni və alanı |
| `anonymous-pgc-k-out-of-n-v1` | Yoxdur. İdarəetmə şifrələnmiş hesabları yaradılış zamanı təyin edir | Dərc edilmiş hesablar toplusu daxilində göndərəni və alanı |

`ironwood-halo2-actions-v1` Orchard növündən olan daha bir fonddur. O, öz `SubmitPrivacyIronwoodProofV1` təlimatından istifadə edir və bütün validatorların dəstəklədiyi, idarəetmə ilə təsdiqlənən icra mühiti yeniləməsi onu işə salana qədər qeyri-aktiv qalır.

Rezervi olan fond dəyəri üç üsulla hərəkət etdirir:

1. **Depozit**: göndərən hesab adi aktivin müəyyən məbləğini rezervə ödəyir və məxfi qeydlər alır. Məbləğ açıqdır.
2. **Məxfi köçürmə**: qeydlər fondun daxilində xərclənir və yaradılır. Heç bir məbləğ dərc edilmir.
3. **Çıxarış**: qeydlər xərclənir və rezerv göndərən hesaba ödəyir. Məbləğ açıqdır.

Rezerv boş başlayır, ona görə də fond heç vaxt depozit qoyulandan artıq ödəyə bilməz.

Fond yaratmaq üçün `CanEnactGovernance` icazəsi lazımdır. Təlimatlar bunlardır: `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyIronwoodPoolV1`, `BootstrapPrivacyPgcAccountsV1` və digər üç protokol üçün `BootstrapPrivacyProofManagedPoolV1`.

`SubmitPrivacyProofV1` heç bir balansı dəyişməyən sübutları da daşıyır: aralıq sübutları, polinom kommitmentləri və anonim etimadnamə təqdimatları.

### Nə açıq qalır {#what-stays-public}

Məxfi fondla bağlı hər tranzaksiya üçün reyestrdə bu faktlar olur:

- tranzaksiyanı imzalayan və göndərən hesab, həmçinin onun şəbəkə komissiyası
- protokol, fond və aktiv tərifi
- tranzaksiyanın vaxtı və sübutun əsaslandığı fond kökü
- girişlərin və çıxışların sayı, protokol istifadə edirsə, nullifikatorlar, yeni qeyd kommitmentləri və şifrələnmiş qeydlər
- depozitin və ya çıxarışın məbləği və istiqaməti, həmçinin rezervin balansı

Bəzi protokollar daha çox məlumat dərc edir:

- Məxfi qeyd, FCMP++ və PQ-MASP fondları hər şifrələnmiş qeydlə birlikdə alıcının açarını dərc edir. Açarı təkrar istifadə edən alıcı həmin ödənişləri bir-biri ilə əlaqələndirir.
- PQ-MASP avtorizasiya açarının daycestini dərc edir. Həmin açarın təkrar istifadəsi onunla edilən xərcləmələri əlaqələndirir.
- PGC namizəd hesabların tam toplusunu və alıcıların sayını dərc edir. Göndərən və alıcılar yalnız həmin hesabların arasında gizlənir.

Reyestri oxuya bilən hər kəs, o cümlədən validatorlar və auditorlar bu faktları görür. Bir hesabdan bir neçə tranzaksiya göndərmək onları əlaqələndirir, üst-üstə düşən depozit və çıxarış məbləğləri də eyni nəticəni verir. Protokollar şəbəkə trafikini gizlətmir: sorğunu qəbul edən qovşaq onun haradan gəldiyini yenə də görə bilər.

### Qovşağın nəyi dəstəklədiyini yoxlayın {#check-what-a-node-supports}

`GET /v1/privacy/capabilities` işləyən yığmadakı dəqiq protokolları qaytarır və hər birini əlçatan və ya əlçatmaz kimi, səbəbi ilə birlikdə göstərir. Sorğunu hesab imzalamalıdır. `Available` kompilyasiya edilmiş yoxlayıcını təsvir edir. O, fondun mövcud olduğunu və ya protokolun auditdən keçdiyini göstərmir.

SDK metodları:

| SDK | Metod |
| ---------- | ----------------------------------------- |
| Rust | `get_privacy_capabilities` |
| Python | `ToriiClient.privacy_capabilities_v1` |
| JavaScript | `getPrivacyExact12CapabilityManifestV1` |
| Swift | `getPrivacyExact12CapabilityManifestV1` |
| Kotlin | `HttpClientTransport.getPrivacyCapabilities` |

Məlumat məkanları arasında məxfi hesablaşma üçün [atomik məxfi hesablaşma](/az/get-started/atomic-private-settlement) səhifəsinə baxın.

## Pulqabı sübutları {#wallet-proofs}

SDK konfidensial qeydlər üçün ayrıca lokal sübut yaradan modulu da ehtiva edir. Məlumat modelində `Shield`, `ZkTransfer` və ya `Unshield` təlimatı yoxdur, ona görə də bu sübutlar reyestrin dəyişdirilməsinə icazə vermir. Aktiv tərifləri konfidensial siyasət rejimi (`TransparentOnly`, `Convertible` və ya `ShieldedOnly`) daşıya bilər, lakin heç bir təlimat həmin rejimdə qeyd yaratmır və ya xərcləmir.

`iroha_core_zk::confidential::ConfidentialProver` obyektini tipli `NetworkId`, `AssetDefinitionId` və sahib olduğunuz `Zeroizing<[u8; 32]>` xərcləmə açarı ilə yaradın. Bir və ya iki həqiqi qeyd açılışını `prove_transfer` və ya `prove_unshield` metoduna ötürün.

`ConfidentialTree::Paths` variantından autentifikasiya olunmuş köklə və hər həqiqi giriş üçün dəqiq bir üzvlük yolu ilə istifadə edin. Süni qeyd və ya yol lazım deyil. Yolun istiqamətləri girişin yarpaq indeksinə uyğun olmalıdır.

`prove_unshield` üçün `None` qeydin tam həcmdə açıq balansa çevrilməsini seçir; `Some(change)` isə dəqiq məxfi qalığı verir. Sübut yaradan modul kanonik sxemləri və açarları seçir və sübutu lokal olaraq yoxlayır. Obyekt azad ediləndə xərcləmə açarı və onun sahib olduğu açılışlar yaddaşdan silinir. Uğursuzluqları `ConfidentialProverError` vasitəsilə emal edin.

JavaScript üçün lokal sübutlar yaratmaq məqsədilə `ConfidentialProver`, `proveTransfer()` və `proveRedemption()` istifadə edən [SDK pulqabı nümunəsinə](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/README.md#native-privacy-bridge) baxın.

Python üçün [pulqabı nümunəsinə](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/python/iroha_python/examples/confidential_redemption.py) baxın: `ConfidentialProver` tranzaksiya göndərmədən lokal sübutlar üçün `prove_transfer` və `prove_unshield` metodlarını təqdim edir.

Sübut yaratmazdan əvvəl məxfi qalıq açılışını təhlükəsiz saxlayın. Onun yeni yarpaq indeksini autentifikasiya etdikdən sonra saxlanmış açılışı yenidən qurun və bu köməkçilərdən birindən istifadə edin: `ConfidentialUnshieldOutputV3::into_input` (Rust), `ConfidentialChange.to_input` (Python), `ConfidentialChange.asInput` (Swift), `ConfidentialChangeNote.toInput` (Kotlin), `ConfidentialChangeNote.ToInput` ([C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md#local-confidential-wallet-proofs)), `confidentialChangeToInput` (JavaScript). Onlar pulqabının standart diversifikatorundan istifadə edir; bu, sərf edilmiş girişin diversifikatorundan fərqlənə bilər.

## Lokal nümunə {#local-example}

Nümunəni reallaşdırma repozitoriyasından işə salın. O, əməliyyat sisteminin təsadüfi ədədlərindən istifadə edir və tranzaksiya göndərmədən lokal sübut yaradır:

```bash
cargo run -p iroha_core_zk --example confidential_redemption
```

## Məxfilik məhdudiyyətləri {#privacy-limits}

Bu bölmə pulqabının lokal sübutlarına aiddir. Giriş kommitmentləri açıqdır və xərcləməni istifadə edilmiş qeydlərlə əlaqələndirir. Sübutlar qeyd məbləğlərini, nonce dəyərlərini, xərcləmə açarlarını və Merkle yollarını gizlədir; açıq balansa çevrilən məbləğlər görünən qalır. Onlar tranzaksiyaların əlaqələndirilməsinin mümkünsüzlüyünü, hesabın anonimliyini və ya şəbəkə anonimliyini təmin etmir.

Tətbiq protokola məxsus, reallaşdırılmış və öz avtorizasiyası və vəziyyət yoxlamaları olan reyestr əməliyyatından istifadə etməlidir. Yalnız lokal yoxlanmış sübut özlüyündə xərcləməyə razılıq vermir və reyestrdə qeyd yaratmır.
