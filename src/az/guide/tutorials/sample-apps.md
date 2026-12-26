---
translation_locale: az
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Nümunə tətbiqlər və kod nümunələri {#samples-and-recipes}

[Köçürməni icra edin](/az/guide/tutorials/index.md#run-the-transfer)

Iroha mənbə repozitoriyasında qovşaqla eyni reviziyanı izləyən SDK nümunələri və test dəstləri var.

## Rust nümunələri {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples) qovluğunda iki proqram var. `tutorial.rs` hesabı və aktiv tərifini qeydiyyatdan keçirir, sonra aktivi emissiya və məhv edir. `nexus_app_transfer.rs` tətbiqin pulqabıdan köçürməni imzalamağı necə istədiyini göstərir; o, simulyasiya edilmiş pulqabı və qovşaqdan istifadə edir.

## JavaScript nümunələri {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes) qovluğunda tranzaksiyaların deterministik toplulara yığılması, Nexus tətbiq köçürmələri, NFT və hesabların ardıcıl oxunması, ISO körpüsü axınları və Torii axın yayımı üçün konkret nümunələr var. Hər nümunənin sənədində onun oflayn işlədiyi, yoxsa canlı Torii son nöqtəsi tələb etdiyi göstərilir.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game) statik veb səhifədir. O, brauzerdə sessiya açarı yaradır və sponsorun JavaScript SDK-sı ilə imzalayıb göndərdiyi tranzaksiyanı hazırlayır.

## Swift və iOS {#swift-and-ios}

Cari Swift SDK-sı ilə yoxlanmış nümunələr üçün `IrohaSwift/Tests/IrohaSwiftTests` qovluğundan istifadə edin. Paketin və körpünün hazırlanması üçün [Swift və iOS](/az/guide/tutorials/swift.md) səhifəsinə baxın.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios) qovluğunda nümunə tətbiqlər var: `ConnectMinimalApp` pulqabı bağlantısını hazırlayır, `NoritoDemo` və `NoritoDemoXcode` isə SwiftUI tətbiqləridir.

## Android {#android}

Yeni Android işləri üçün ilk növbədə Kotlin üçün hazırlanmış və [Kotlin, Android və Java](/az/guide/tutorials/kotlin-java.md) səhifəsində təsvir edilmiş `core-jvm`, `client-android` və `kagemusha-wallet-android` modullarından istifadə edin. Kotlin SDK-sı Android istifadəçiləri üçün kanonik başlanğıc nöqtəsidir.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android) qovluğunda Kotlin SDK-sından istifadə edən iki tətbiq var: operator konsolu və oflayn imzalanmış tranzaksiyalarla işləyən pərakəndə pulqabı.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples) qovluğunda iki konsol proqramı var. Biri qovşaqdan oxuyur və komissiyası təxmin edilmiş köçürməni imzalayır. Digəri konfidensial qeydləri açıq balansa çevirir. Quraşdırma üçün [C# və .NET](/az/guide/tutorials/csharp.md) səhifəsinə baxın.

## Kotodama müqavilələri {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club) tam [Musubi](/az/guide/tutorials/musubi.md) paketidir: mükafat xallarını hesablayan müqavilə və dörd test. Onun yanındakı `hello`, `map`, `nft` və `transfer` qovluqlarının hər birində bir qısa müqavilə və onun kompilyasiya edilmiş baytkodu var.
