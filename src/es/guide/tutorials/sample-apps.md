---
translation_locale: es
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Ejemplos y recetas {#samples-and-recipes}

[Ejecutar la transferencia](/es/guide/tutorials/index.md#run-the-transfer)

El repositorio de código fuente de Iroha contiene recetas de los SDK y conjuntos de pruebas que siguen la misma revisión que el nodo.

## Ejemplos de Rust {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) contiene dos programas. `tutorial.rs` registra una cuenta y una definición de activo, y después acuña y quema el activo. `nexus_app_transfer.rs` muestra cómo una aplicación pide a una billetera que firme una transferencia; usa una billetera y un nodo simulados.

## Recetas de JavaScript {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) contiene ejemplos enfocados para la agrupación determinista de transacciones, SORA Nexus transferencias de aplicaciones, NFT y iteración de cuentas, ISO flujos de puente, y Torii transmisión. Cada receta documenta si funciona sin conexión o necesita estar en vivo Torii API punto final.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) es una página web estática. Crea una clave de sesión en el navegador y prepara una transacción que un patrocinador firma y envía con el SDK de JavaScript.

## Swift e iOS {#swift-and-ios}

Usa `IrohaSwift/Tests/IrohaSwiftTests` para ver ejemplos verificados con el SDK de Swift actual. Consulta [Swift e iOS](/es/guide/tutorials/swift.md) para configurar el paquete y el puente.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) contiene aplicaciones de ejemplo: `ConnectMinimalApp` prepara una conexión con una billetera, y `NoritoDemo` y `NoritoDemoXcode` son aplicaciones de SwiftUI.

## Android {#android}

Para los desarrollos nuevos en Android, usa los módulos `core-jvm`, `client-android` y `kagemusha-wallet-android`, diseñados ante todo para Kotlin, que se describen en [Kotlin, Android y Java](/es/guide/tutorials/kotlin-java.md). El SDK de Kotlin es el punto de partida canónico para quienes desarrollan en Android.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) contiene dos aplicaciones que usan el SDK de Kotlin: una consola de operador y una billetera para usuarios finales que trabaja con transacciones firmadas sin conexión.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) contiene dos programas de consola. Uno lee de un nodo y firma una transferencia cotizada. El otro canjea notas confidenciales. Consulta [C# y .NET](/es/guide/tutorials/csharp.md) para la preparación.

## Contratos de Kotodama {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) es un paquete completo de [Musubi](/es/guide/tutorials/musubi.md): un contrato que calcula puntos de recompensa, con cuatro pruebas. Los directorios `hello`, `map`, `nft` y `transfer` que están junto a él contienen cada uno un contrato breve y su bytecode compilado.
