---
translation_locale: ka
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# ნიმუშები და მაგალითები {#samples-and-recipes}

[გადარიცხვის შესრულება](/ka/guide/tutorials/index.md#run-the-transfer)

Iroha-ს საწყისი კოდის რეპოზიტორია შეიცავს SDK-ის მაგალითებსა და ტესტების ნაკრებებს, რომლებიც კვანძის იმავე რევიზიას შეესაბამება.

## Rust მაგალითები {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) ორ პროგრამას შეიცავს. `tutorial.rs` არეგისტრირებს ანგარიშსა და აქტივის განსაზღვრებას, შემდეგ კი აქტივს გამოუშვებს და ანადგურებს. `nexus_app_transfer.rs` აჩვენებს, როგორ სთხოვს აპლიკაცია საფულეს გადარიცხვის ხელმოწერას; ის სიმულირებულ საფულესა და კვანძს იყენებს.

## JavaScript მაგალითები {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) შეიცავს კონკრეტულ მაგალითებს დეტერმინისტური ტრანზაქციების გადანაწილების შესახებ; SORA Nexus აპლიკაციის გადარიცხვა, NFT და ანგარიშის განმეორება, ISO ხიდების ნაკადები და Torii ყველა რეცეპტი დოკუმენტებს, თუ ის მუშაობს ოფლაინ ან საჭიროებს პირდაპირი Torii API საბოლოო წერტილი.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) სტატიკური ვებგვერდია. ის ბრაუზერში სესიის გასაღებს ქმნის და ამზადებს ტრანზაქციას, რომელსაც სპონსორი JavaScript SDK-ით აწერს ხელს და აგზავნის.

## Swift და iOS {#swift-and-ios}

მიმდინარე Swift SDK-თან შემოწმებული მაგალითებისთვის გამოიყენეთ `IrohaSwift/Tests/IrohaSwiftTests`. პაკეტისა და ხიდის მომზადება იხილეთ გვერდზე [Swift და iOS](/ka/guide/tutorials/swift.md).

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) შეიცავს სანიმუშო აპლიკაციებს: `ConnectMinimalApp` საფულესთან კავშირს ამზადებს, ხოლო `NoritoDemo` და `NoritoDemoXcode` SwiftUI აპლიკაციებია.

## Android {#android}

Android-ისთვის ახალი პროექტის დაწყებისას გამოიყენეთ პირველ რიგში Kotlin-ისთვის შექმნილი მოდულები `core-jvm`, `client-android` და `kagemusha-wallet-android`, რომლებიც აღწერილია გვერდზე [Kotlin, Android და Java](/ka/guide/tutorials/kotlin-java.md). Android-ის მომხმარებლებისთვის კანონიკური საწყისი წერტილი Kotlin SDK-ია.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) შეიცავს ორ აპლიკაციას, რომლებიც Kotlin SDK-ს იყენებს: ოპერატორის კონსოლსა და საცალო მომხმარებლის საფულეს, რომელიც ოფლაინ ხელმოწერილ ტრანზაქციებთან მუშაობს.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) ორ კონსოლურ პროგრამას შეიცავს. ერთი კვანძიდან კითხულობს მონაცემებს და ხელს აწერს გადარიცხვას, რომლის საკომისიოც შეფასებულია. მეორე კონფიდენციალურ ჩანაწერებს გამოისყიდის. დაყენება აღწერილია გვერდზე [C# და .NET](/ka/guide/tutorials/csharp.md).

## Kotodama კონტრაქტები {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) [Musubi](/ka/guide/tutorials/musubi.md)-ს სრული პაკეტია: კონტრაქტი, რომელიც საპრიზო ქულებს ითვლის, ოთხი ტესტით. მის გვერდით მდებარე დირექტორიებიდან `hello`, `map`, `nft` და `transfer` თითოეულში ერთი მოკლე კონტრაქტი და მისი კომპილირებული ბაიტკოდია.
