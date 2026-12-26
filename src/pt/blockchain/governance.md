---
translation_locale: pt
translation_source: /blockchain/governance.md
translation_source_hash: 551988642c78fe80b3a3043b161244e9d4433d05db5258d7a66195a315e93996
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Governança e atualizações do ambiente de execução {#governance-and-runtime-upgrades}

A governança é a forma como uma rede Iroha muda suas próprias regras: seus parâmetros, seus contratos implantados, seus validadores e as definições do ambiente de execução que executam transações. Cada mudança é uma transação assinada comum que o livro-razão verifica e registra. Esta página explica quem pode fazer cada tipo de mudança e como enviar, acompanhar e se preparar para uma.

O Iroha tem dois modelos. O que se aplica depende do modo de consenso no bloco gênesis assinado:

| Rede | Quem decide | Ferramenta principal |
| --- | --- | --- |
| Prova de participação nomeada (NPoS), como a SORA Nexus | Parlamento SORA: grupos de cidadãos sorteados aleatoriamente | Propostas tipadas e tentativas do Parlamento |
| Permissionada, como uma rede hospedada por você | As contas em que o gênesis confia | Tokens de permissão, papéis e contas multisig |

O Parlamento precisa do beacon aleatório que somente o consenso NPoS produz. Uma rede permissionada rejeita uma tentativa do Parlamento quando alguém tenta criá-la. Se você opera sua própria rede permissionada, comece por [Governar uma rede permissionada](#governing-a-permissioned-network).

::: warning Situação da versão

O processo do Parlamento descrito nesta página está implementado e pode ser exercitado em uma rede de testes. Suas votações privadas não estão qualificadas para decisões vinculantes em uma rede principal de produção, e nenhuma votação do Parlamento disponível nesta versão pode aprovar a implantação de um contrato.

:::

## Parlamento SORA {#sora-parliament}

O Parlamento SORA decide por sorteio: em vez de eleger representantes, o livro-razão sorteia pequenos grupos de cidadãos para cada decisão. Vários órgãos analisam uma proposta em uma ordem fixa. Em seguida, um júri vota de forma privada. Se ele aprovar, o livro-razão aplica exatamente a mudança que foi proposta. Ninguém assina uma transação separada para colocá-la em vigor.

### Cidadãos {#citizens}

Um cidadão é uma conta que depositou o ativo de governança como caução. Somente cidadãos podem ser sorteados para um órgão do Parlamento, e a maioria das propostas precisa ter como autor um cidadão com caução.

- `RegisterCitizen { owner, amount }` coloca em caução os fundos do proprietário. O proprietário deve assinar, e o valor deve atingir `gov.citizenship_bond_amount`. Uma chamada posterior pode aumentar a caução, mas não reduzi-la.
- `UnregisterCitizen` devolve a caução e encerra a cidadania. O livro-razão recusa a operação enquanto uma tentativa ou votação ativa ainda precisar desse cidadão.

Uma caução maior não melhora as chances de ser sorteado nem aumenta o peso do voto. O registro comporta no máximo 65.536 cidadãos.

### Propostas {#proposals}

Cada proposta tem um destes tipos. O tipo decide quais órgãos devem analisá-la.

| Proposta | O que ela muda | Quem pode enviá-la |
| --- | --- | --- |
| Implantação de contrato | Implanta um artefato de contrato exato | Quem tem `CanProposeContractDeployment` para esse endereço de contrato |
| Ciclo de vida de contrato | Ativa, desativa ou transfere um contrato governado | O proprietário do contrato, ou um cidadão com caução quando o Parlamento é proprietário do contrato ou detém o controle delegado |
| Suspensão emergencial de contrato | Interrompe um contrato por 1 a 3.600 blocos | Cidadão com caução |
| Atualização do ambiente de execução | Agenda ou cancela um [conjunto de mudanças do ambiente de execução](#live-runtime-upgrades) | Quem tem `CanProposeRuntimeChangeSet` |
| Rota SCCP | Altera uma rota entre cadeias | Cidadão com caução, ou quem tem `CanProposeSccpRouteGovernance` |
| Política de taxas de validação | Define a tabela de taxas de pagamento da rede | Cidadão com caução |
| Distribuição das taxas de validação | Define como as taxas coletadas se tornam recompensas dos validadores | Cidadão com caução |
| Provedor SoraFS | Altera a autoridade de um provedor de armazenamento | Cidadão com caução |
| Gatilho de dados global | Concede permissão para um gatilho de dados em toda a rede | Cidadão com caução |

Uma suspensão emergencial também exige uma retrospectiva: uma ação posterior de ciclo de vida do contrato que encerra a suspensão.

O livro-razão também define um tipo de proposta para mudanças no registro de pacotes do Musubi. Nesta versão, nenhuma instrução envia uma proposta desse tipo.

### Órgãos {#bodies}

O rótulo JSON é o nome que a CLI e o Torii usam.

| Órgão | Rótulo JSON | O que faz | Tamanho padrão |
| --- | --- | --- | --- |
| Comitê de Regras | `rules-committee` | Verifica a proposta em relação ao regulamento | 50 |
| Conselho de Agenda | `agenda-council` | Agenda as propostas admitidas | 150 |
| Painel de Interesse | `interest-panel` | Analisa o tema | 12 |
| Painel de Revisão | `review-panel` | Analisa os efeitos entre temas | 150 |
| Conselho de Coordenação | `coordination-council` | Concilia o registro da análise | 150 |
| Comitê de Política Monetária | `mpc-committee` | Analisa os efeitos monetários | 50 |
| Autoridade de Mercados Financeiros | `fma-committee` | Analisa os efeitos de mercado e entre cadeias | 50 |
| Comitê de Supervisão | `oversight-committee` | Acompanha os prazos e escala os problemas | 50 |
| Júri de Políticas | `policy-jury` | Vota a proposta | 500 |
| Júri de Confirmação | `confirmation-jury` | Vota novamente quando o primeiro resultado é apertado | 1.000 |

Os tamanhos são metas, não mínimos. Quando há menos cidadãos elegíveis, o órgão é menor. Um júri precisa de pelo menos três cidadãos elegíveis para que uma votação privada possa ocultar os votos individuais.

Nem toda proposta passa por todos os órgãos:

| Tipo de proposta | Órgãos, em ordem |
| --- | --- |
| Implantação, ciclo de vida ou suspensão emergencial de contrato | Regras, Agenda, Interesse, Revisão, Supervisão, Júri de Políticas |
| Atualização do ambiente de execução, Musubi, provedor SoraFS ou gatilho de dados global | Regras, Agenda, Interesse, Revisão, Coordenação, Supervisão, Júri de Políticas |
| Rota SCCP | Regras, Agenda, Interesse, Revisão, Coordenação, FMA, Supervisão, Júri de Políticas |
| Política ou distribuição de taxas de validação | Regras, Agenda, Interesse, Revisão, Coordenação, MPC, FMA, Supervisão, Júri de Políticas |

### Como uma proposta vira lei {#how-a-proposal-becomes-law}

<FlowScene name="governance">

1. O autor envia uma proposta tipada.
2. Um pulso do beacon aleatório sorteia de uma só vez os membros de todos os órgãos.
3. Os órgãos de revisão examinam a proposta em uma ordem fixa.
4. O Júri de Políticas vota em uma votação privada.
5. O livro-razão certifica o resultado e aplica a mudança após um prazo fixo.

</FlowScene>

Uma tentativa de governança é uma passagem de uma proposta por seus órgãos. Ela percorre estas etapas:

1. **Propor.** O autor envia a proposta tipada. O livro-razão deriva o identificador dela a partir do conteúdo, portanto uma proposta idêntica sempre tem o mesmo identificador.
2. **Criar uma tentativa.** Uma conta com `CanManageParliament` envia `CreateParliamentGovernanceAttemptV1`. O livro-razão deriva o nível de risco, a lista de órgãos e o estado que a proposta espera alterar.
3. **Congelar os candidatos.** O livro-razão registra todos os cidadãos elegíveis e se vincula a um pulso futuro do beacon aleatório. O intervalo é de pelo menos `gov.parliament_sortition_pulse_delay_blocks` (4 por padrão), portanto ninguém conhece o sorteio quando a lista é congelada.
4. **Sortear.** Quando esse pulso é confirmado, um único sorteio seleciona ao mesmo tempo os membros e os suplentes de todos os órgãos exigidos.
5. **Convidar.** Cada cidadão sorteado aceita ou recusa dentro de `gov.parliament_invitation_phase_blocks` (3.600 por padrão). Os suplentes ocupam os assentos vagos. Se não for possível formar uma lista de membros, um gestor pode solicitar um novo sorteio.
6. **Deliberar.** Cada órgão de revisão passa por orientação, evidências, perguntas, respostas, deliberação e reflexão. Ele aprova quando membros que ocupam dois terços de seus assentos originais endossam o mesmo resultado.
7. **Votar.** O Júri de Políticas vota em uma [votação privada](#private-jury-ballots). Um resultado apertado demais vai para um Júri de Confirmação sorteado entre outros cidadãos.
8. **Certificar.** O livro-razão monta um certificado de governança a partir das decisões registradas.
9. **Colocar em vigor.** Exatamente `gov.min_enactment_delay` blocos após a certificação (20 por padrão), o livro-razão aplica a mudança antes de executar as transações desse bloco.

O status final é um dos seguintes:

| Status | Significado |
| --- | --- |
| `Enacted` | A mudança foi aplicada |
| `Rejected` | Um órgão ou júri não aprovou a proposta |
| `Superseded` | Outra mudança substituiu o estado que a proposta esperava |
| `ExecutionFailed` | A mudança não pôde ser aplicada e não deixou nenhum efeito parcial |

Uma tentativa rejeitada não exclui sua proposta. Uma nova tentativa usa o próximo número de tentativa, com até 16 repetições.

### Regras de decisão {#decision-rules}

- Os **órgãos de revisão** precisam de `ceil(2 × seats / 3)` endossos iguais. As ausências não reduzem esse número.
- Os **júris** precisam de votos de pelo menos dois terços dos assentos originais. As abstenções contam para esse quórum. A proposta é aprovada quando os votos Sim superam os votos Não.
- Os **resultados apertados** vão para o Júri de Confirmação. Um resultado é apertado quando a diferença entre Sim e Não é menor que 5% da soma dos votos Sim e Não.
- As **propostas de emergência** precisam de votos Sim de dois terços de todos os assentos do Júri de Políticas, não apenas da maioria dos votos registrados.

Por exemplo, um Júri de Políticas com 9 assentos precisa de 6 votos registrados. Com 4 Sim, 2 Não e 1 Abstenção, a proposta é aprovada. Com 3 Sim, 3 Não e 1 Abstenção, ela é reprovada.

### Votações privadas do júri {#private-jury-ballots}

Os jurados votam com um protocolo de votação anônima com prazos definidos:

1. Os jurados que ocupam assentos registram chaves de votação.
2. O livro-razão congela o conjunto de jurados que ainda podem participar.
3. Cada jurado envia um voto mascarado com uma prova de que ele codifica exatamente uma opção. A máscara oculta a opção.
4. Em uma altura de bloco congelada, os validadores liberam uma assinatura de limiar. Ela abre somente os totais de Sim, Não e Abstenção.

A votação oculta como cada jurado votou. Ela não oculta quem participou, e os totais exatos são públicos. Também não pode impedir que um jurado prove seu voto a outra pessoa, portanto não protege contra compra de votos nem coação. Se o pulso do beacon exigido não chegar na altura de liberação, ou se poucos jurados concluírem, a votação termina sem resultado e pode ser repetida.

### Acompanhar uma tentativa e agir sobre ela {#follow-and-act-on-an-attempt}

Leia uma tentativa ou uma proposta com a CLI:

```bash
iroha app gov parliament get-attempt --governance-attempt-id <attempt-id>
iroha app gov proposal get --id <proposal-id>
```

Um cidadão sorteado responde a partir da própria conta:

```bash
# Accept or decline an invitation.
iroha app gov parliament respond-invitation \
  --governance-attempt-id <attempt-id> \
  --election-attempt-id <election-id> \
  --body policy-jury \
  --decision accept

# Endorse a reviewing body's result.
iroha app gov parliament endorse \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --result-root <result-root>

# Record that you cannot take part.
iroha app gov parliament record-absence \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --election-attempt-id <election-id>
```

Uma conta com `CanManageParliament` usa `draft-attempt` e `draft-transition` para montar as instruções de gestão. Muitas transições, como selar uma lista de membros aceita ou informar um prazo vencido, não precisam de permissão. Qualquer pessoa pode enviá-las, porque o próprio livro-razão deriva o resultado.

O Torii fornece os mesmos dados:

| Rota | Uso |
| --- | --- |
| `GET /v1/gov/capabilities` | Tamanhos de órgãos configurados, tipos de proposta aceitos e configurações de votação |
| `GET /v1/gov/proposals/{id}` | Uma proposta |
| `GET /v1/gov/parliament/attempts/{id}` | Uma tentativa e seu estado confirmado |
| `POST /v1/gov/citizens/draft` | Instrução de cidadania não assinada |
| `POST /v1/gov/parliament/attempts/draft` | Instrução de criação de tentativa não assinada |
| `POST /v1/gov/parliament/transitions/draft` | Instrução de transição não assinada |

Essas rotas exigem uma requisição assinada pela conta. As rotas de rascunho retornam instruções para você assinar. Elas não enviam nada.

A governança também emite [eventos de dados](/pt/blockchain/events.md), entre eles `ProposalSubmitted`, `ParliamentAttemptCreated`, `ParliamentLifecycleTransitionApplied`, `ProposalEnacted`, `ProposalRejected`, `CitizenRegistered` e `CitizenRevoked`.

### Namespaces protegidos {#protected-namespaces}

O parâmetro personalizado `gov_protected_namespaces` lista endereços de contrato nos quais somente o Parlamento pode implantar. Uma entrada é uma das seguintes:

- `*`, que protege todos os endereços
- um endereço de contrato exato
- `dataspace:<id>`, com o identificador decimal do espaço de dados
- um alias de espaço de dados, como `universal`

```bash
iroha app gov protected get
iroha app gov protected set --namespaces <entry>
iroha app gov protected clear
```

::: danger Verifique primeiro os contratos implantados

Proteger um endereço também interrompe as chamadas diretas a um contrato que já está implantado nele, a menos que uma proposta em vigor indique o código atual dele. Nenhuma votação disponível nesta versão pode aprovar uma implantação; portanto, ninguém pode implantar em um endereço protegido até que você altere a lista.

:::

### Configurações de governança {#governance-settings}

As configurações do Parlamento ficam na seção `[gov]` da configuração do nó e fazem parte da configuração de consenso, portanto todos os validadores devem usar os mesmos valores. Os valores padrão incluem:

| Configuração | Padrão | Significado |
| --- | --- | --- |
| `citizenship_bond_amount` | `150` | Caução mínima de cidadania |
| `min_enactment_delay` | `20` | Blocos entre a certificação e a entrada em vigor |
| `parliament_alternate_size` | `21` | Suplentes sorteados para cada órgão |
| `parliament_sortition_pulse_delay_blocks` | `4` | Espera mínima antes do sorteio |
| `parliament_invitation_phase_blocks` | `3600` | Tempo para responder a um convite |
| `parliament_public_finding_phase_blocks` | `3600` | Tempo para endossar o resultado de um órgão de revisão |

A rede de testes Taira substitui muitos desses valores. Por exemplo, ela usa uma caução de cidadania de 1.000.000, um Júri de Políticas de 9 e um Júri de Confirmação de 7.

## Parâmetros governados {#governed-parameters}

Os parâmetros na cadeia controlam os limites de blocos, os limites de transações, os limites de execução, as taxas, o staking e o próprio Parlamento. Uma conta com `CanSetParameters` altera um deles com a instrução `SetParameter`.

```bash
# Read every on-chain parameter.
iroha ledger parameter list all

# Set one parameter from JSON on standard input.
iroha ledger parameter set < parameter.json
```

Duas regras protegem a rede:

- **Os parâmetros de consenso entram em vigor mais tarde.** A maioria dos valores enviados na altura `h` se aplica a partir da altura `h + 2`, para que os validadores cheguem a um acordo sobre eles antes de usá-los. A cadência dos blocos e a duração da época são fixadas no gênesis.
- **Alguns parâmetros são reservados.** Somente uma proposta do Parlamento colocada em vigor pode mudar a política de taxas de validação. `SetParameter` a rejeita, mesmo vinda de uma conta com `CanSetParameters`.

Consulte a [referência do gênesis](/pt/reference/genesis.md) para conhecer os parâmetros que o gênesis define.

## Atualizações do ambiente de execução sem interrupção {#live-runtime-upgrades}

O ambiente de execução é o conjunto de definições que executam transações: instruções, consultas, permissões, chamadas de sistema de contratos e layouts de armazenamento. O gênesis fixa a primeira seleção de definições. Uma atualização sem interrupção muda essa seleção em uma altura de bloco acordada, sem parar a cadeia nem iniciar uma nova.

As novas definições chegam em uma versão do nó, mas permanecem inativas. Um conjunto de mudanças as ativa. Isso mantém duas etapas separadas: os operadores instalam o software quando lhes convém, e a rede decide quando seu comportamento muda.

### Etapas de um conjunto de mudanças {#stages-of-a-change-set}

<FlowScene name="runtimeUpgrade">

1. O Parlamento aprova o conjunto de mudanças, e o livro-razão o agenda para uma altura.
2. Os operadores instalam uma versão do nó que contém as novas definições. Elas permanecem inativas.
3. Cada validador assina que sua versão oferece suporte à mudança.
4. O livro-razão ativa a mudança no início de um bloco. Se faltar algum validador quando a janela de suporte terminar, a mudança caduca.

</FlowScene>

1. **Preparar o rascunho.** Um nó prepara o rascunho do conjunto de mudanças a partir das adições em sua própria versão e da seleção atual da rede.
2. **Propor.** Uma conta com `CanProposeRuntimeChangeSet` o envia ao Parlamento.
3. **Agendar.** Quando o Parlamento coloca a proposta em vigor, o livro-razão registra o conjunto de mudanças como `Scheduled` para uma altura futura. A rede deve ter um parâmetro `runtime_upgrade_policy_v1` confirmado, que define o período de aviso. O aviso padrão é de pelo menos 3.600 blocos e 14 dias, ou 30 dias para uma mudança que desativa algo.
4. **Atestar.** Cada validador instala uma versão com suporte à mudança e assina uma atestação.
5. **Ativar ou caducar.** A partir da altura agendada, o livro-razão ativa o conjunto de mudanças no início de um bloco assim que todos os validadores do comitê tiverem atestado. Se isso não acontecer dentro da janela de suporte (10.800 blocos por padrão), o conjunto de mudanças caduca e nada muda.

Um conjunto de mudanças termina como `Activated`, `Lapsed` ou `Cancelled`. O Parlamento pode cancelar um conjunto enquanto ele ainda está agendado.

Um nó cuja versão não oferece suporte a uma definição ativada para em vez de executar blocos incorretamente. Instale uma versão com suporte e reinicie o nó para continuar.

### Comandos de operador {#operator-commands}

Estes comandos leem o estado do nó com uma chave de operador. Coloque a opção da chave antes de `ops`:

```bash
# Show the current selection, the committee, and every change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade list

# Check whether this node's release supports the current and next selection.
iroha --operator-private-key-file <absolute-path> ops runtime release

# Sign this validator's support for a scheduled change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade attest \
  --id <change-set-id>
```

Para preparar uma proposta, crie o rascunho do conjunto de mudanças e depois envie-o:

```bash
iroha --operator-private-key-file <absolute-path> ops runtime upgrade draft \
  --addition <module> \
  --effective-height <height> \
  --qualification <evidence-digest-hex>

iroha ops runtime upgrade propose --file change-set.json
```

`iroha ops runtime upgrade cancel --id <change-set-id>` propõe retirar um conjunto de mudanças agendado. Se a rede tiver uma política de proveniência confirmada, colete assinaturas dos signatários de versões confiáveis com `iroha ops runtime upgrade endorse` e passe cada uma delas a `propose` com `--endorsement`.

### Contenção de emergência {#emergency-containment}

Se uma definição do ambiente de execução for perigosa, um painel de emergência poderá restringi-la sem esperar por uma atualização completa. O painel é uma lista confirmada de membros com um limiar de pelo menos dois terços. Cada membro assina a mesma solicitação de contenção, e o livro-razão aceita a solicitação quando há assinaturas recentes suficientes.

A contenção tem limites. Ela não pode ter como alvo instruções de governança ou de parâmetros, e cada restrição expira no fim de sua vigência, a menos que um conjunto de mudanças a torne permanente. Use `iroha ops runtime contain list` para ver as contenções registradas.

## Governar uma rede permissionada {#governing-a-permissioned-network}

Uma rede permissionada não tem beacon, portanto não pode operar o Parlamento. Ela também não pode agendar os conjuntos de mudanças aprovados pelo Parlamento descritos acima. Em vez disso, o gênesis concede permissões administrativas às contas que você escolhe.

| Tarefa | Permissão | Instrução ou comando |
| --- | --- | --- |
| Alterar parâmetros na cadeia | `CanSetParameters` | `SetParameter`, `iroha ledger parameter set` |
| Adicionar ou remover nós | `CanManagePeers` | `RegisterPeerWithPop`, `Unregister<Peer>`, `iroha ledger peer` |
| Gerenciar chaves de validadores | `CanManageConsensusKeys` | Instruções de chaves de consenso |
| Gerenciar papéis | `CanManageRoles` | `Register<Role>`, `Grant`, `Revoke` |
| Substituir o executor | `CanUpgradeExecutor` | `Upgrade`, `iroha ops executor upgrade` |

Um bom projeto inicial tem três elementos:

1. **Crie uma conta de governança com vários signatários.** Uma [conta multisig](/pt/cookbook/multisig.md) precisa de um limiar de aprovações antes que qualquer mudança entre em vigor. Assim, nenhuma pessoa pode mudar a rede sozinha.
2. **Conceda as permissões administrativas a essa conta no gênesis.** Não as conceda a contas de aplicação ou de operador.
3. **Defina em comum acordo o processo fora da cadeia.** Decida quem propõe, quem analisa e quanto tempo os participantes têm para se opor. Registre a referência da decisão nos metadados da transação.

Por exemplo, um consórcio de cinco bancos pode criar uma conta multisig com um signatário por banco e um limiar de quatro. Para admitir um sexto validador, um banco propõe o registro do nó e outros três o aprovam.

Para passar a uma nova versão do nó que executa a mesma seleção do ambiente de execução, substitua os binários de um validador por vez. Antes disso, execute `iroha3d --check-replay` com a nova versão sobre uma cópia, feita com o nó parado, do armazenamento de um nó. Isso confirma que a versão reproduz a sua cadeia existente.

O [executor](/pt/blockchain/permissions.md) decide quais instruções são permitidas. Substituí-lo com `Upgrade` muda a autorização em toda a rede; por isso, proteja `CanUpgradeExecutor` com o mesmo rigor que a chave do gênesis.

## Referendos independentes {#standalone-referenda}

O Torii e a CLI também oferecem suporte a referendos fora do Parlamento, por exemplo `iroha app gov vote` e `iroha app gov referendum get`. Os votantes bloqueiam o ativo de governança por um número de blocos, e um bloqueio mais longo dá mais peso. Um referendo independente é consultivo: seu resultado não pode aprovar uma proposta tipada nem produzir um certificado de governança. O executor incorporado não permite uma instrução que abra um referendo; portanto, esses comandos só são úteis em uma rede cujo próprio executor a permita.

## Tópicos relacionados {#related-topics}

- [Validadores e staking](/pt/blockchain/staking.md)
- [Consenso](/pt/blockchain/consensus.md)
- [Permissões](/pt/blockchain/permissions.md)
- [Tokens de permissão](/pt/reference/permissions.md)
- [Especificação da API de governança](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/governance_api.md)
- [Especificação da atualização do ambiente de execução](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/runtime_upgrades.md)
