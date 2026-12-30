---
translation_locale: pt
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Instruções Especiais do Iroha {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

Quando falamos sobre [como o Iroha funciona](/pt/blockchain/iroha-explained), dissemos que as Instruções Especiais do Iroha (ISIs) mudam o estado mundial. Os contratos inteligentes o mudam por meio das mesmas instruções. Se você leu os guias específicos de cada linguagem neste tutorial, já viu algumas instruções: `Register<Account>` e `Mint<Quantity, Asset>`.

Esta página explica as instruções que a maioria das aplicações usa. A [referência de instruções](/pt/reference/instructions.md) lista todas as instruções e informa quais delas uma rede aceita por padrão.

| Instrução | Descrição |
| --------------------------------------------------------- | ------------------------------------------------ |
| [Registrar e cancelar o registro](#un-register) | Dar um ID a uma nova entidade na blockchain. |
| [Mint/Burn](#mint-burn) | Cunhar/queimar ativos numéricos ou repetições de gatilhos. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | Atualizar os metadados de objetos da blockchain. |
| [SetParameter](#setparameter) | Definir um parâmetro de toda a cadeia. |
| [Grant/Revoke](#grant-revoke) | Conceder ou remover permissões e papéis. |
| [Transfer](#transfer) | Transferir propriedade ou valor de ativos. |
| [Escrow nativo e bloqueios de ativos](#native-escrow-and-asset-locks) | Bloquear ativos numéricos na custódia do protocolo. |
| [Instruções financeiras](#financial-instructions) | Liquidar negociações, gerenciar títulos de dívida e repos, definir limites. |
| [Liquidação privada atômica](#atomic-private-settlement) | Governar pools confidenciais e pacotes atômicos. |
| [ExecuteTrigger](#executetrigger) | Executar gatilhos. |
| [Log/Custom/Upgrade](#other-instructions) | Registrar em log, estender ou atualizar o comportamento do ambiente de execução. |

Vamos começar com um resumo das Instruções Especiais do Iroha: para quais objetos cada instrução pode ser chamada e quais instruções estão disponíveis para cada objeto.

## Resumo {#summary}

Para cada instrução, há uma lista de objetos sobre os quais ela pode ser executada. Por exemplo, as variantes de transferência abrangem objetos do livro-razão que podem ter proprietário e ativos numéricos, enquanto a cunhagem abrange ativos numéricos e repetições de gatilhos.

Algumas instruções exigem que um destino seja especificado. Por exemplo, ao transferir ativos, você sempre precisa especificar para qual conta os está transferindo. Por outro lado, ao registrar algo, você só precisa do objeto que quer registrar.

| Instrução | Objetos | Destino |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | configuração comum de domínios, aliases de espaços de dados e aliases de contas | |
| [Registrar e cancelar o registro](#un-register) | contas, definições de ativos, NFTs, papéis, gatilhos, nós; remoção de domínios | |
| [Mint/Burn](#mint-burn) | ativos numéricos, repetições de gatilhos | contas ou gatilhos |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | objetos que têm [metadados](./metadata.md): domínios, contas, definições de ativos, NFTs, RWAs, gatilhos | |
| [SetParameter](#setparameter) | parâmetros da cadeia | |
| [Grant/Revoke](#grant-revoke) | [papéis, tokens de permissão](/pt/blockchain/permissions.md) | contas ou papéis |
| [Transfer](#transfer) | domínios, definições de ativos, ativos numéricos, NFTs | contas |
| [Escrow nativo e bloqueios de ativos](#native-escrow-and-asset-locks) | escrows de ativos numéricos, bloqueios de ativos, escrows condicionais | compradores, destinos ou divisões de disputas |
| [Instruções financeiras](#financial-instructions) | partes de liquidações, títulos de dívida, acordos de recompra, controles de transferência de ativos | contas |
| [Liquidação privada atômica](#atomic-private-settlement) | pools confidenciais restritos a uma rota, rotações de política, pacotes finalizados e marcadores de pacotes abortados | |
| [ExecuteTrigger](#executetrigger) | gatilhos | |
| [Log/Custom/Upgrade](#other-instructions) | logs, cargas úteis específicas do executor, atualizações do executor | |

Há também outra maneira de ver as ISI, a partir do objeto do livro-razão que elas afetam:

| Destino | Instruções |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Conta | registrar contas ou cancelar o registro delas, receber ativos, atualizar metadados da conta, conceder/revogar permissões e papéis |
| Domínio | garantir a configuração do domínio, cancelar o registro de domínios, transferir a propriedade do domínio, atualizar metadados do domínio |
| Definição de ativo | registrar definições ou cancelar o registro delas, transferir a propriedade, atualizar metadados |
| Ativo | cunhar/queimar uma quantidade numérica, transferir uma quantidade numérica |
| Escrow | abrir, aceitar, marcar pagamento como enviado, liberar, cancelar, disputar, resolver, atestar, sacar ou expirar registros de custódia nativos |
| NFT | registrar NFTs ou cancelar o registro deles, transferir a propriedade, atualizar metadados |
| RWA | registrar lotes, transferir quantidade, reter/liberar, congelar/descongelar, resgatar, mesclar, atualizar metadados e controles |
| Gatilho | registrar ou cancelar o registro, cunhar/queimar repetições do gatilho, executar o gatilho, atualizar metadados do gatilho |
| Mundo | registrar nós e papéis ou cancelar o registro deles, definir parâmetros, atualizar o executor |

## Exemplos com a CLI {#cli-examples}

Os exemplos desta página usam o binário `iroha` e a configuração de cliente de uma [rede local](/pt/get-started/launch-iroha.md):

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

Todo comando que envia uma transação precisa de `--fee-payer`. O valor `authority` significa que a conta que assina paga a taxa. Substitua os marcadores abaixo por valores da sua rede:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

Para executar os exemplos na rede pública de testes Taira, use uma configuração de cliente da Taira e obtenha primeiro XOR da rede de testes. Consulte [Obter XOR da rede de testes na Taira](/pt/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

## EnsureAlias {#ensurealias}

`EnsureAlias` cria domínios e seus arrendamentos no Sora Name Service (SNS). Ela vincula de forma declarativa o espaço de dados exato, o proprietário, o prazo do arrendamento e a proteção da cotação e, em seguida, cria ou repara atomicamente todo o estado necessário. Use o endpoint autenticado `POST /v1/aliases/setup/plan` ou o fluxo de trabalho equivalente da CLI:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

A intenção e o plano não contêm segredos, mas a etapa de aplicação assina e envia uma transação comum com a conta configurada. Um plano está vinculado à sua rede, autoridade, âncora de estado atual e prazo; nunca o reutilize em outra rede.

## Registrar e cancelar o registro {#un-register}

As instruções de registro e de cancelamento do registro são usadas para dar um ID a uma nova entidade na blockchain.

Tudo o que pode ser registrado é ao mesmo tempo `Registrable` e `Identifiable`, mas nem tudo o que é `Identifiable` é `Registrable`. A maioria das coisas é registrada diretamente, mas em alguns casos a representação na blockchain tem bem mais dados. Por motivos de segurança e desempenho, usamos construtores para essas estruturas de dados (por exemplo, `NewAccount`), e o registro de nós tem uma instrução dedicada de prova de posse. Em geral, tudo o que pode ser registrado também pode ter o registro cancelado, mas essa regra não é absoluta.

Você pode registrar contas, definições de ativos, NFTs, nós, papéis e gatilhos. A configuração de domínios usa `EnsureAlias`; a carga útil bruta `Register::Domain` é reservada para o gênesis e a inicialização. O registro de nós usa `RegisterPeerWithPop`, que contém uma prova de posse da chave do nó. Consulte nossas [convenções de nomenclatura](/pt/reference/naming.md) para conhecer as restrições aplicadas aos nomes das entidades.

Os lotes de RWA são criados pela instrução dedicada `RegisterRwa`. Não existe uma instrução `UnregisterRwa`; use `RedeemRwa` para desativar a quantidade representada. O executor padrão rejeita as instruções de RWA, portanto a rede precisa instalar um executor que as admita. Consulte [Ativos do mundo real](/pt/blockchain/rwas.md).

::: info

Qualquer conta registrada pode registrar outra conta. O Iroha também pode criar uma conta quando ela recebe um ativo pela primeira vez. A política de admissão de contas da rede decide se isso acontece, quantas contas uma transação pode criar e qual taxa se aplica. Consulte [Contas](/pt/blockchain/accounts.md).

:::

::: info

Para adicionar um nó que não fazia parte do conjunto original de nós confiáveis, registre-o.

:::

Use um guia específico da linguagem para registrar objetos da blockchain:

| Linguagem | Guia |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | Use a [Iroha CLI](/pt/get-started/operate-iroha-via-cli.md) para configurar domínios e registrar contas e ativos. |
| Rust | Use o [tutorial de Rust](/pt/guide/tutorials/rust.md). |
| Kotlin/Java | Use o [tutorial de Kotlin/Java](/pt/guide/tutorials/kotlin-java.md). |
| Python | Use o [tutorial de Python](/pt/guide/tutorials/python.md). |
| JavaScript/TypeScript | Use o [tutorial de JavaScript/TypeScript](/pt/guide/tutorials/javascript.md). |

Planeje e aplique a configuração comum de um domínio e depois cancele o registro dele quando não for mais necessário:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

Registre contas e cancele o registro delas. Para cancelar o registro de `BOB`, o signatário precisa de `CanUnregisterAccount` para essa conta, permissão que `BOB` pode conceder; consulte [Registro e permissões](/pt/blockchain/accounts.md#registration-and-permissions):

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

Registre definições de ativos e cancele o registro delas. Somente o proprietário do domínio pode registrar uma definição nele:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

Registre NFTs e cancele o registro deles. O registro de um NFT lê o conteúdo JSON da entrada padrão:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

Registre papéis e cancele o registro deles:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

Registre gatilhos e cancele o registro deles. O registro de um gatilho precisa de bytecode compilado da IVM ou de uma lista serializada de instruções. Este exemplo monta uma instrução `Log` com a CLI e a encaminha por pipe para o registro do gatilho. O gatilho dispara a cada hora, 24 vezes:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

Registre nós e cancele o registro deles. O signatário precisa de `CanManagePeers`, que só o gênesis pode conceder; uma rede local gerada não a inclui. Se ainda não tiver a chave BLS e a PoP, gere-as com o `kagami`:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## Cunhar e queimar {#mint-burn}

A cunhagem e a queima podem se referir a ativos numéricos e a gatilhos com número limitado de repetições. A definição de ativo determina quantas vezes seu ativo pode ser cunhado: sem limite, uma vez, um número fixo de vezes ou nenhuma.

O proprietário da definição de ativo pode cunhar para qualquer conta, assim como uma conta que tenha uma [permissão de cunhagem](/pt/reference/permissions.md). A conta que tem o saldo, o proprietário da definição ou uma conta com permissão de queima pode queimá-lo. As quantidades de ativos não são negativas, portanto você nunca pode ter `$-1.0` de um ativo nem queimar um valor negativo e obter uma cunhagem.

Use um guia específico da linguagem para cunhar ativos na blockchain:

- [CLI](/pt/get-started/operate-iroha-via-cli.md)
- [Rust](/pt/guide/tutorials/rust.md)
- [Kotlin/Java](/pt/guide/tutorials/kotlin-java.md)
- [Python](/pt/guide/tutorials/python.md)
- [JavaScript/TypeScript](/pt/guide/tutorials/javascript.md)

Veja exemplos de queima de ativos:

- [CLI](/pt/get-started/operate-iroha-via-cli.md)
- [Rust](/pt/guide/tutorials/rust.md)

Cunhe e queime ativos numéricos:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

Cunhe e queime repetições de gatilhos:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## Transferir {#transfer}

As transferências movem propriedade ou valor entre contas. As variantes genéricas de transferência abrangem domínios, definições de ativos, ativos numéricos e NFTs. A movimentação de quantidades de RWA usa as instruções dedicadas `TransferRwa` e `ForceTransferRwa`, descritas em [Ativos do mundo real](/pt/blockchain/rwas.md).

Uma conta pode transferir seus próprios saldos. Para mover um saldo que pertence a outra conta, ela precisa de uma [permissão de transferência](/pt/reference/permissions.md). Veja um exemplo de como transferir ativos com a [CLI](/pt/get-started/operate-iroha-via-cli.md) ou com [Rust](/pt/guide/tutorials/rust.md).

Transfira ativos numéricos:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

Transfira a propriedade de um domínio, de uma definição de ativo e de um NFT:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## Escrow nativo e bloqueios de ativos {#native-escrow-and-asset-locks}

As instruções de escrow nativo bloqueiam ativos numéricos em uma custódia do protocolo gerenciada pelo livro-razão. Elas são usadas para liquidações no estilo de mercado, bloqueios genéricos de ativos e pagamentos condicionais.

O escrow de mercado usa `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute` e `ResolveEscrowDispute`. Os bloqueios genéricos de ativos usam `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock` e `ExpireAssetLock`. O escrow condicional usa `OpenConditionalEscrow`, `AttestEscrowCondition` e `ExpireConditionalEscrow`.

A CLI não tem comandos tipados para essas ISIs. Use os construtores tipados do SDK ou cargas úteis de instruções serializadas e consulte [Escrow nativo de ativos](/pt/blockchain/escrow.md) para ver detalhes do ciclo de vida, permissões, consultas, eventos e exemplos em Rust.

## Instruções financeiras {#financial-instructions}

O Iroha tem instruções nativas para fluxos de trabalho financeiros comuns:

- `DvpIsi`, `PvpIsi` e `SettleAtomic` trocam vários saldos em uma única etapa: ou todas as partes da liquidação são movidas, ou nenhuma é.
- `RepoIsi` e suas instruções complementares abrem, verificam e encerram acordos de recompra.
- `RegisterBond` e suas instruções complementares emitem um título de dívida e pagam seus cupons e seu resgate.
- `SetAssetTransferAvailability`, `SetAssetTransferControl` e `SetAssetHoldingLimit` permitem que o emissor de um ativo pause as transferências de uma conta, limite o valor que ela envia por dia, semana ou mês ou limite seu saldo.

Consulte [Instrumentos financeiros](/pt/blockchain/financial-instruments.md) para ver o ciclo de vida e a autorização de cada um.

## Liquidação privada atômica {#atomic-private-settlement}

A família governada de instruções de liquidação privada atômica é separada do Native AMX transparente. `ActivatePrivateSettlementPoolV1` estabelece um pool confidencial restrito a uma rota a partir de uma projeção de governança com dados ocultados e de compromissos de origem canônicos. `RegisterAtomicPrivateSettlementPrepareV1` bloqueia o estado que um pacote preparado usa, antes que os comitês votem para confirmá-lo. `FinalizeAtomicPrivateSettlementV1` aplica atomicamente um pacote completo certificado pelos comitês, enquanto `AbortAtomicPrivateSettlementV1` publica apenas o marcador terminal público autorizado pelo patrocinador.

`RotatePrivateSettlementPoolPolicyV1` é restrita à governança de privacidade. Ela exige o digest de governança atual exato, preserva a rota, o pool, o compromisso de vínculo do ativo, a fronteira do estado, os conjuntos de repetição e os recibos finalizados, avança a revisão pública em uma unidade e usa uma época de chave de auditor mais recente. A rotação é ativada na altura em que é incluída e não pode compartilhar essa altura com um recibo da mesma rota/pool. A linhagem pública de revisões mantém os recibos finalizados antes da rotação válidos após reinicializações, e uma repetição exata de um recibo desse tipo é rejeitada sem alterar o estado. Uma rotação é recusada enquanto houver um pacote preparado registrado no pool. Os operadores devem guardar as chaves de descriptografia antigas para as cápsulas armazenadas, ou governar e testar o reencapsulamento das cápsulas, antes de destruí-las.

O caminho não faz nada até que a governança ative um pool de liquidação em cada espaço de dados e não está qualificado para produção. Consulte [Executar uma liquidação privada atômica entre espaços de dados](/pt/get-started/atomic-private-settlement) para conhecer os requisitos de configuração, autoridade, auditoria, recuperação e lançamento.

## Conceder e revogar {#grant-revoke}

As instruções de concessão e de revogação são usadas para as [permissões e os papéis](permissions.md) das contas.

`Grant` dá a uma conta uma única permissão ou um grupo de permissões (um "papel"). A concessão permanece em vigor até que uma instrução `Revoke` a remova ou até que o registro do objeto indicado pela permissão seja cancelado. Conceda permissões com cuidado.

Conceda um papel a uma conta e revogue-o:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

Conceda e revogue tokens de permissão. Os comandos de permissão leem um objeto de permissão da entrada padrão:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

Conceda e revogue permissões em um papel:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

Estas instruções atualizam os [metadados](/pt/blockchain/metadata.md) de um objeto. Use `SetKeyValue` para inserir ou substituir uma entrada de metadados e `RemoveKeyValue` para excluir uma.

Os comandos `set` de metadados leem o valor JSON da entrada padrão:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

O mesmo padrão está disponível para contas, definições de ativos, NFTs, RWAs e gatilhos:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` altera os parâmetros de toda a cadeia expostos pelo modelo de dados e pelo executor ativos.

Defina um parâmetro passando um único objeto JSON de parâmetro na entrada padrão. O objeto indica o grupo de parâmetros e um parâmetro dele. Este exemplo limita um bloco a 512 transações:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

Esta instrução é usada para executar [gatilhos](./triggers.md).

Somente um gatilho por chamada, que tem um filtro `ExecuteTrigger`, pode ser executado dessa forma. Você pode passar um objeto JSON como argumentos:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## Outras instruções {#other-instructions}

O Iroha também expõe instruções de nível mais baixo para a integração com o ambiente de execução e com o executor:

- `Log`: emite uma entrada de log durante a execução
- `CustomInstruction`: transporta cargas úteis JSON específicas do executor. O executor padrão aceita apenas suas próprias cargas úteis de multisig.
- `Upgrade`: instala um [executor](/pt/blockchain/permissions.md#runtime-validators) compilado para bytecode da IVM. A conta precisa de `CanUpgradeExecutor`.

Envie uma instrução `Log` com o utilitário de ping:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

Envie uma instrução personalizada para um executor que você instalou na forma de um `InstructionBox` serializado. O formato da carga útil é específico do executor, portanto gere a instrução com o SDK correspondente ou com as ferramentas do executor:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

Atualize o executor a partir de um arquivo de bytecode compilado da IVM:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
