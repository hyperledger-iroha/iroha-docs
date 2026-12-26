---
translation_locale: ka
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# ნიმუშები და მაგალითები {#samples-and-recipes}

[გადარიცხვის შესრულება](/ka/guide/tutorials/index.md#run-the-transfer)

Iroha-ს საწყისი კოდის რეპოზიტორია შეიცავს SDK-ის მაგალითებსა და ტესტების ნაკრებებს, რომლებიც კვანძის იმავე რევიზიას შეესაბამება.

## Rust მაგალითები {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples) ორ პროგრამას შეიცავს. `tutorial.rs` არეგისტრირებს ანგარიშსა და აქტივის განსაზღვრებას, შემდეგ კი აქტივს გამოუშვებს და ანადგურებს. `nexus_app_transfer.rs` აჩვენებს, როგორ სთხოვს აპლიკაცია საფულეს გადარიცხვის ხელმოწერას; ის სიმულირებულ საფულესა და კვანძს იყენებს.

## JavaScript მაგალითები {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes) შეიცავს ცალკეულ თემებზე მორგებულ მაგალითებს: ტრანზაქციების დეტერმინისტული დაჯგუფება, Nexus აპლიკაციის გადარიცხვები, NFT-ებისა და ანგარიშების გადავლა, ISO ხიდის პროცესები და Torii-ს ნაკადური გადაცემა. თითოეულ მაგალითში აღნიშნულია, მუშაობს ის ოფლაინ თუ Torii-ს მოქმედი ენდპოინტი სჭირდება.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game) სტატიკური ვებგვერდია. ის ბრაუზერში სესიის გასაღებს ქმნის და ამზადებს ტრანზაქციას, რომელსაც სპონსორი JavaScript SDK-ით აწერს ხელს და აგზავნის.

## Swift და iOS {#swift-and-ios}

მიმდინარე Swift SDK-თან შემოწმებული მაგალითებისთვის გამოიყენეთ `IrohaSwift/Tests/IrohaSwiftTests`. პაკეტისა და ხიდის მომზადება იხილეთ გვერდზე [Swift და iOS](/ka/guide/tutorials/swift.md).

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios) შეიცავს სანიმუშო აპლიკაციებს: `ConnectMinimalApp` საფულესთან კავშირს ამზადებს, ხოლო `NoritoDemo` და `NoritoDemoXcode` SwiftUI აპლიკაციებია.

## Android {#android}

Android-ისთვის ახალი პროექტის დაწყებისას გამოიყენეთ პირველ რიგში Kotlin-ისთვის შექმნილი მოდულები `core-jvm`, `client-android` და `kagemusha-wallet-android`, რომლებიც აღწერილია გვერდზე [Kotlin, Android და Java](/ka/guide/tutorials/kotlin-java.md). Android-ის მომხმარებლებისთვის კანონიკური საწყისი წერტილი Kotlin SDK-ია.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android) შეიცავს ორ აპლიკაციას, რომლებიც Kotlin SDK-ს იყენებს: ოპერატორის კონსოლსა და საცალო მომხმარებლის საფულეს, რომელიც ოფლაინ ხელმოწერილ ტრანზაქციებთან მუშაობს.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples) ორ კონსოლურ პროგრამას შეიცავს. ერთი კვანძიდან კითხულობს მონაცემებს და ხელს აწერს გადარიცხვას, რომლის საკომისიოც შეფასებულია. მეორე კონფიდენციალურ ჩანაწერებს გამოისყიდის. დაყენება აღწერილია გვერდზე [C# და .NET](/ka/guide/tutorials/csharp.md).

## Kotodama კონტრაქტები {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club) [Musubi](/ka/guide/tutorials/musubi.md)-ს სრული პაკეტია: კონტრაქტი, რომელიც საპრიზო ქულებს ითვლის, ოთხი ტესტით. მის გვერდით მდებარე დირექტორიებიდან `hello`, `map`, `nft` და `transfer` თითოეულში ერთი მოკლე კონტრაქტი და მისი კომპილირებული ბაიტკოდია.
