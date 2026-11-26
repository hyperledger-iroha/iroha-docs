---
translation_locale: hy
translation_source: /guide/tutorials/index.md
translation_source_hash: c7bedbbdc2eea4c957ca345a09b53bb2b7fcdc80f116edc441223d195e5f0bad
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# SDK Դասընթացներ {#sdk-tutorials}

Այս էջերը ամփոփում են հիմնական աշխատանքային տարածքից ուղարկված Iroha 3 հաճախորդի մուտքի կետերը, ներառյալ կանոնիկ փաթեթների անունները, տեղադրման ուղիները եւ նվազագույն սկիզբը:

## Առաջարկված կարգը {#recommended-order}

1. [տեղադրում Iroha 3](/hy/get-started/install-iroha.md)
2. [Ծրագիր Iroha 3](/hy/get-started/launch-iroha.md)
3. Ընտրեք SDK:
   - [Rust](/hy/guide/tutorials/rust.md)
   - [Python](/hy/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/hy/guide/tutorials/javascript.md)
   - [Kotlin, Android եւ Java](/hy/guide/tutorials/kotlin-java.md)
   - [Swift եւ iOS](/hy/guide/tutorials/swift.md)
4. Վերանայեք [ օրինակային հավելվածները](/hy/guide/tutorials/sample-apps.md), երբ ցանկանում եք ամբողջական հաճախորդի հավելվածի հղում:
5. Օգտագործեք [Ներդնել Kaigi-ն](/hy/guide/tutorials/kaigi.md), երբ ցանկանում եք ավելացնել դրամապանակի աջակցությամբ աուդիո / տեսահոլովակ հանդիպումներ ձեր սեփական հավելվածում:
6. Պայմանագրեր գրելու համար սկսեք [Kotodama լեզվի ակնարկը](/hy/guide/tutorials/kotodama.md), ապա վերաօգտագործելի Kotodama սկզբնական կոդի գրադարանների համար օգտագործեք [Musubi փաթեթները](/hy/guide/tutorials/musubi.md)՝ շղթայի ռեեստրից ամրագրված կախվածություններով։

## Նմուշներ {#samples}

Upstream աշխատանքային տարածքը պարունակում է JavaScript բաղադրատոմսեր եւ Swift/iOS նմուշ նախագծեր: Android համար սկսեք Kotlin SDK մոդուլների եւ դրանց փորձարկումների հետ:

- [Օրինակային հավելվածների շրջանառություն](/hy/guide/tutorials/sample-apps.md)
- [Kaigi ներմուծել JavaScript հավելվածի մեջ ](/hy/guide/tutorials/kaigi.md)

## Ճշմարտության աղբյուր {#source-of-truth}

Բոլոր SDK էջերը բխում են ներկայիս վերածննդային աշխատանքային տարածքից.

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (Java հայելու Kotlin-ի առաջին մակերեսը Android)
- `IrohaSwift`
- `crates/musubi`

Կասկածի դեպքում նախընտրեք այդ գրացուցակների README-ն և փաթեթի մետատվյալները․ դրանք նկարագրում են կառուցվող սկզբնաղբյուրի վերանայումը։
