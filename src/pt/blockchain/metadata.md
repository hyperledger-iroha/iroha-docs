---
translation_locale: pt
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# Metadados {#metadata}

Metadados são um mapa de chave-valor verificado anexado a objetos do registro blockchain. As chaves são valores `Name` e os valores são cargas JSON (`Json`).

Os seguintes objetos podem conter metadados:

- domínios
- contas
- ativos
- definições de ativos
- NFTs
- RWAs
- gatilhos
- transações

Use metadados para pequenos campos descritivos ou de indexação que pertencem ao estado do livro-razão da blockchain. Grandes cargas úteis devem ser armazenadas fora do WSV e referenciadas por um valor de resumo criptográfico, URI, ou caminho SoraFS.

Para saber quando usar metadados, ativos, NFTs, RWAs ou armazenamento externo, consulte [Opções de metadados e armazenamento do livro-razão](/pt/guide/configure/metadata-and-store-assets.md).

## Experimente em Taira {#try-it-on-taira}

Os metadados são visíveis através de leituras normais de recursos. Este comando lista definições de ativos Taira que atualmente possuem metadados:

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

Trate a saída vazia como um resultado válido. Isso significa que a página atual de objetos Taira não possui metadados, e não que o endpoint API falhou.

## Atualizando Metadados {#updating-metadata}

Os metadados são alterados com operações de instrução Iroha:

- [`SetKeyValue`](/pt/blockchain/instructions.md#setkeyvalue-removekeyvalue) insere ou substitui uma chave
- [`RemoveKeyValue`](/pt/blockchain/instructions.md#setkeyvalue-removekeyvalue) remove uma chave

O principal de autorização que está submetendo a transação deve ter a permissão exigida pelo validador de tempo de execução de software ativo. Para a superfície de permissão padrão, veja [Tokens de Permissão](/pt/reference/permissions.md).

Use uma conta de teste com saldo e uma chave nova. A gravação substitui o valor antigo. Confira o acesso de leitura separadamente da permissão para alterar metadados. Execute cada exemplo de forma independente e forneça as chaves de assinatura somente durante a execução.

```bash
printf '%s\n' '{"tier":2}' |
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

Este exemplo em Rust move dois campos entre contas distintas em uma única transação. A leitura anterior é separada e os valores de destino podem ser substituídos. Se houver possibilidade de gravações simultâneas, confira os valores esperados durante a execução. Este exemplo usa [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453).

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

## Eventos {#events}

Eventos de dados são emitidos quando os metadados mudam. O payload genérico do evento é `MetadataChanged<Id>`:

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

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
```

Use [filtros de evento de dados](/pt/blockchain/filters.md#data-event-filters) para assinar apenas eventos de metadados para o tipo de entidade ou ID do objeto que importa para uma integração.

## Consultas {#queries}

Metadados são retornados como parte do objeto consultado. Por exemplo, use [`FindAccountById`](/pt/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/pt/reference/queries.md#domains-and-peers), ou [`FindAssetDefinitionById`](/pt/reference/queries.md#assets-nfts-and-rwas). Usar [`FindNfts`](/pt/reference/queries.md#assets-nfts-and-rwas) ou [`FindNftsByAccountId`](/pt/reference/queries.md#assets-nfts-and-rwas) para NFTs, e [`FindRwas`](/pt/reference/queries.md#assets-nfts-and-rwas) para RWA muitos. Em seguida, leia o campo de metadados do objeto. NFT respostas de consulta expõem o NFT `content` mapear como os metadados do registro.

As chaves de metadados fazem parte do estado do livro razão da blockchain, portanto mantenha-as estáveis e evite codificar alterações de versão específicas do aplicativo no nome da chave quando um valor JSON pode conter essa versão explicitamente.
