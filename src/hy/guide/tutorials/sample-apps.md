---
translation_locale: hy
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Նմուշներ և օրինակներ {#samples-and-recipes}

[Կատարել փոխանցումը](/hy/guide/tutorials/index.md#run-the-transfer)

Iroha-ի սկզբնական կոդի պահոցը պարունակում է SDK-ի օրինակներ և թեստերի հավաքածուներ, որոնք համապատասխանում են հանգույցի նույն վերանայմանը։

## Rust-ի օրինակներ {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples)-ը պարունակում է երկու ծրագիր։ `tutorial.rs`-ը գրանցում է հաշիվ և ակտիվի սահմանում, ապա թողարկում և ոչնչացնում ակտիվը։ `nexus_app_transfer.rs`-ը ցույց է տալիս, թե ինչպես է հավելվածը դրամապանակից խնդրում ստորագրել փոխանցումը. այն օգտագործում է նմանակված դրամապանակ և հանգույց։

## JavaScript-ի օրինակներ {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) պարունակում է դետերմինիստական գործարքների խմբավորման կենտրոնացված օրինակներ, SORA Nexus հավելվածների փոխանցում, NFT եւ հաշիվների կրկնությունը, ISO կամուրջի հոսքեր, եւ Torii Յուրաքանչյուր բաղադրատոմս փաստագրում է, թե արդյոք այն աշխատում է անջատ կամ կարիք ունի կենդանի Torii վերջնական կետ:

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game)-ը ստատիկ վեբ էջ է։ Այն դիտարկիչում ստեղծում է աշխատաշրջանի բանալի և պատրաստում գործարք, որը հովանավորը ստորագրում և ուղարկում է JavaScript SDK-ով։

## Swift և iOS {#swift-and-ios}

Swift SDK-ի ընթացիկ տարբերակով ստուգված օրինակների համար օգտագործեք `IrohaSwift/Tests/IrohaSwiftTests`-ը։ Փաթեթի և կամրջի կարգավորումը տե՛ս [Swift և iOS](/hy/guide/tutorials/swift.md) էջում։

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios)-ը պարունակում է հավելվածների նմուշներ. `ConnectMinimalApp`-ը նախապատրաստում է դրամապանակի միացումը, իսկ `NoritoDemo`-ն և `NoritoDemoXcode`-ը SwiftUI հավելվածներ են։

## Android {#android}

Android-ի նոր նախագծերի համար օգտագործեք առաջին հերթին Kotlin-ի համար նախատեսված `core-jvm`, `client-android` և `kagemusha-wallet-android` մոդուլները, որոնք նկարագրված են [Kotlin, Android և Java](/hy/guide/tutorials/kotlin-java.md) էջում։ Android-ով օգտվողների համար կանոնիկ մեկնարկային կետը Kotlin SDK-ն է։

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android)-ը պարունակում է Kotlin SDK-ն օգտագործող երկու հավելված՝ օպերատորի վահանակ և մանրածախ վճարումների դրամապանակ, որն աշխատում է անցանց ստորագրված գործարքներով։

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples)-ը պարունակում է երկու կոնսոլային ծրագիր։ Մեկը կարդում է հանգույցից և ստորագրում փոխանցում, որի միջնորդավճարը հաշվարկված է։ Մյուսը կոնֆիդենցիալ գաղտնի գրառումները վերադարձնում է հանրային մնացորդ։ Կարգավորման համար տե՛ս [C# և .NET](/hy/guide/tutorials/csharp.md)։

## Kotodama պայմանագրեր {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club)-ը ամբողջական [Musubi](/hy/guide/tutorials/musubi.md) փաթեթ է՝ պարգևի միավորները հաշվարկող պայմանագիր չորս թեստով։ Դրա կողքին գտնվող `hello`, `map`, `nft` և `transfer` գրացուցակներից յուրաքանչյուրը պարունակում է մեկ կարճ պայմանագիր և դրա կոմպիլացված բայթկոդը։
