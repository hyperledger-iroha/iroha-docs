---
translation_locale: pt
translation_source: /blockchain/permissions.md
translation_source_hash: 6a504fbc456ea4448be0ce746ac7ab9993e54819d42f9d1fb8855856882b41ab
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Permissões {#permissions}

As contas precisam de tokens de permissão para várias ações em uma blockchain, por exemplo para cunhar ou queimar ativos.

Uma blockchain pública e uma privada diferem quanto às permissões concedidas aos usuários. Em uma blockchain pública, a maioria das contas tem o mesmo conjunto de permissões. Em uma blockchain privada, presume-se que a maioria das contas não possa fazer nada fora da autoridade que recebeu, a menos que a permissão correspondente seja concedida explicitamente.

Ter permissão para fazer algo significa que a conta tem a `Permission` correspondente. As permissões podem ser concedidas diretamente ou por meio de um [`Role`](#permission-groups-roles), que agrupa um conjunto de permissões. As permissões são concedidas com a instrução `Grant`. As permissões e os papéis não expiram; remova-os com a instrução `Revoke`.

## Tokens de permissão {#permission-tokens}

Os tokens de permissão são objetos tipados definidos pelo executor ativo. Alguns tokens são globais, como `CanManagePeers`, e outros se restringem a um objeto específico do livro-razão, como uma conta, um ativo, uma definição de ativo, um domínio, um NFT, um papel ou um gatilho.

Um token tem um `name` e um `payload`. A carga útil contém os parâmetros. Veja alguns exemplos de cargas úteis usadas em vários tokens de permissão:

- Um token que concede permissão para modificar os metadados de uma conta específica contém um campo `account`:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- Um token que concede permissão para transferir ativos de uma definição de ativo específica contém um campo `asset_definition`:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- Um token global como `CanManagePeers` não tem campos, portanto sua carga útil é `null`:

  ```json
  null
  ```

Cada token se aplica somente ao objeto exato que ele indica. Um token para uma definição de ativo não cobre outra definição.

### Tokens de permissão pré-configurados {#pre-configured-permission-tokens}

A lista de tokens de permissão pré-configurados está no capítulo [Referência](/pt/reference/permissions).

### Quem pode conceder uma permissão {#who-can-grant-a-permission}

Você pode conceder uma permissão em dois casos:

- Você é o proprietário do objeto que o token indica. Por exemplo, o proprietário de uma definição de ativo pode permitir que outra conta cunhe esse ativo, e o proprietário de uma conta pode permitir que outra conta altere os metadados dela.
- Você já tem o mesmo token. A maioria dos tokens pode ser repassada dessa forma.

Alguns tokens são mais restritos. Um consentimento de liquidação, por exemplo, só pode vir do proprietário do saldo. Os tokens mais poderosos, como `CanManagePeers`, `CanManageRoles` e `CanUpgradeExecutor`, só podem ser concedidos no bloco gênesis. A [referência](/pt/reference/permissions.md#who-can-grant-a-token) lista essas exceções.

O proprietário da definição pode autorizar o setor de folha de pagamento a emitir para um único destinatário. Teste a rejeição de um segundo destinatário e confira se há permissões mais amplas concedidas por funções. Se até o proprietário precisar de aprovação, a política do executor deve cobrir todos os caminhos de emissão.

```rust
use iroha_data_model::isi::Grant;
use iroha_executor_data_model::permission::asset::CanMintAssetToAccount;

let grant = Grant::account_permission(
    CanMintAssetToAccount {
        asset_definition: points_id,
        account: beneficiary_id,
    },
    payroll_id,
);
```

## Grupos de permissões (papéis) {#permission-groups-roles}

Um conjunto de permissões é chamado de **papel**. Assim como os tokens de permissão, os papéis podem ser concedidos com a instrução `Grant` e revogados com a instrução `Revoke`.

Antes de conceder um papel a uma conta, é preciso registrar o papel.

Os papéis são úteis quando várias contas devem receber o mesmo conjunto de permissões. Registre o papel uma vez, conceda permissões ao papel e depois conceda ou revogue o papel para contas individuais.

Estas regras se aplicam aos papéis:

| Ação | Do que o signatário precisa |
| --- | --- |
| Registrar um papel | `CanManageRoles` e o direito de conceder todas as permissões do papel |
| Cancelar o registro de um papel | `CanManageRoles` |
| Conceder ou revogar um papel | O próprio papel e o direito de conceder todas as permissões dele |
| Adicionar ou remover uma permissão de um papel | O próprio papel e o direito de conceder essa permissão |

### Registrar um novo papel {#register-a-new-role}

Vamos registrar um novo papel que, quando concedido, dará a outra conta acesso aos [metadados](/pt/blockchain/metadata.md) da conta de Mouse. Mouse tem `CanManageRoles` e assina a instrução. O segundo argumento de `Role::new` é a primeira conta a receber o papel:

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
client.submit(
    Register::role(role),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### Conceder um papel {#grant-a-role}

Depois que o papel for registrado, Mouse poderá concedê-lo a Alice:

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

Nos dois exemplos, `client` é um `Client` do SDK para Rust configurado com a conta de Mouse. O [guia de Rust](/pt/guide/tutorials/rust.md) mostra como criar um.

## Validadores de permissões {#permission-validators}

As permissões existem para que somente as contas com o token de permissão exigido possam executar uma ação protegida. O executor padrão verifica as permissões antes de executar uma instrução ou uma consulta.

Os tokens padrão estão agrupados por área do livro-razão:

- gerenciamento de nós
- domínios e contas
- ativos, NFTs e escrows
- gatilhos
- papéis e permissões
- executor e ambiente de execução, provas, pontes e módulos SORA Nexus

A lista exata de tokens, extraída do código-fonte, está na [referência de tokens de permissão](/pt/reference/permissions.md).

### Validadores do ambiente de execução {#runtime-validators}

As verificações de permissão são aplicadas pelo executor ativo. O executor padrão fornece os validadores de permissões e as definições de tokens incorporados, e uma rede pode mudar a política atualizando o executor que usa.

O executor permite uma operação ou a nega informando o motivo. Se uma instrução de uma transação for negada, toda a transação será rejeitada e nenhuma de suas mudanças será aplicada.

O executor padrão admite somente as instruções que conhece. A [referência de instruções](/pt/reference/instructions.md#availability) mostra quais instruções precisam de um executor diferente.

[Executor e política de permissões](/pt/blockchain/executor.md) explica quando basta uma concessão, quando você precisa de um novo executor e como revisar a mudança.

## Consultas disponíveis {#supported-queries}

Os tokens de permissão e os papéis podem ser consultados.

Consultas de papéis:

- [`FindRoles`](/pt/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/pt/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/pt/reference/queries.md#accounts-and-permissions)

Consultas de tokens de permissão:

- [`FindPermissionsByAccountId`](/pt/reference/queries.md#accounts-and-permissions)
