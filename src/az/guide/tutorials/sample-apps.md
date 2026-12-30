---
translation_locale: az
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Nümunə tətbiqlər və kod nümunələri {#samples-and-recipes}

[Köçürməni icra edin](/az/guide/tutorials/index.md#run-the-transfer)

Iroha mənbə repozitoriyasında qovşaqla eyni reviziyanı izləyən SDK nümunələri və test dəstləri var.

## Rust nümunələri {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) qovluğunda iki proqram var. `tutorial.rs` hesabı və aktiv tərifini qeydiyyatdan keçirir, sonra aktivi emissiya və məhv edir. `nexus_app_transfer.rs` tətbiqin pulqabıdan köçürməni imzalamağı necə istədiyini göstərir; o, simulyasiya edilmiş pulqabı və qovşaqdan istifadə edir.

## JavaScript nümunələri {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) deterministik əməliyyat paketlənməsi üçün fokuslanmış nümunələri ehtiva edir, SORA Nexus tətbiq köçürmələri, NFT və hesab təkrarı, ISO körpü axır və Torii axın. Hər bir reseptin oflayn işləyib-işləmədiyi və ya canlı bağlantıya ehtiyacı olub-olmadığı qeyd olunur Torii API son nöqtə.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) statik veb səhifədir. O, brauzerdə sessiya açarı yaradır və sponsorun JavaScript SDK-sı ilə imzalayıb göndərdiyi tranzaksiyanı hazırlayır.

## Swift və iOS {#swift-and-ios}

Cari Swift SDK-sı ilə yoxlanmış nümunələr üçün `IrohaSwift/Tests/IrohaSwiftTests` qovluğundan istifadə edin. Paketin və körpünün hazırlanması üçün [Swift və iOS](/az/guide/tutorials/swift.md) səhifəsinə baxın.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) qovluğunda nümunə tətbiqlər var: `ConnectMinimalApp` pulqabı bağlantısını hazırlayır, `NoritoDemo` və `NoritoDemoXcode` isə SwiftUI tətbiqləridir.

## Android {#android}

Yeni Android işləri üçün ilk növbədə Kotlin üçün hazırlanmış və [Kotlin, Android və Java](/az/guide/tutorials/kotlin-java.md) səhifəsində təsvir edilmiş `core-jvm`, `client-android` və `kagemusha-wallet-android` modullarından istifadə edin. Kotlin SDK-sı Android istifadəçiləri üçün kanonik başlanğıc nöqtəsidir.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) qovluğunda Kotlin SDK-sından istifadə edən iki tətbiq var: operator konsolu və oflayn imzalanmış tranzaksiyalarla işləyən pərakəndə pulqabı.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) qovluğunda iki konsol proqramı var. Biri qovşaqdan oxuyur və komissiyası təxmin edilmiş köçürməni imzalayır. Digəri konfidensial qeydləri açıq balansa çevirir. Quraşdırma üçün [C# və .NET](/az/guide/tutorials/csharp.md) səhifəsinə baxın.

## Kotodama müqavilələri {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) tam [Musubi](/az/guide/tutorials/musubi.md) paketidir: mükafat xallarını hesablayan müqavilə və dörd test. Onun yanındakı `hello`, `map`, `nft` və `transfer` qovluqlarının hər birində bir qısa müqavilə və onun kompilyasiya edilmiş baytkodu var.
