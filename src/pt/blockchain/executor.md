---
translation_locale: pt
translation_source: /blockchain/executor.md
translation_source_hash: e7bcad33772d6aa1efdb225a6a09b69c5affed858f621e28ca5d9b6a6b433c3e
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Executor e política de permissões {#executor-and-permission-policy}

O executor decide o que cada conta pode fazer. Ele verifica cada instrução de uma transação, e cada consulta, antes que o livro-razão a execute. Se uma única instrução for rejeitada, a transação inteira será rejeitada.

Esta página mostra como funciona uma operação protegida, como escolher entre uma concessão e um novo executor e o que revisar antes de substituir o executor. Para conhecer o modelo de permissões em si, leia antes [Permissões](/pt/blockchain/permissions.md).

## Como funciona uma operação protegida {#how-a-protected-operation-works}

Suponha que Bob queira alterar os metadados da conta de Alice:

1. Bob assina uma transação com uma instrução `SetKeyValue` para a conta de Alice.
2. O executor vê que Bob não é o proprietário da conta. Ele procura a permissão `CanModifyAccountMetadata` com a conta de Alice na carga útil.
3. Bob não a tem, nem diretamente nem por meio de um papel. O executor rejeita a transação, e nada muda.
4. Alice assina uma instrução `Grant` que concede essa permissão a Bob. Ela pode fazer isso porque é a proprietária do objeto que a permissão indica.
5. Bob envia sua transação novamente. O executor encontra a permissão e permite a transação.
6. Alice pode retirar a permissão com `Revoke` a qualquer momento.

Nenhuma etapa mudou o executor. Alice mudou apenas quem tem uma permissão. A receita [Permissões e papéis](/pt/cookbook/permissions-and-roles.md) executa essas etapas com a CLI e com Rust.

## Escolher a menor mudança {#choose-the-smallest-change}

Comece pelo topo desta tabela e pare na primeira linha que atenda à sua necessidade:

| Você quer | Use | Quem decide |
| --- | --- | --- |
| Permitir que uma conta faça mais uma coisa | `Grant` com um token de permissão | O proprietário do objeto ou um detentor do token |
| Dar o mesmo acesso a várias contas | Um [papel](/pt/blockchain/permissions.md#permission-groups-roles) | Um detentor de `CanManageRoles` |
| Exigir várias pessoas para uma ação | Uma [conta multisig](/pt/cookbook/multisig.md) que tenha a permissão | Os membros, por quórum |
| Adicionar sua própria regra à sua própria aplicação | Um [contrato](#let-a-contract-manage-access) com sua própria permissão | O proprietário do contrato |
| Definir um limite para um ativo | Uma [política do ativo](/pt/blockchain/assets.md) | O proprietário da definição de ativo |
| Mudar o que a rede inteira permite | [Um novo executor](#replace-the-executor) | Um detentor de `CanUpgradeExecutor` |

Uma concessão basta quando a regra já existe e só a lista de contas muda. Um contrato basta quando a regra é nova, mas se aplica somente às chamadas desse contrato. Você só precisa de um novo executor quando a rede deve recusar ou permitir instruções de outra forma para todos.

## Deixar um contrato gerenciar o acesso {#let-a-contract-manage-access}

Um contrato pode definir suas próprias permissões e concedê-las. Neste exemplo, qualquer pessoa pode se associar a um clube, mas somente os membros podem entrar:

<<< @/public/examples/contracts/club.ko{kotodama}

Duas contas atuam aqui, e cada uma precisa do seu próprio direito:

- **O chamador.** `authorize(Member)` faz a rede verificar se o chamador tem a permissão `Member` do contrato. Sem ela, a função não é executada.
- **O contrato.** As mudanças no livro-razão são feitas pela conta do próprio contrato, não pelo chamador. Para conceder `Member`, a própria conta do contrato deve ter `Member`. O proprietário do contrato concede essa permissão a ela uma vez, depois da implantação.

`Member` é válida somente para este contrato. Ela não dá acesso a ativos, contas ou outros contratos, portanto um erro no contrato não pode enfraquecer as regras da rede. Para a concessão em si, consulte [Contratos inteligentes](/pt/blockchain/smart-contracts.md).

## Substituir o executor {#replace-the-executor}

Uma rede começa com o executor incorporado. Ele faz parte do `iroha3d` e verifica cada instrução com base nos [tokens de permissão](/pt/reference/permissions.md). No gênesis, `"executor": null` o seleciona.

Um executor próprio é um programa para a Iroha Virtual Machine (IVM). Ele pode estar no gênesis, ou uma conta com `CanUpgradeExecutor` pode instalá-lo mais tarde com a instrução `Upgrade`.

::: danger Seu programa substitui as verificações de permissão incorporadas

Depois de uma atualização, o nó pergunta somente ao seu programa se uma instrução é permitida. As verificações incorporadas de `CanTransferAsset`, `CanModifyAccountMetadata` e da maioria dos outros tokens deixam de ser executadas. Um programa que sempre responde "sim" permite que qualquer conta faça quase tudo, inclusive mover os ativos de outras pessoas.

O arquivo `defaults/executor.to` do repositório do Iroha é um programa desse tipo. Ele existe para testes. Nunca o instale em uma rede que contenha ativos de valor.

:::

Algumas regras fazem parte do nó e continuam ativas com qualquer executor:

- as regras de propriedade dos escrows e dos bloqueios de ativos
- a autorização das implantações de contratos e das permissões de contrato
- as verificações de privacidade dos aliases de conta e das consultas protegidas. Seu programa pode recusar mais consultas, mas não pode permitir uma consulta que o nó recusa

### O que o programa recebe {#what-the-program-receives}

O nó executa um único programa para três finalidades: verificar uma instrução, verificar uma consulta e instalar o próprio programa.

| Finalidade | Entrada | Resultado esperado |
| --- | --- | --- |
| Verificar uma instrução | O signatário, o cabeçalho do bloco mais recente, a instrução | Permitida, ou recusada com um motivo |
| Verificar uma consulta | O signatário, o cabeçalho do bloco mais recente, a consulta | Permitida, ou recusada com um motivo |
| Instalação | O signatário, o cabeçalho do bloco atual | Um novo modelo de dados opcional, ou recusada |

O programa não tem acesso ao livro-razão. Ele não pode ler saldos, papéis nem as permissões de uma conta. Portanto, não pode verificar tokens de permissão como o executor incorporado faz. Ele é adequado para regras que dependem somente do signatário e do conteúdo da instrução, como "somente estas contas podem registrar ativos".

O programa também deve respeitar os [limites do executor](/pt/reference/genesis.md) definidos na cadeia: `fuel`, `memory` e `execution_depth`. Um programa que usa combustível demais recusa a instrução com `TooComplex`.

::: info Estado atual das ferramentas

O Iroha ainda não tem um compilador nem um SDK para executores completos. O Kotodama cria contratos, não executores. Você precisa produzir por conta própria o bytecode da IVM e suas entradas e saídas em Norito. Por isso, a maioria das redes deve manter o executor incorporado e usar contratos para suas próprias regras.

:::

### Instalar o programa {#install-it}

Examine primeiro as permissões, os parâmetros e as instruções atuais:

```bash
iroha --config ./localnet/client.toml ops executor data-model
```

Depois, instale o novo programa com uma conta que tenha `CanUpgradeExecutor`:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./executor.to
```

Este comando não espera o resultado. Ele termina sem erro mesmo que a rede recuse a atualização. Verifique o resultado com o hash que ele exibe:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
iroha --config ./localnet/client.toml tx get --hash '<HASH>'
```

`tx status` mostra `Applied` depois de uma atualização bem-sucedida e `Rejected` depois de uma recusada. `tx get` também exibe o motivo.

A atualização é uma única transação. Se a instalação falhar, o executor antigo continuará ativo. A rede recusa a atualização nestes casos:

- O signatário não tem `CanUpgradeExecutor`. Essa permissão só pode ser concedida no gênesis, portanto decida quem a recebe antes de criar a rede.
- Um escrow, um bloqueio de ativos ou um compromisso semelhante ainda está em aberto. Ele deve terminar sob as regras que suas partes aceitaram.
- O bytecode é inválido, usa recursos demais ou recusa a própria instalação.

### Riscos {#risks}

| Risco | O que fazer |
| --- | --- |
| O novo programa permite demais | Teste todos os tipos de instrução com uma conta que não tenha nenhum direito |
| O novo programa recusa demais, inclusive o próximo `Upgrade` | Teste uma segunda atualização em uma rede de testes. Se ninguém puder atualizar, você não poderá corrigir as regras na cadeia |
| As aplicações param porque uma instrução ou um token mudou | Compare o modelo de dados de antes e de depois e avise as equipes das aplicações |
| Uma única chave roubada muda as regras da rede | Conceda `CanUpgradeExecutor` somente a uma conta multisig |
| Os validadores discordam sobre um resultado | O programa deve dar a mesma resposta em todos os nós. Nunca dependa do horário local nem de valores aleatórios |

Não há nenhuma instrução para voltar ao executor incorporado. Trate a atualização como uma mudança que você não pode desfazer.

## Revisar uma mudança de política {#review-a-policy-change}

Use a mesma revisão para um novo papel, uma permissão de contrato e um novo executor:

1. **Escreva a regra em uma frase.** Indique a conta, a operação e o objeto.
2. **Escolha a menor mudança** na tabela acima.
3. **Peça a outra pessoa que a revise.** Quem revisa recebe o código-fonte, não apenas o bytecode, compila-o novamente e compara os hashes.
4. **Teste os dois casos em uma [rede local](/pt/get-started/launch-iroha.md).** Mostre que a conta prevista consegue realizar a operação e que outra conta é recusada. Teste também as operações que já existiam.
5. **Aprove-a com vários signatários.** Registre o hash que eles aprovaram.
6. **Leia o resultado na cadeia** depois da mudança e repita o teste da etapa 4 com uma conta que deva ser recusada.
7. **Acompanhe os eventos.** Inscreva-se nos [eventos do executor, dos papéis e das permissões](/pt/blockchain/filters.md) para que ninguém possa mudar a política sem ser notado.

## Páginas relacionadas {#related-pages}

- [Permissões](/pt/blockchain/permissions.md) — tokens, papéis e quem pode concedê-los
- [Referência de tokens de permissão](/pt/reference/permissions.md) — todos os tokens e suas cargas úteis
- [Referência de instruções](/pt/reference/instructions.md#availability) — quais instruções o executor incorporado permite
- [Governança](/pt/blockchain/governance.md) — como uma rede aprova mudanças
- [Permissões e papéis](/pt/cookbook/permissions-and-roles.md) — uma receita com comandos
