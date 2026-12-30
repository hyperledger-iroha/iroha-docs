---
translation_locale: pt
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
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

Use uma conta de teste com saldo e uma chave nova. A gravação substitui o valor antigo. Confira o acesso de leitura separadamente da permissão para alterar metadados. Execute cada exemplo de forma independente e forneça as chaves de assinatura somente durante a execução.

```bash
printf '{"tier":2}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
    account meta set --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" account meta get --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  account meta remove --id "$ACCOUNT_ID" --key demoProfile
```

```js
import {
  buildSetAccountKeyValueInstruction, field, quoteAndSignTransaction,
} from "@iroha/iroha-js"

async function demoMetadata(torii, networkId, authority, privateKey) {
  const key = "demoProfile"
  const canonicalAuth = { accountId: authority, privateKey }

  async function submit(instruction) {
    const signed = await quoteAndSignTransaction(torii, {
      networkId, authority, privateKey, instructions: [instruction],
      feePayment: { payer: "authority", chargeLimits: [] },
    }, { canonicalAuth })
    await torii.submitTransactionAndWait(signed.signedTransaction)
  }

  await submit(buildSetAccountKeyValueInstruction({
    accountId: authority, key, value: { tier: 2 },
  }))
  const page = await torii.accounts.list(
    { filter: field("id").eq(authority), limit: 1 }, { canonicalAuth },
  )
  const row = page.items.find(item => item.id === authority)
  const value = row?.metadata?.[key]
  if (!value || typeof value !== "object" || Array.isArray(value) || value.tier !== 2) {
    throw new Error("Check the metadata read")
  }
  await submit({ RemoveKeyValue: { Account: { object: authority, key } } })
}
```

```python
from iroha_python import TransactionDraft

def demo_metadata(client, config, private_key):
    key = "demoProfile"

    def submit(draft):
        envelope, _ = draft.quote_and_sign(client, private_key)
        client.submit_transaction_envelope_and_wait(envelope)

    submit(TransactionDraft(config).set_account_key_value(key, {"tier": 2}))
    row = client.find_account(config.authority)
    if row is None or (row.get("metadata") or {}).get(key) != {"tier": 2}:
        raise ValueError("Check the metadata read")
    submit(TransactionDraft(config).remove_account_key_value(key))
```

Os signatários registrados podem ler os próprios metadados com `FindAccountById`. `CanReadAccountData` permite ler todas as chaves e valores dos metadados de uma conta específica. `CanReadAllLedgerData` abrange todas as contas. Um executor personalizado pode restringir ainda mais essas leituras. Com o executor padrão, para mover campos da sua conta para outra, é preciso ter `CanModifyAccountMetadata` para a conta de destino.

Este exemplo em Rust move dois campos entre contas distintas em uma única transação. A leitura anterior é separada e os valores de destino podem ser substituídos. Se houver possibilidade de gravações simultâneas, confira os valores esperados durante a execução. Este exemplo usa [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415).

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

fn move_demo_metadata(
    client: &iroha::blocking::Client,
    source: AccountId,
    destination: AccountId,
) -> eyre::Result<()> {
    eyre::ensure!(source != destination, "choose two different accounts");
    let fee = || FeePaymentIntent::authority(Vec::new(), None);
    let label: Name = "demoLabel".parse()?;
    let active: Name = "demoActive".parse()?;
    client.submit_all(
        [
            SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
            SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
        ],
        fee(),
    )?;

    let account = client
        .client()
        .query_single(FindAccountById::new(source.clone()))?;
    let mut changes = Vec::<InstructionBox>::new();
    for key in [label, active] {
        let value = account
            .metadata()
            .get(&key)
            .cloned()
            .ok_or_else(|| eyre::eyre!("missing source key"))?;
        changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
        changes.push(RemoveKeyValue::account(source.clone(), key).into());
    }
    client.submit_all(changes, fee())?;
    Ok(())
}
```

## A qual objeto um campo pertence {#which-object-owns-a-field}

Um campo de metadados pertence a um único objeto. O objeto determina quem pode alterar o campo, quem pode lê-lo e o que acontece com ele mais tarde:

| Coloque o campo em | Quando ele descreve | Quem pode alterá-lo |
| --- | --- | --- |
| Uma conta | Um cliente ou um sistema | A conta, ou um detentor de `CanModifyAccountMetadata` para ela |
| Uma definição de ativo | Uma moeda ou um token como um todo, para todos os detentores | O proprietário da definição, ou um detentor de `CanModifyAssetDefinitionMetadata` |
| Um saldo de ativo | O saldo de um ativo em uma conta | A conta que mantém o saldo, o proprietário da definição, ou um detentor de `CanModifyAssetMetadata` ou `CanModifyAssetMetadataWithDefinition` |
| Um domínio | Uma organização ou um namespace | O proprietário do domínio, ou um detentor de `CanModifyDomainMetadata` |
| Um NFT | Um item único. Os campos acompanham o item quando ele passa a um novo proprietário | O proprietário do domínio do NFT, ou um detentor de `CanModifyNftMetadata`. O proprietário do NFT sozinho não pode alterá-lo |
| Uma transação | Uma solicitação. Ninguém pode alterá-la depois | O signatário, antes da assinatura |

Por exemplo, o nível de fidelidade de um cliente deve ficar na conta do cliente. A garantia de um relógio deve ficar no NFT do relógio, porque o próximo proprietário precisa dela.

Não há nenhum tipo de ativo que armazene dados de chave e valor. Se você procura um "armazenamento" que várias contas compartilhem, use os metadados de um domínio ou de um NFT, ou o estado de um [contrato](/pt/blockchain/smart-contracts.md). Consulte [Metadados e opções de armazenamento no livro-razão](/pt/guide/configure/metadata-and-store-assets.md).

## Alterar os metadados a partir de um contrato {#change-metadata-from-a-contract}

Um contrato altera os metadados com `ledger::account::set_metadata` e `ledger::nft::set_metadata`. Este contrato armazena o nível de fidelidade dos clientes:

<<< @/public/examples/contracts/labels.ko{kotodama}

São necessárias duas permissões. Se faltar qualquer uma delas, a chamada falha, e nada muda:

- **Para o chamador.** O proprietário do contrato concede `Editor` a cada conta que pode alterar um nível. A conta do próprio proprietário também precisa dessa concessão.
- **Para o contrato.** Um contrato atua como sua própria conta, não como o chamador. Por isso, cada cliente concede à conta do contrato a permissão `CanModifyAccountMetadata` para a conta do próprio cliente.

Escolha entre uma única alteração e várias:

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| Contas em uma chamada | 1 | Até 16 |
| Se uma conta falhar | As outras chamadas não são afetadas | Nenhuma conta muda |
| Transações e taxas | Uma para cada conta | Uma para a lista inteira, com mais gás |
| Use para | Alterações independentes | Alterações que devem ocorrer juntas |

Uma lista em Kotodama tem um comprimento máximo fixo, e 64 é o maior possível. Para mais contas, envie várias chamadas e registre quais foram concluídas.

`json { level: level }` armazena um inteiro como uma string decimal, por exemplo `{"level":"2"}`. `get_int` lê somente essa forma. Se uma aplicação cliente gravar o número JSON `2`, o contrato é interrompido com um erro de decodificação. Grave os inteiros como strings em todas as aplicações cliente.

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
