---
translation_locale: pt
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Permissões e papéis {#permissions-and-roles}

## Resultado {#outcome}

Permita que uma segunda conta atualize os metadados da sua conta, e nada mais. Você concederá diretamente uma permissão com escopo definido, comprovará a gravação delegada e revogará a permissão. Depois, colocará a mesma permissão em um papel reutilizável.

## Pré-requisitos {#prerequisites}

- Uma rede local gerada em [Iniciar o Iroha](/pt/get-started/launch-iroha.md), com `./localnet/client.toml`, e os binários `iroha` e `kagami`.
- `jq`.
- Para as etapas de papéis, um signatário que tenha `CanManageRoles`. O gênesis concede essa permissão; uma rede local gerada não inclui a concessão. Consulte [Configuração do gênesis](/pt/guide/configure/genesis.md).

A conta que você compartilha é a conta de cliente da rede. Crie a conta delegada e envie a ela algum XOR para as taxas. A transferência também registra a conta:

```bash
CONFIG=./localnet/client.toml
TARGET_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")"
TARGET_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$TARGET_KEY")"

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir ./localnet/permission-accounts --names delegate
DELEGATE_CONFIG=./localnet/permission-accounts/delegate.toml
DELEGATE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$DELEGATE_CONFIG")"
DELEGATE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$DELEGATE_KEY")"

iroha --config "$CONFIG" --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$TARGET_ACCOUNT" --to "$DELEGATE_ACCOUNT" --quantity 100
```

## Passos {#steps}

### 1. Conceder uma permissão com escopo em uma única conta {#_1-grant-a-permission-scoped-to-one-account}

Os tokens de permissão são objetos JSON tipados. Mantenha a conta dentro de `payload` como um ID I105; um alias não é válido nesse campo estrito.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

Uma conta controla os próprios metadados; portanto, ela pode conceder essa permissão a outra conta sem nenhum administrador.

### 2. Exercer a permissão delegada {#_2-exercise-the-delegated-permission}

Use o signatário e o saldo para taxas da conta delegada na gravação. Os valores JSON são lidos da entrada padrão.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. Colocar a permissão em um papel {#_3-put-the-permission-in-a-role}

Um papel é um conjunto nomeado de permissões. Use um quando várias contas precisarem do mesmo acesso. O signatário precisa de `CanManageRoles`. `ledger role register` cria um papel vazio e o atribui ao signatário; os comandos seguintes adicionam a permissão e atribuem o papel à conta delegada:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

O mesmo modelo está disponível para clientes Rust. Aqui, `client` é um `iroha::blocking::Client` que assina como `registrar_account`, que se torna o proprietário inicial do papel, assim como no fluxo da CLI. As três variáveis de conta já são valores `AccountId` analisados:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_executor_data_model::permission::account::CanModifyAccountMetadata;

let role_id: RoleId = "cookbook_metadata_editors".parse()?;
let role = Role::new(role_id.clone(), registrar_account).add_permission(
    CanModifyAccountMetadata {
        account: target_account.clone(),
    },
);

client.submit_all::<InstructionBox>(
    [
        Register::role(role).into(),
        Grant::account_role(role_id, delegate_account).into(),
    ],
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### 4. Revogar o acesso {#_4-revoke-the-access}

Permissões e papéis não expiram. Revogue-os quando o acesso não for mais necessário:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Pule o segundo comando se você não criou o papel.

## Verificar {#verify}

Após a etapa 2, leia a permissão e o valor exato gravado pela conta delegada:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

A lista de permissões deve conter `CanModifyAccountMetadata` com escopo em `TARGET_ACCOUNT`, e a leitura dos metadados deve retornar `"delegated"`.

Após a etapa 3, leia os dois lados da atribuição:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

Após a etapa 4, repita a gravação da etapa 2. A rede deve rejeitá-la.

## Solução de problemas {#troubleshooting}

- `Can't register role` significa que o signatário não tem `CanManageRoles`. Não substitua a permissão com escopo definido por outra mais ampla; peça a concessão ao operador da rede.
- Um erro que indica uma permissão enquanto você a concede significa que o signatário não controla o objeto na carga útil dela. Somente a conta-alvo, ou uma conta que já tenha a permissão, pode repassá-la.
- Um erro de análise da carga útil geralmente significa que `account` foi colocado ao lado de `payload`, que um alias foi fornecido em vez de um ID I105 ou que o valor JSON recebeu aspas duas vezes.
- Uma rejeição de taxa diz respeito ao signatário que envia essa etapa. Adicione fundos separadamente ao gerente e à conta delegada.
- Ler os papéis ou as permissões de outra conta exige `CanReadAccountData` para essa conta ou `CanReadAllLedgerData`.
- Para limpar, execute `account role revoke`, depois `ledger role permission revoke` e, finalmente, `ledger role unregister`; cada um é uma gravação separada e deve incluir `--fee-payer authority`.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Testes de integração de papéis no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [Testes de integração de permissões no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [Modelo de dados das permissões incorporadas no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [Permissões e papéis](/pt/blockchain/permissions.md)
- [Referência de tokens de permissão](/pt/reference/permissions.md)
- [Metadados](./metadata.md)
