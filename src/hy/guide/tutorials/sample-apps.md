---
translation_locale: hy
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Նմուշներ և օրինակներ {#samples-and-recipes}

[Կատարել փոխանցումը](/hy/guide/tutorials/index.md#run-the-transfer)

Iroha-ի սկզբնական կոդի պահոցը պարունակում է SDK-ի օրինակներ և թեստերի հավաքածուներ, որոնք համապատասխանում են հանգույցի նույն վերանայմանը։

## Rust-ի օրինակներ {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples)-ը պարունակում է երկու ծրագիր։ `tutorial.rs`-ը գրանցում է հաշիվ և ակտիվի սահմանում, ապա թողարկում և ոչնչացնում ակտիվը։ `nexus_app_transfer.rs`-ը ցույց է տալիս, թե ինչպես է հավելվածը դրամապանակից խնդրում ստորագրել փոխանցումը. այն օգտագործում է նմանակված դրամապանակ և հանգույց։

## JavaScript-ի օրինակներ {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes)-ը պարունակում է նեղ թեմաներով օրինակներ՝ գործարքների դետերմինացված խմբաքանակների, Nexus հավելվածի փոխանցումների, NFT-ի և հաշիվների թվարկման, ISO կամրջի գործընթացների և Torii-ի հոսքերի համար։ Յուրաքանչյուր օրինակում նշված է՝ այն աշխատո՞ւմ է անցանց, թե՞ պահանջում է Torii-ի գործող վերջնակետ։

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game)-ը ստատիկ վեբ էջ է։ Այն դիտարկիչում ստեղծում է աշխատաշրջանի բանալի և պատրաստում գործարք, որը հովանավորը ստորագրում և ուղարկում է JavaScript SDK-ով։

## Swift և iOS {#swift-and-ios}

Swift SDK-ի ընթացիկ տարբերակով ստուգված օրինակների համար օգտագործեք `IrohaSwift/Tests/IrohaSwiftTests`-ը։ Փաթեթի և կամրջի կարգավորումը տե՛ս [Swift և iOS](/hy/guide/tutorials/swift.md) էջում։

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios)-ը պարունակում է հավելվածների նմուշներ. `ConnectMinimalApp`-ը նախապատրաստում է դրամապանակի միացումը, իսկ `NoritoDemo`-ն և `NoritoDemoXcode`-ը SwiftUI հավելվածներ են։

## Android {#android}

Android-ի նոր նախագծերի համար օգտագործեք առաջին հերթին Kotlin-ի համար նախատեսված `core-jvm`, `client-android` և `kagemusha-wallet-android` մոդուլները, որոնք նկարագրված են [Kotlin, Android և Java](/hy/guide/tutorials/kotlin-java.md) էջում։ Android-ով օգտվողների համար կանոնիկ մեկնարկային կետը Kotlin SDK-ն է։

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android)-ը պարունակում է Kotlin SDK-ն օգտագործող երկու հավելված՝ օպերատորի վահանակ և մանրածախ վճարումների դրամապանակ, որն աշխատում է անցանց ստորագրված գործարքներով։

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples)-ը պարունակում է երկու կոնսոլային ծրագիր։ Մեկը կարդում է հանգույցից և ստորագրում փոխանցում, որի միջնորդավճարը հաշվարկված է։ Մյուսը կոնֆիդենցիալ գաղտնի գրառումները վերադարձնում է հանրային մնացորդ։ Կարգավորման համար տե՛ս [C# և .NET](/hy/guide/tutorials/csharp.md)։

## Kotodama պայմանագրեր {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club)-ը ամբողջական [Musubi](/hy/guide/tutorials/musubi.md) փաթեթ է՝ պարգևի միավորները հաշվարկող պայմանագիր չորս թեստով։ Դրա կողքին գտնվող `hello`, `map`, `nft` և `transfer` գրացուցակներից յուրաքանչյուրը պարունակում է մեկ կարճ պայմանագիր և դրա կոմպիլացված բայթկոդը։
