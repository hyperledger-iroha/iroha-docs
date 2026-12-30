---
translation_locale: pt
translation_source: /guide/configure/modes.md
translation_source_hash: 2bb65481ee6ad963026f24e24e51df0a7f68323b29b3ee4286827066dff1752f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Blockchains públicas e privadas {#public-and-private-blockchains}

O Iroha pode ser executado em várias configurações. Como administrador da sua própria rede, você decide qual executor e qual política de permissões determinam se uma transação é aceita.

Os perfis comuns são redes permissionadas _privadas_ e redes _públicas_ mais abertas. Ambos são configurados pelo estado do gênesis e pela política do executor, não por binários de nó separados.

A seguir, descrevemos as principais diferenças entre esses dois casos de uso.

## Permissões {#permissions}

Em uma blockchain _pública_, a maioria das contas tem o mesmo conjunto de permissões. Em uma blockchain _privada_, cada conta recebe apenas suas permissões explícitas.

::: info

Consulte a [seção dedicada às permissões](/pt/blockchain/permissions.md) para mais detalhes.

:::

## Nós {#peers}

Uma blockchain _pública_ geralmente opera no modo `npos`, em que eleições escolhem os validadores entre candidatos com stake. Uma blockchain _privada_ geralmente opera no modo `permissioned`, em que os validadores listados no gênesis permanecem fixos.

::: info

Consulte [Gerenciamento de nós](peer-management.md) para mais detalhes.

:::

## Registrar contas {#registering-accounts}

Dependendo de como você decidir configurar seu [bloco gênesis (`genesis.json`)](genesis.md), o processo de registro de uma conta pode seguir um de dois caminhos. Para entender o motivo, vamos falar primeiro sobre permissões.

O executor selecionado define quais verificações de permissão se aplicam. Você pode conceder os [tokens de permissão](/pt/blockchain/permissions.md) padrão no gênesis para formar uma rede privada, gerenciada por administradores, ou uma rede mais aberta. Depois que essas permissões estiverem ativas, o processo de registro de contas será diferente.

As políticas de registro públicas e privadas geralmente diferem:

- Uma política de registro _pública_ aceita registros de conta de qualquer usuário elegível[^1]. O executor padrão funciona assim: qualquer conta registrada que possa pagar a taxa de transação pode registrar outra conta.

- Uma política de registro _privada_ pode autorizar uma única conta ou um único contrato inteligente a enviar registros. Uma política personalizada pode limitar o registro a uma janela de tempo. Ela também pode exigir que quem envia gaste um token cuja oferta é fixa porque nenhuma autoridade tem permissão para cunhar mais.

Uma instrução `Register<Account>` sempre vem de uma conta que já existe. Para restringir quem pode enviá-la, instale um executor personalizado.

::: info

Os modos público e privado são escolhas de política do executor e do gênesis. Ambos usam o mesmo binário de nó. Revise o executor selecionado e as permissões do gênesis antes de operar uma rede aberta.

:::

Consulte a seção sobre [instruções](/pt/blockchain/instructions.md#un-register) para mais detalhes sobre as instruções `Register<Account>`.

[^1]: `Register<Account>` cria o estado do livro-razão para um `AccountId` canônico e sem domínio; o roteamento por domínio e os aliases são gerenciados separadamente.
