---
translation_locale: dz
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed+reviewed-supplemental-naming-link
---

# དཔེ་སྟོན་དང་ལག་ལེན་དཔེ་མཚོན་ཚུ {#samples-and-recipes}

[སྤོ་སོར་འབད་ནི](/dz/guide/tutorials/index.md#run-the-transfer)

Iroha འབྱུང་ཁུངས་ཀོཌི་གི་ཀོཌི་མཛོད་ནང་ མཐུད་མཚམས་དང་བསྐྱར་བཅོས་གཅིག་པ་ལུ་རྗེས་འཇུག་འབད་མི་ SDK ལག་ལེན་དཔེ་མཚོན་དང་བརྟག་དཔྱད་ཆ་ཚན་ཚུ་ཡོད།

## Rust གི་དཔེ་ཚུ {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) ནང་ལས་རིམ་གཉིས་ཡོད། `tutorial.rs` གིས་རྩིས་ཐོ་དང་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཐོ་བཀོད་འབད་དེ་ རྒྱུ་དངོས་དེ་གསར་བཏོན་འབད་ནི་དང་རྩ་མེད་གཏངམ་ཨིན། `nexus_app_transfer.rs` གིས་དངུལ་ཁུག་དང་མཐུད་མཚམས་ཀྱི་དཔེ་བཟོ་ལག་ལེན་འཐབ་སྟེ་ གློག་རིམ་གྱིས་དངུལ་ཁུག་ལུ་སྤོ་སོར་གུ་མིང་རྟགས་བཀོད་གནང་ཟེར་ཞུ་ཐངས་སྟོནམ་ཨིན།

## JavaScript ལག་ལེན་དཔེ་མཚོན་ཚུ {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) ཌེ་ཊི་མཱནསི་ཊི་གི་ཚོང་འབྲེལ་གྱི་ བཀྲམ་སྤེལ་འབད་ནིའི་དོན་ལས་ དཔེ་སྟོན་ཚུ་བཀོད་ཡོད་པའི་གནས་ཚུལ། SORA Nexus གློག་ཐག་ར་བ་ཚུ་ བསྒྱུར་བཅོས་འབད་བ། NFT རྩིས་ཐོ་ལོག་བཤུད་འབད་ནི་དང་ ISO བྱ་རིམའི་ཐངས་དང་ Torii བཀྲམ་སྤེལ་འབད་ཐངས་: བཀྲམ་སྟོན་ཐངས་རེ་རེ་གིས་ ཡིག་ཆ་འདི་ ཨོ་ཕ་ལཱིན་ལས་འཕར་སོང་རུང་ ཡང་ན་ ཕྲ་འཕྲོས་ཅིག་ དགོཔ་འབད་རུང་ Torii མཐའ་མཇུག་གི་ཐིག་ཁྲ།

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) དེ་འགྱུར་མེད་ཝེབ་ཤོག་ལེབ་ཅིག་ཨིན། དེ་གིས་བརྡ་འཚོལ་ནང་ལཱ་ཡུན་གྱི་ལྡེ་མིག་བཟོ་སྟེ་ འཐུས་ཚབ་སྤྲོད་འབད་མི་རྩིས་ཐོ་གིས་ JavaScript SDK ཐོག་ལས་མིང་རྟགས་བཀོད་དེ་ཕུལ་མི་ཚོང་འབྲེལ་གྲ་སྒྲིག་འབདཝ་ཨིན།

## Swift དང་ iOS {#swift-and-ios}

ད་ལྟོའི་ Swift SDK དང་གཅིག་ཁར་བདེན་དཔྱད་འབད་ཡོད་པའི་དཔེ་ཚུ་ལུ་ `IrohaSwift/Tests/IrohaSwiftTests` ལག་ལེན་འཐབ། ཐུམ་སྒྲིལ་དང་ཟམ་གཞི་སྒྲིག་འབད་ནི་ལུ་ [Swift དང་ iOS](/dz/guide/tutorials/swift.md) ལུ་བལྟ།

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) ནང་གློག་རིམ་དཔེ་ཚད་ཚུ་ཡོད། `ConnectMinimalApp` གིས་དངུལ་ཁུག་མཐུད་ནིའི་གྲ་སྒྲིག་འབདཝ་དང་ `NoritoDemo` དང་ `NoritoDemoXcode` གཉིས་ SwiftUI གློག་རིམ་ཨིན།

## Android {#android}

Android ལཱ་གསརཔ་ལུ་ [Kotlin དང་ Android དེ་ལས་ Java](/dz/guide/tutorials/kotlin-java.md) ནང་བཤད་མི་ Kotlin གཙོ་བོ་བཏོན་པའི་སྡེ་ཕྲན་ `core-jvm`, `client-android` དང་ `kagemusha-wallet-android` ལག་ལེན་འཐབ། Android ལག་ལེན་པ་ཚུ་གི་ཚད་ལྡན་འགོ་འཛུགས་ས་དེ་ Kotlin SDK ཨིན།

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) ནང་ Kotlin SDK ལག་ལེན་འཐབ་མི་གློག་རིམ་གཉིས་ཡོད། དེ་གཉིས་བཀོལ་སྤྱོད་པའི་ཀོན་སོལ་ཅིག་དང་ ཡོངས་འབྲེལ་མ་མཐུད་པར་མིང་རྟགས་བཀོད་མི་ཚོང་འབྲེལ་ཚུ་ལག་ལེན་འཐབ་ཚུགས་པའི་སིལ་ཚོང་དངུལ་ཁུག་ཅིག་ཨིན།

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) ནང་ཀོན་སོལ་ལས་རིམ་གཉིས་ཡོད། གཅིག་གིས་མཐུད་མཚམས་ལས་ལྷག་སྟེ་འཐུས་ཀྱི་སྔོན་རྩིས་ཅན་གྱི་སྤོ་སོར་ལུ་མིང་རྟགས་བཀོདཔ་ཨིན། གཞན་མི་དེ་གིས་གསང་བའི་ཊོ་ཀེན་ཐོ་ཚུ་བརྗེ་ལེན་འབདཝ་ཨིན། སྒྲིག་ཐངས་ལུ་ [C# དང་ .NET](/dz/guide/tutorials/csharp.md) བལྟ།

## Kotodama གན་རྒྱ་ཚུ {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) དེ་གསོལ་རས་ཀྱི་སྐུགས་རྩིས་རྐྱབ་མི་གན་རྒྱ་ཅིག་དང་བརྟག་དཔྱད་བཞི་ཡོད་པའི་ [Musubi](/dz/guide/tutorials/musubi.md) ཐུམ་སྒྲིལ་ཆ་ཚང་ཅིག་ཨིན། དེ་གི་སྦོ་ལོགས་ཀྱི་སྣོད་ཐོ་ `hello`, `map`, `nft` དང་ `transfer` རེ་རེ་ནང་གན་རྒྱ་ཐུང་ཀུ་རེ་དང་དེ་གི་ཕྱོགས་སྒྲིག་འབད་མི་བཱའིཊི་ཀོཌི་ཡོད།
