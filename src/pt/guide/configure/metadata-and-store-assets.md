---
translation_locale: pt
translation_source: /guide/configure/metadata-and-store-assets.md
translation_source_hash: 444ea6dbe14a1169815a19ec28b1dcb3888e9561718e348b5e46077ac2e56174
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Metadados e opções de armazenamento no livro-razão {#metadata-and-ledger-storage-choices}

O modelo de dados do Iroha 3 não tem um tipo de ativo `Store` separado para dados arbitrários de chave e valor. Use as opções de armazenamento a seguir.

## Metadados {#metadata}

Use [metadados](/pt/blockchain/metadata.md) para pequenos campos JSON que pertencem a um objeto do livro-razão:

- nomes de exibição e rótulos
- IDs de integração
- pequenos sinalizadores de política
- hashes, URIs, CIDs ou caminhos do SoraFS que apontam para cargas úteis maiores

Os metadados fazem parte do estado mundial e são retornados com o objeto ao qual pertencem. Mantenha as chaves estáveis, os valores compactos e as permissões explícitas. Não armazene diretamente nos metadados documentos grandes, logs nem estado da aplicação que muda com frequência.

## Ativos numéricos e NFTs {#numeric-assets-and-nfts}

Use [ativos](/pt/blockchain/assets.md) e [NFTs](/pt/blockchain/nfts.md) quando o estado representar valor:

- ativos numéricos para saldos fungíveis
- NFTs para registros de propriedade única
- [RWAs](/pt/blockchain/rwas.md) e outros objetos específicos do domínio quando o modelo de dados ativo os expuser

Os ativos e os NFTs têm seus próprios IDs, eventos do ciclo de vida, comportamento de transferência e verificações de permissão. Eles são melhores que os metadados quando a propriedade, a escassez ou o histórico de transferências importa.

## Dados fora da cadeia {#off-chain-data}

Use armazenamento fora da cadeia para cargas úteis grandes ou mutáveis. Armazene na cadeia apenas uma referência estável, como:

- um hash do conteúdo
- uma URI
- um caminho do SoraFS ou uma referência de manifesto
- um compromisso compacto usado por uma prova da aplicação

Isso mantém pequena a visão do estado mundial (WSV) e ainda permite que as aplicações verifiquem se a carga útil fora da cadeia corresponde à referência na cadeia.

## Escolher onde armazenar {#choosing-a-location}

Use esta regra prática:

- Se for um atributo compacto de um objeto do livro-razão, use metadados.
- Se representar valor ou for transferível, modele-o como um ativo, um NFT ou um objeto específico do domínio.
- Se for grande, mudar com frequência ou for privado da aplicação, armazene-o fora da WSV e coloque uma referência verificável na cadeia.

Para as permissões de metadados, consulte [Tokens de permissão](/pt/reference/permissions.md).
