---
translation_locale: pt
translation_source: /blockchain/consensus.md
translation_source_hash: 605105cb6d1fafb6ed4d8c7aa89c75a362506675e1da0f2f021cea005792dc27
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Consenso {#consensus}

As transações entram em uma fila antes que o Sumeragi as proponha em um bloco. Os validadores validam e executam a proposta de forma independente e depois assinam somente a transição de estado que conseguem reproduzir. Um bloco é confirmado depois que o quórum exigido de validadores concorda com esse resultado e a carga útil correspondente está disponível.

Todas as redes Iroha 3 usam manifestos e chunks RS16 assinados de disponibilidade de dados, além da recuperação de corpos certificados. A disponibilidade de dados é um requisito do consenso, não um recurso opcional da implantação.

Esta página explica como os validadores chegam a um acordo sobre um bloco, o que fazem quando falta um líder ou uma carga útil e como observar isso em uma rede em execução.

## Sumeragi {#sumeragi}

O Sumeragi é o mecanismo de consenso tolerante a falhas bizantinas do Iroha. Ele retira transações da fila, faz com que os nós validadores concordem com o mesmo bloco ordenado e só finaliza esse bloco depois que um número suficiente de validadores reproduziu o mesmo resultado e assinou o certificado Commit.

### Caminho da proposta e da confirmação {#proposal-and-commit-path}

O Sumeragi avança o livro-razão uma altura de bloco por vez. Em cada altura, um validador atua como proponente da visão atual. O proponente retira da fila as transações elegíveis, monta um bloco candidato e anuncia a proposta ao conjunto de validadores ativos.

As propostas dependem de trabalho. Um líder nunca propõe um bloco vazio, portanto uma rede ociosa permanece na mesma altura até que haja uma transação para incluir.

Cada rodada, que é uma visão de uma altura, coloca o comitê em uma ordem que todos os validadores calculam por conta própria:

| Papel | Quem | Função |
| ---------- | ---------------------------------------------- | ------------------------------------------------------- |
| Líder | O primeiro validador na ordem | Monta o bloco e o envia a todos os outros membros |
| Conjunto A | Os primeiros `2f + 1` validadores, incluindo o líder | Vota no caso normal |
| Coletor de votos | O último validador do conjunto A | Coleta os votos e transmite cada certificado |
| Conjunto B | Os `f` validadores restantes | Verifica e armazena o bloco e vota se o conjunto A estiver lento |

A posição de líder passa para o próximo validador a cada altura e novamente após cada visão que falha. Um validador cujas vezes foram puladas em blocos confirmados recentes é colocado atrás dos outros por algum tempo, 128 blocos por padrão.

<CommitteeBloom controls />

Deixe um validador offline para ver como os outros reagem. O comitê continua funcionando enquanto pelo menos `2f + 1` validadores estiverem online.

O mesmo pipeline do Sumeragi é usado tanto em implantações permissionadas quanto em implantações com prova de participação nomeada (NPoS):

1. O líder assina uma proposta e a envia a todos os outros membros, junto com os chunks assinados da carga útil.
2. Cada membro reconstrói a carga útil, verifica-a, armazena-a de forma durável e executa as transações sobre o mesmo estado mundial.
3. Os membros do conjunto A enviam um voto Prepare ao coletor de votos. O voto indica o hash do bloco e o resultado da execução.
4. O coletor de votos combina `2f + 1` votos iguais em um certificado Prepare e o transmite.
5. Os membros do conjunto A que têm o certificado Prepare enviam um voto Commit ao coletor de votos.
6. O coletor de votos combina `2f + 1` votos iguais em um certificado Commit e o transmite. O bloco é definitivo.
7. Cada membro grava o bloco em seu armazenamento de blocos, atualiza seu estado mundial e inicia a próxima altura.

Se os certificados não chegarem a tempo, mais validadores entram em ação antes que a visão seja abandonada. Primeiro, o conjunto B também envia votos ao coletor de votos. Se isso não bastar, cada membro transmite seus votos a todo o comitê, e qualquer membro pode montar o certificado.

Os validadores assinam apenas dados que conseguem reproduzir localmente. Antes de votar, um validador verifica se a proposta pertence à cadeia, à altura e à visão esperadas; se ela vem do líder dessa visão; se a carga útil corresponde ao manifesto assinado; e se as assinaturas e os limites das transações são válidos. A proposta não declara o resultado esperado. Cada validador calcula o resultado e o coloca em seu próprio voto. Votos para resultados diferentes nunca se somam em um único certificado, portanto um validador que calcula outra coisa não consegue mudar o resultado final.

Os votos são pequenas mensagens de consenso assinadas. Eles se referem à instância da rede, à época, à altura, à visão, ao hash do bloco, ao resultado da execução e ao validador. As assinaturas verificadas formam os certificados de quórum Prepare e Commit. Um certificado Commit é a prova durável de que um número suficiente de validadores observou o mesmo resultado para o mesmo bloco.

Todos os membros de um comitê assinam com o mesmo algoritmo. O Iroha oferece dois para as chaves de consenso, e o gênesis define a escolha:

| Algoritmo | Nome no `kagami` | Certificado |
| ---------------------- | ------------- | -------------------------------------------------------------- |
| BLS-normal (BLS12-381) | `bls_normal` | As assinaturas são combinadas em um único valor de 96 bytes |
| ML-DSA-65 | `ml-dsa` | Pós-quântico; contém uma assinatura de 3.309 bytes para cada signatário |

Ambos precisam de uma prova de posse, uma assinatura que prova que o operador tem a chave privada. Um comitê que mistura os dois algoritmos é rejeitado. Uma rede NPoS que começou com BLS-normal pode passar para ML-DSA-65 em um limite de época por meio do parâmetro governado `validator_voting_upgrade_v1`. A mudança é irreversível.

### Quórum e observadores {#quorum-and-observers}

O protocolo da primeira versão admite somente um comitê de votação de exatamente `3f + 1`, com 4 a 31 validadores. Os tamanhos válidos são, portanto, 4, 7, 10 e assim por diante, até 31. Para `n = 3f + 1`, o limite de falhas bizantinas é `f` e o quórum de confirmação é `2f + 1`. Cada validador tem um voto de igual peso, seja qual for o seu stake. A geração do gênesis e a validação na inicialização rejeitam qualquer outra geometria de comitê.

Os nós observadores podem sincronizar blocos confirmados, mas não propõem, não votam e não contam para o quórum de confirmação. Use observadores quando uma implantação precisar de capacidade local de consulta, indexação, monitoramento ou replicação regional de blocos sem aumentar o número de validadores votantes. Defina `sumeragi.role = "observer"` na configuração do nó. Um validador mantém conexões com no máximo 64 observadores por padrão; altere `sumeragi.max_observers` para aumentar o limite.

### Mudanças de visão e recuperação {#view-changes-and-recovery}

Uma visão é a tentativa do Sumeragi de finalizar uma altura com um proponente e um plano de tempos específicos. Se a proposta, a carga útil, os votos ou a confirmação deixarem de avançar, o controlador de ritmo pode mover a altura para uma visão posterior. Uma mudança de visão não reescreve um bloco confirmado. Ela altera como os validadores tentam concluir a altura não confirmada, levando adiante a evidência mais alta conhecida de quórum ou de confirmação para que os nós não finalizem blocos conflitantes.

Os validadores conduzem a mudança com votos Timeout assinados. Cada um traz o certificado Prepare mais alto que o validador viu. `2f + 1` deles formam um certificado Timeout, que inicia a próxima visão com o próximo líder. Se o certificado Timeout contiver um certificado Prepare, o novo líder deverá propor novamente esse mesmo bloco. Caso contrário, ele pode propor um novo.

O timeout da primeira visão é de 2 segundos para quatro validadores e de 3 segundos para comitês maiores. Ele aumenta 50% a cada visão que falha, até 30 segundos. Defina `sumeragi.view_timeout_base_ms` e `sumeragi.view_timeout_max_ms` para alterar esses valores.

A recuperação da carga útil é separada da decisão de finalidade. Um nó pode receber um certificado de quórum ou um certificado Commit antes de ter a carga útil completa do bloco. Nesse caso, o nó solicita chunks RS16 assinados da carga útil ou um corpo certificado, verifica os bytes recuperados em relação aos hashes anunciados e só então aplica o bloco ao estado mundial e ao Kura.

Cada validador também mantém um pequeno registro de segurança do que assinou, para que uma reinicialização nunca possa fazê-lo assinar dois votos conflitantes. O registro é armazenado ao lado do armazenamento de blocos, em `<store directory>-sumeragi-records`.

::: warning Nunca restaure registros de segurança a partir de um backup

Não inclua os registros de segurança nos backups e nunca os copie para outro host. Se você restaurar uma imagem de disco que os contenha, inicie o nó uma vez com `iroha3d --sumeragi-storage-restored`.

:::

### Modos de consenso {#consensus-modes}

O modo selecionado controla como o conjunto de validadores é formado e operado. Ele é declarado no gênesis assinado por meio de [`consensus_mode`](/pt/reference/genesis.md) e fixado no contexto de cada altura. A configuração local `[sumeragi]` seleciona apenas o papel do nó e os limites finitos de blocos, fila, ambiente de execução, armazenamento e política de chaves; ela não pode substituir o modo nem a cadência dos blocos. Os validadores precisam ter o mesmo gênesis assinado, a mesma topologia, os mesmos dados de nós confiáveis e os mesmos parâmetros efetivos do Sumeragi.

| Modo | Mais indicado para | Conjunto de validadores | Foco operacional |
| ------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Permissionado | Redes privadas, de consórcio e gerenciadas por operadores | Os validadores listados no gênesis assinado. Eles não mudam | Mantenha todos os validadores com o mesmo gênesis assinado e os mesmos nós confiáveis, chaves de nós e parâmetros do Sumeragi |
| NPoS | Redes públicas ou voltadas ao Nexus em que a validação segue políticas de nomeação e de stake | O gênesis lista os primeiros validadores. As épocas seguintes os elegem entre candidatos registrados com stake próprio suficiente | Mantenha alinhados em toda a rede os snapshots de stake, as entradas assinadas de época e de eleição, as PoPs dos validadores e a cadência imutável dos blocos |

::: tip Modo permissionado

Use o modo permissionado quando a lista de validadores for uma escolha operacional explícita. Esse é o ponto de partida habitual para redes Iroha hospedadas por você. Os validadores fazem parte do gênesis assinado, portanto usar outros validadores significa criar uma nova rede. Registrar outro nó nunca lhe dá um voto. Todos os validadores devem executar com o mesmo gênesis assinado e os mesmos parâmetros do Sumeragi. Um validador com um gênesis diferente está em uma rede diferente, e seus votos não contam.

:::

::: tip Modo NPoS

Use o modo NPoS quando o perfil de implantação previr que a participação dos validadores seja determinada pelo estado de nomeação e de stake. As implantações públicas da SORA Nexus usam NPoS, e seus perfis gerados incluem as identidades dos validadores, as provas de posse, as configurações de época e os parâmetros NPoS do Sumeragi necessários na inicialização. As mudanças de época podem substituir o conjunto de validadores ativo em alturas definidas; por isso, os operadores precisam monitorar tanto a saúde do consenso quanto o estado de stake ou de nomeação que alimenta a próxima lista.

:::

### Épocas e eleições {#epochs-and-elections}

Uma época é um número fixo de blocos, 3.600 por padrão, durante os quais o comitê NPoS permanece o mesmo. No último bloco da época `E`, a rede elege o comitê da época `E + 2`, o que deixa uma época inteira para os validadores eleitos se prepararem. O stake decide quem pode ser eleito. Ele não dá mais votos a um validador.

Os validadores atuais certificam cada mudança de comitê. Se nem todos os validadores eleitos estiverem prontos no limite da época, a mudança é cancelada e o comitê atual continua. A rede não para.

Um validador que assina duas mensagens conflitantes cria evidências contra si mesmo. Os líderes incluem essas evidências nos blocos, até oito relatos em cada um, e `iroha ops sumeragi evidence list` as mostra. No modo NPoS, o livro-razão aplica uma penalidade sobre o stake após um prazo.

[Validadores e staking](/pt/blockchain/staking.md) explica as eleições, as recompensas, as penalidades e as configurações na cadeia. A rotação de validadores entre épocas ainda não está qualificada para redes de produção.

## Consenso com várias pistas {#multilane-consensus}

Toda rede tem a pista `0`, que a própria cadeia global sequencia. Uma cadeia também pode operar pistas extras quando o parâmetro governado na cadeia `sumeragi_lane_policy` as define. Cada pista extra é uma instância separada do Sumeragi, com seu próprio comitê, suas alturas e seus certificados.

Uma pista certifica lotes de transações. Ela nunca altera o estado mundial. A cadeia global indica em seu próprio bloco os próximos blocos de pista certificados, e cada validador global executa então as transações deles, uma após a outra, na mesma ordem. É o certificado Commit global que torna definitiva uma transação de pista.

As pistas, portanto, aumentam a capacidade de aceitar, distribuir e certificar transações. Elas não aumentam a capacidade de execução: a cadeia global continua executando tudo.

[Pistas e espaços de dados](/pt/blockchain/lanes-and-dataspaces.md) explica como as transações chegam a uma pista, como a cadeia global mescla os blocos das pistas, quando as pistas abrem e fecham e como espaços de dados com cadeias próprias escalam a execução.

## Disponibilidade de dados e recuperação da carga útil {#data-availability-and-payload-recovery}

Antes de votar, um validador deve ter a carga útil do bloco. O líder divide a carga útil em linhas e acrescenta linhas de paridade com RS16, um código de apagamento Reed-Solomon: qualquer subconjunto suficientemente grande das linhas basta para reconstruir a carga útil.

O layout recomendado usa linhas de 256 KiB em grupos de quatro linhas de dados e duas linhas de paridade. Quaisquer quatro linhas de um grupo o reconstroem, portanto perder duas não tem custo. Uma carga útil pode ter até 16 MiB.

<ShardRecovery />

O líder assina o `PayloadManifest` e cada `PayloadChunk` e os envia a todos os outros membros: primeiro as linhas de dados, depois as de paridade. Um validador só pode emitir um voto Prepare depois de reconstruir o corpo canônico, validar o manifesto e os hashes dos chunks, armazenar o corpo de forma durável e concluir a validação determinística. Um membro ao qual ainda faltam linhas as pede a outros membros.

Um certificado prova que um quórum chegou a um acordo. Ele não transporta a carga útil. Um nó que toma conhecimento da finalidade antes de receber o corpo, como um nó que estava offline, busca os certificados e as linhas assinadas, verifica-os e aplica os blocos em ordem de altura.

## Monitorar o consenso {#monitor-consensus}

Pergunte a um nó como ele vê o consenso. Estes comandos leem rotas de operador, portanto precisam de uma chave de operador que o nó aceite:

| Comando | O que mostra |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `iroha ops sumeragi status` | Altura, visão, etapa, líder, coletor de votos, alturas confirmada e aplicada e por que o nó não está assinando |
| `iroha ops sumeragi lanes` | O registro na cadeia de cada pista extra e o estado da instância própria da pista |
| `iroha ops sumeragi diagnostics` | Detalhes da fila, do pipeline e do NPoS para solução de problemas; esses valores não são prova de finalidade |
| `iroha ops sumeragi params` | Os parâmetros do Sumeragi na cadeia; o nó deve usar o perfil de telemetria `developer` ou `full` |
| `iroha ops sumeragi evidence list` | Relatos registrados de assinaturas conflitantes |

```bash
iroha --config ./client.toml \
  --operator-private-key-file /absolute/path/operator.key \
  --output-format text ops sumeragi status
```

`halted` no status significa que o nó parou para proteger a segurança, por exemplo porque seu registro de segurança está danificado ou porque ele calculou um resultado diferente do certificado. Um nó parado precisa de um operador.

O Prometheus informa o mesmo estado ao longo do tempo. Com exceção da fila, cada série tem um rótulo `lane`: `global` para a cadeia global ou o número da pista.

| Métrica | Use-a para ver |
| --------------------------------------------------------- | --------------------------------------------------------------------- |
| `sumeragi_committed_height`, `sumeragi_applied_height` | O progresso e o atraso da aplicação em relação à finalidade |
| `sumeragi_round_view`, `sumeragi_view_changes_total` | Líderes ou conexões que estão falhando |
| `sumeragi_round_stage` | Rodadas em que o conjunto B ou o comitê inteiro precisou ajudar |
| `sumeragi_commit_latency_ms`, `sumeragi_apply_latency_ms` | O tempo até a finalidade e o tempo para atualizar o estado |
| `sumeragi_fetch_requests_total` | Requisições de blocos ausentes (`kind="sync"`) ou de corpos ausentes (`kind="body"`) |
| `sumeragi_tx_queue_depth`, `sumeragi_tx_queue_saturated` | Uma fila que enche mais rápido do que os blocos a esvaziam |
| `sumeragi_halted` | Um nó que parou, com o `reason` |

Consulte [Desempenho e métricas](/pt/guide/advanced/metrics.md) para saber como coletar e ler as métricas.
