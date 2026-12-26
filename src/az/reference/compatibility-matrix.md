---
translation_locale: az
translation_source: /reference/compatibility-matrix.md
translation_source_hash: 3ccacc18ee9df55f8ac0c158e68221ac3ec6e8c8ec08a8d092bf0e281499c357
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Uyğunluq matrisi {#compatibility-matrix}

Bu səhifə hər Iroha SDK-sında nə olduğunu və hansı SDK-lararası ssenarilərin qeydə alınmış test nəticələri olduğunu göstərir. Ondan tətbiqiniz üçün SDK seçmək məqsədilə istifadə edin.

## Hər SDK-da nə var {#what-each-sdk-contains}

Bu cədvəl bərkidilmiş [`hyperledger-iroha/iroha`](https://github.com/hyperledger-iroha/iroha) reviziyasında SDK mənbə kodlarındakı açıq API haqqında məlumat verir. O, test nəticəsi deyil.

| Xüsusiyyət | Rust | Python | JavaScript / TypeScript | Kotlin və Java | Swift | C# / .NET |
| ------------------------------------------------------- | ---- | ------ | ----------------------- | --------------- | ------- | --------- |
| I105 hesab ünvanları | Bəli | Bəli | Bəli | Bəli | Bəli | Bəli |
| Torii-yə imzalı hesab sorğuları | Bəli | Bəli | Bəli | Bəli | Bəli | Bəli |
| Tranzaksiyaları qurmaq, imzalamaq, göndərmək, sonra statusu izləmək | Bəli | Bəli | Bəli | Bəli | Bəli | Bəli |
| Hesabların, aktivlərin və digər qeydlərin filtrlənmiş siyahıları | Bəli | Bəli | Bəli | Bəli | Bəli | Bəli |
| `POST /v1/query` ilə imzalanmış sorğular | Bəli | Bəli | Xeyr | Məhdud | Məhdud | Bəli |
| Canlı hadisələr | Bəli | Bəli | Bəli | Bəli | Bəli | Bəli |
| IrohaConnect pulqabı sessiyaları | Bəli | Bəli | Bəli | Bəli | Bəli | Xeyr |
| Kaigi zəngləri | Bəli | Bəli | Bəli | Bəli | Bəli | Bəli |
| Petal Stream optik köçürməsi | Bəli | Bəli | Bəli | Bəli | Bəli | Bəli |
| Kagemusha oflayn pulqabısı | Xeyr | Xeyr | Yalnız oxuma | Bəli | Bəli | Xeyr |

Bəzi xanalar əlavə izah tələb edir:

- **Məhdud** SDK-nın `POST /v1/query` marşrutundan yalnız bir məqsədlə, tranzaksiyanın təsdiqlənmiş blokda olduğunu yoxlamaq üçün istifadə etdiyini bildirir. Digər oxunuşlar üçün filtrlənmiş siyahılardan istifadə edin.
- **Yalnız oxuma** SDK-nın Torii-dən pulqabı dəlillərini ala bildiyini göstərir. O, pulqabı saxlaya və ya ödəniş edə bilməz.
- Java tətbiqləri `core-jvm` və `client-android` Kotlin kitabxanalarından istifadə edir.
- Petal Stream Rust (`iroha_petal`) və Python (`iroha-petal`) üçün ayrıca paketdir.

SDK quraşdırmaq və ilk tranzaksiyanı göndərmək üçün [SDK dərsliklərinə](/az/guide/tutorials/index.md) baxın.

## Qeydə alınmış ssenari nəticələri {#recorded-scenario-results}

Aşağıdakı cədvəl bərkidilmiş reviziya üçün dəstə daxil edilmiş anlıq görüntünü yükləyir. O, bunlardan ibarətdir:

- Birinci sütunda **ssenarilər**
- Qalan sütunlarda **SDK**
- Əhatə olunan, uğursuz və çatışmayan məlumatlar üçün **status işarələri**

Yalnız yeniləmə iş axınının yoxladığı nəticələr əhatə olunmuş və ya uğursuz kimi göstərilir. Bərkidilmiş reviziya üçün dəlili olmayan ssenarilər başqa mənbə reviziyasının nəticələrini götürmür, çatışmayan məlumat kimi göstərilir. Çatışmayan məlumat SDK-da bu imkanın olmadığı demək deyil.

<CompatibilityMatrixTable />

::: info
`VITE_COMPAT_MATRIX_URL` dəyişənini yalnız daxil edilmiş anlıq görüntünü uyğun canlı serverlə əvəz etmək üçün təyin edin. Bu dəyişən olmadıqda səhifə `src/public/compat-matrix.json` faylını yükləyir.
:::
