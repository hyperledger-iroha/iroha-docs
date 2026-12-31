---
translation_locale: pt
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Exemplos e receitas {#samples-and-recipes}

[Executar a transferência](/pt/guide/tutorials/index.md#run-the-transfer)

O repositório de código-fonte do Iroha contém receitas dos SDKs e conjuntos de testes que acompanham a mesma revisão que o nó.

## Exemplos em Rust {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) contém dois programas. `tutorial.rs` registra uma conta e uma definição de ativo e, em seguida, cunha e queima o ativo. `nexus_app_transfer.rs` mostra como uma aplicação pede a uma carteira que assine uma transferência; ele usa uma carteira e um nó simulados.

## Receitas em JavaScript {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) contém exemplos focados para lotamento de transações determinísticas, SORA Nexus transferências de aplicativo, NFT e iteração de conta, ISO fluxos da ponte, e Torii transmissão. Cada receita documenta se ela funciona offline ou precisa de uma transmissão ao vivo Torii API ponto de extremidade.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) é uma página web estática. Ela cria uma chave de sessão no navegador e prepara uma transação que um patrocinador assina e envia com o SDK para JavaScript.

## Swift e iOS {#swift-and-ios}

Use `IrohaSwift/Tests/IrohaSwiftTests` para ver exemplos verificados com o SDK para Swift atual. Consulte [Swift e iOS](/pt/guide/tutorials/swift.md) para configurar o pacote e a ponte.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) contém aplicações de exemplo: `ConnectMinimalApp` prepara uma conexão com a carteira, e `NoritoDemo` e `NoritoDemoXcode` são aplicações SwiftUI.

## Android {#android}

Para novos projetos Android, use os módulos `core-jvm`, `client-android` e `kagemusha-wallet-android`, que priorizam o Kotlin e são descritos em [Kotlin, Android e Java](/pt/guide/tutorials/kotlin-java.md). O SDK para Kotlin é o ponto de partida canônico para quem desenvolve para Android.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) contém duas aplicações que usam o SDK para Kotlin: um console de operador e uma carteira de varejo que funciona com transações assinadas offline.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) contém dois programas de console. Um lê dados de um nó e assina uma transferência cotada. O outro resgata notas confidenciais. Consulte [C# e .NET](/pt/guide/tutorials/csharp.md) para ver a configuração.

## Contratos Kotodama {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) é um pacote [Musubi](/pt/guide/tutorials/musubi.md) completo: um contrato que calcula pontos de fidelidade, com quatro testes. Os diretórios `hello`, `map`, `nft` e `transfer`, ao lado dele, contêm cada um um contrato curto e o bytecode compilado dele.
