---
translation_locale: pt
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Metadados {#metadata}

Os metadados são um mapa verificado de chaves e valores associado a objetos do livro-razão. As chaves são valores `Name`, e os valores são cargas úteis JSON (`Json`).

Os seguintes objetos podem conter metadados:

- domínios
- contas
- saldos de ativos
- definições de ativos
- NFTs
- RWAs
- gatilhos
- transações

Use metadados para pequenos campos descritivos ou de indexação que devem fazer parte do estado do livro-razão. Cargas úteis grandes devem ser armazenadas fora da WSV e referenciadas por um digest, um URI ou um caminho do SoraFS.

Para orientações sobre a escolha entre metadados, ativos, NFTs, RWAs ou armazenamento fora da cadeia, consulte [Metadados e opções de armazenamento no livro-razão](/pt/guide/configure/metadata-and-store-assets.md).

## Experimentar na Taira {#try-it-on-taira}

Os metadados são visíveis nas leituras normais de recursos. Este comando lista as definições de ativos da Taira que têm metadados no momento:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Use o mesmo padrão para domínios e contas:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Trate uma saída vazia como um resultado válido. Ela significa que a página atual de objetos da Taira não contém metadados, não que o endpoint falhou.

## Atualizar metadados {#updating-metadata}

Os metadados são alterados com as Instruções Especiais do Iroha:

- [`SetKeyValue`](/pt/blockchain/instructions.md#setkeyvalue-removekeyvalue) insere ou substitui uma chave
- [`RemoveKeyValue`](/pt/blockchain/instructions.md#setkeyvalue-removekeyvalue) remove uma chave

Ambas funcionam em domínios, contas, definições de ativos, NFTs, RWAs e gatilhos. Um saldo de ativo tem seu próprio par, `SetAssetKeyValue` e `RemoveAssetKeyValue`. Os metadados da transação fazem parte da transação assinada e não podem ser alterados depois.

Por padrão, os valores de metadados podem ser aninhados em até 8 níveis em uma transação. O parâmetro na cadeia `max_metadata_depth` define o limite. Algumas chaves de conta são reservadas para o próprio livro-razão, como a que armazena os controles de transferência de ativos, e uma escrita nelas é rejeitada.

A autoridade que envia a transação deve ter a permissão exigida pelo validador ativo do ambiente de execução. Para conhecer o conjunto padrão de permissões, consulte [Tokens de permissão](/pt/reference/permissions.md).

## Entrada JSON para a CLI {#json-input-for-the-cli}

`meta set` lê o valor da entrada padrão e o aceita somente como JSON canônico:

- as chaves dos objetos estão em ordem alfabética
- não há espaços nem quebras de linha entre os elementos
- não há quebra de linha depois do valor

Caso contrário, o comando para com `Json payload is valid but not in canonical lexical form`. Use `printf` em vez de `echo`, porque `echo` adiciona uma quebra de linha. `jq -cSj .` converte a maioria dos arquivos JSON existentes:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

A mesma regra se aplica ao `payload` de uma permissão. O JSON em volta dele pode ter espaços e quebras de linha.

## Eventos {#events}

Eventos de dados são emitidos quando os metadados mudam. A carga útil genérica do evento é `MetadataChanged<Id>`:

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

O evento é `MetadataInserted` quando uma chave é adicionada ou substituída e `MetadataRemoved` quando ela é excluída.

Use [filtros de eventos de dados](/pt/blockchain/filters.md#data-event-filters) para se inscrever somente nos eventos de metadados do tipo de entidade ou do ID de objeto que interessa a uma integração.

## Consultas {#queries}

Os metadados são retornados como parte do objeto consultado. Por exemplo, use [`FindAccountById`](/pt/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/pt/reference/queries.md#domains-and-peers) ou [`FindAssetDefinitionById`](/pt/reference/queries.md#assets-nfts-and-rwas). Use [`FindNfts`](/pt/reference/queries.md#assets-nfts-and-rwas) ou [`FindNftsByAccountId`](/pt/reference/queries.md#assets-nfts-and-rwas) para NFTs e [`FindRwas`](/pt/reference/queries.md#assets-nfts-and-rwas) para lotes de RWA. Em seguida, leia o campo de metadados do objeto. As respostas das consultas de NFT expõem o mapa `content` do NFT como os metadados do registro.

As chaves de metadados fazem parte do estado do livro-razão; por isso, mantenha-as estáveis e evite codificar no nome da chave as mudanças de versão específicas da aplicação quando um valor JSON puder indicar essa versão explicitamente.
