---
translation_locale: fr
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Exemples et recettes {#samples-and-recipes}

[Exécuter le transfert](/fr/guide/tutorials/index.md#run-the-transfer)

Le dépôt source d’Iroha contient des recettes et des suites de tests des SDK qui suivent la même révision que le nœud.

## Exemples Rust {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples) contient deux programmes. `tutorial.rs` enregistre un compte et une définition d’actif, puis émet et détruit l’actif. `nexus_app_transfer.rs` montre comment une application demande à un portefeuille de signer un transfert ; il utilise un portefeuille et un nœud simulés.

## Recettes JavaScript {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes) contient des exemples ciblés pour le regroupement déterministe de transactions en lots, les transferts d’applications Nexus, le parcours des NFT et des comptes, les flux du pont ISO et le suivi en continu par Torii. Chaque recette précise si elle s’exécute hors ligne ou si elle nécessite un point de terminaison Torii en service.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game) est une page web statique. Elle crée une clé de session dans le navigateur et prépare une transaction qu’un sponsor signe et soumet avec le SDK JavaScript.

## Swift et iOS {#swift-and-ios}

Utilisez `IrohaSwift/Tests/IrohaSwiftTests` pour des exemples vérifiés avec le SDK Swift actuel. Voir [Swift et iOS](/fr/guide/tutorials/swift.md) pour la préparation du paquet et du pont.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios) contient des applications d’exemple : `ConnectMinimalApp` prépare une connexion de portefeuille, et `NoritoDemo` et `NoritoDemoXcode` sont des applications SwiftUI.

## Android {#android}

Pour tout nouveau développement Android, utilisez les modules `core-jvm`, `client-android` et `kagemusha-wallet-android`, conçus d’abord pour Kotlin et décrits dans [Kotlin, Android et Java](/fr/guide/tutorials/kotlin-java.md). Le SDK Kotlin est le point de départ de référence pour les applications Android.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android) contient deux applications qui utilisent le SDK Kotlin : une console d’opérateur et un portefeuille grand public qui fonctionne avec des transactions signées hors ligne.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples) contient deux programmes console. L’un lit des données d’un nœud et signe un transfert avec devis. L’autre encaisse des notes confidentielles. Voir [C# et .NET](/fr/guide/tutorials/csharp.md) pour la mise en place.

## Contrats Kotodama {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club) est un paquet [Musubi](/fr/guide/tutorials/musubi.md) complet : un contrat qui calcule des points de fidélité, avec quatre tests. Les répertoires voisins `hello`, `map`, `nft` et `transfer` contiennent chacun un court contrat et son bytecode compilé.
