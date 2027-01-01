---
translation_locale: pt
translation_source: /blockchain/lanes-and-dataspaces.md
translation_source_hash: f0e70842053f7b6067dc9f074e8b7d256330527a5693a393a90370858d3afd72
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Pistas e espaços de dados {#lanes-and-data-spaces}

O Iroha divide o trabalho de duas maneiras diferentes. Um **espaço de dados** responde "de quem é este ambiente?". Ele tem seus próprios nomes, saldos, permissões e políticas. Uma **pista** responde "quais validadores certificam esta transação primeiro?". Ela é um caminho paralelo de entrada na cadeia.

Use esta página para decidir de qual dos dois você precisa, entender como uma transação percorre uma pista e ver como os pagamentos entre espaços de dados permanecem atômicos.

| Pergunta | Espaço de dados | Pista |
| --------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| O que é? | Um ambiente para dados, autoridade e políticas | Um caminho que certifica lotes de transações |
| Como é identificado? | `DataSpaceId`, um número, mais um alias como `universal` | `LaneId`, um número |
| Como se relacionam? | Um espaço de dados pode ter várias pistas | Uma pista pertence a exatamente um espaço de dados |
| Mantém estado? | Os saldos e os domínios pertencem a ele. Também pode ter seu próprio estado mundial | Não. Uma pista nunca altera o estado mundial |
| O que ele escala? | A execução, quando tem finalidade local | A aceitação, a distribuição e a certificação de transações; não a execução |

## Espaços de dados {#data-spaces}

Todo espaço de dados está vinculado à SORA Nexus. O ID `0` é reservado para `universal`, o espaço de dados da própria cadeia global. Os outros espaços de dados têm um ID e um alias únicos. O alias faz parte dos nomes de domínio: o domínio `payments.universal` está em `universal`. Um ID de conta não está vinculado a um espaço de dados, portanto uma mesma conta pode atuar em vários deles.

Um espaço de dados assume uma de duas formas. Ambas estão vinculadas à SORA Nexus:

- **Dentro da cadeia global.** Seus domínios, saldos e regras são mantidos à parte, mas ele compartilha o estado mundial e o histórico de blocos globais. Todos os validadores globais executam suas transações.
- **Com finalidade local.** Ele tem seu próprio gênesis assinado, comitê, estado mundial e armazenamento de blocos, e finaliza seus próprios blocos. Seu gênesis indica a cadeia global como superior. Suas transações não custam nada à cadeia global. Consulte [Espaços de dados com finalidade local](#data-spaces-with-their-own-chain).

Todas as pistas de um espaço de dados são `public` ou `restricted`, nunca uma mistura das duas. O espaço de dados `universal` é sempre público. Um espaço de dados restrito limita quais nós recebem suas transações enquanto elas aguardam. Isso, por si só, não criptografa nada: use [ativos confidenciais](/pt/blockchain/anonymous-transactions.md) quando os valores precisarem permanecer ocultos.

## Como uma pista funciona {#how-a-lane-works}

A pista `0` faz parte da cadeia global: o líder global retira as transações dela diretamente da fila. Todas as outras pistas são instâncias separadas do protocolo [Sumeragi](/pt/blockchain/consensus.md), cada uma com seu próprio comitê, líder, alturas e certificados.

<FlowScene name="lanes">

1. Cada transação é roteada para uma pista. A pista `0` pertence à cadeia global.
2. Cada uma das outras pistas certifica lotes de transações sem executá-las.
3. O líder global indica em seu próprio bloco os próximos blocos de pista certificados.
4. Cada validador global os executa na mesma ordem, e o resultado é definitivo.

</FlowScene>

Uma transação na pista 3 passa por estas etapas:

1. O nó roteia a transação para a pista 3 e a compartilha com essa pista.
2. O líder da pista 3 a coloca em um lote. O lote também indica um bloco confirmado recente da cadeia global, chamado de **âncora**.
3. O comitê da pista verifica o ID da rede, a assinatura, se a transação não é duplicada e a âncora. Ele não executa a transação nem lê saldos. Um quórum certifica o bloco da pista.
4. O líder da cadeia global indica em seu próprio bloco os próximos blocos de pista certificados. Isso é uma **mesclagem**.
5. Cada validador global carrega esses blocos de pista do seu armazenamento local e executa as transações deles na mesma ordem que todos os outros.
6. O certificado Commit global torna o resultado definitivo.

Um certificado de pista prova, portanto, que uma transação foi aceita em uma pista. Ele não prova que a transação foi executada. Aguarde a cadeia global antes de tratar um pagamento como definitivo.

### Âncoras e atualidade {#anchors-and-freshness}

A âncora limita por quanto tempo um bloco de pista permanece utilizável. Cada pista tem um limite de atualidade `A`, de 16 blocos globais por padrão. Um bloco de pista ancorado na altura `a` está obsoleto em um bloco global na altura `h` quando `a + A < h`.

Um bloco de pista obsoleto ainda é mesclado, para que a pista avance, mas suas transações não são executadas e não custam nada. Elas permanecem na fila e são propostas novamente.

### Como a cadeia global mescla as pistas {#how-the-global-chain-merges-lanes}

Um bloco global pode incluir os próximos blocos certificados de cada pista, sem lacunas, até o limite de `max_merge_blocks` por pista. As transações são executadas em uma ordem fixa:

1. As transações do próprio bloco global.
2. Os blocos de pista mesclados, da pista de menor número para a de maior número.
3. Dentro de uma pista, da menor altura para a maior.
4. Dentro de um bloco de pista, na ordem do lote.

Essa ordem única torna desnecessário um protocolo entre pistas. Duas transações em pistas diferentes podem envolver a mesma conta, e o bloco global decide qual delas é executada primeiro.

Uma transação mesclada é descartada, sem efeito e sem taxa, se foi enviada pela pista errada, se é duplicada ou se expirou ou não é admissível por outro motivo. O líder global alterna a pista que atende primeiro, para que uma pista movimentada não impeça o avanço das outras.

### Qual pista uma transação usa {#which-lane-a-transaction-takes}

A cadeia decide a rota a partir do estado confirmado. As regras são verificadas nesta ordem:

1. O trabalho de controle de toda a cadeia vai para a pista `0`: lotes que apenas definem parâmetros, gerenciam aliases ou transportam mensagens entre cadeias, e votos de governança privados.
2. Uma transação destinada a um espaço de dados diferente de `universal` vai para a primeira pista fixa ativa desse espaço de dados. Se não houver nenhuma, ela é rejeitada.
3. As `routes` explícitas da política de pistas, em ordem. Uma rota corresponde a uma conta, a um tipo de instrução ou a ambos.
4. Todo o restante é distribuído por conta entre a pista `0` e as pistas elásticas ativas. As transações de uma conta ficam em uma única pista, portanto mantêm sua ordem enquanto o conjunto de pistas não muda.

Se uma transação esperar demais em uma pista que não avança, a cadeia global poderá executá-la diretamente.

### Quando as pistas abrem e fecham {#when-lanes-open-and-close}

Uma pista **fixa** é listada na política com seu comitê. Uma pista **elástica** abre e fecha sozinha conforme a carga. A rede cria o comitê dela a partir dos validadores globais.

Cada vez que uma pista é criada, ela recebe uma nova **encarnação**: um novo ID de instância com seu próprio comitê e suas próprias configurações. Uma encarnação nunca é reutilizada, portanto um certificado de uma pista antiga não tem valor para uma nova pista com o mesmo número.

| Evento | O que acontece |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Pista criada | Ela se torna ativa dois blocos globais depois |
| A carga aumenta | Em `scale_out_permille` ou mais, uma pista elástica abre |
| A carga diminui | Abaixo de `scale_in_permille`, a pista elástica de maior número fecha |
| A pista fecha | Ela não aceita novas âncoras. Depois que o limite de atualidade passa, ela é desativada |
| A pista trava | Se houver trabalho em espera e nada for mesclado durante `stall_window` blocos globais, a pista fecha. Uma pista fixa é recriada |

No máximo uma mudança automática acontece em um bloco global, e `cooldown` blocos devem passar entre duas mudanças. Cada validador calcula a mesma decisão a partir da carga confirmada, portanto nenhuma ação do operador é necessária.

### O que as pistas escalam {#what-lanes-scale}

Com mais pistas, a rede pode aceitar e certificar mais transações ao mesmo tempo. Elas não aumentam o número de transações que a cadeia global pode executar, porque cada validador global executa todas elas, uma após a outra.

O teto é definido por três valores: os slots de entrada de um bloco, o limite de gás do bloco e um bloco por período da cadência de blocos. O escalonamento elástico respeita esse teto e nunca abre uma pista cuja carga-alvo excederia o que a cadeia global consegue executar. Para executar mais, dê a uma carga de trabalho um espaço de dados com finalidade local.

## Configurar pistas {#configure-lanes}

As pistas só existem quando o parâmetro na cadeia `sumeragi_lane_policy` as define. Sem ele, a cadeia tem apenas a pista `0`. Coloque a política no gênesis com `kagami genesis generate --lane-policy <PATH>` ou altere-a depois com `SetParameter`, que precisa da permissão `CanSetParameters`.

| Campo | Significado |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| `da_layout` | Linhas de carga útil e linhas de paridade das novas pistas |
| `anchor_freshness` | Limite de atualidade `A` das novas pistas |
| `max_merge_blocks` | Blocos de pista que um bloco global mescla de cada pista |
| `stall_window` | Blocos globais sem avanço antes que uma pista em espera seja fechada |
| `lane_params` | Parâmetros de consenso das novas pistas |
| `fixed` | Pistas fixas: número, espaço de dados e comitê com provas de posse |
| `routes` | Regras de roteamento por conta ou tipo de instrução |
| `autoscale` | Intervalo, tamanho do comitê, carga-alvo, limiares e período de espera das pistas elásticas. Se ausente, não há pistas elásticas |

Um comitê de pista segue a mesma regra de tamanho que o global: `3f + 1` membros, de 4 a 31, com chaves BLS-normal. Uma pista mantém as configurações com que foi criada. As mudanças na política se aplicam às pistas criadas depois.

::: warning Duas configurações com nomes parecidos

A configuração do nó tem seus próprios `nexus.lane_catalog`, `nexus.dataspace_catalog` e `nexus.routing_policy`. Eles descrevem espaços de dados e pistas lógicas para manifestos de governança, privacidade, conformidade, taxas e disseminação de transações. Adicionar uma entrada ali não inicia uma pista de certificação. Somente `sumeragi_lane_policy` faz isso.

:::

## Espaços de dados com finalidade local {#data-spaces-with-their-own-chain}

Um espaço de dados pode finalizar seus próprios blocos. Seus validadores executam apenas as transações dele e alcançam a finalidade sem esperar pela cadeia global. É assim que a SORA Nexus escala a execução: dois espaços de dados fazem seu trabalho ao mesmo tempo.

A finalidade local não transforma o espaço de dados em uma rede separada. Seu gênesis assinado indica a cadeia global da SORA Nexus como superior, e o espaço de dados é registrado nessa cadeia. A cadeia superior não pode ser alterada depois, portanto uma rede que você iniciou por conta própria não pode se tornar um espaço de dados.

A cadeia global armazena um pequeno registro para cada espaço de dados registrado. O registro permite que ela verifique que um certificado realmente vem desse espaço de dados e é atualizado cada vez que o espaço de dados muda seu comitê.

::: warning Maturidade

Os espaços de dados com finalidade local e as transações atômicas abaixo estão implementados e testados no código-fonte, mas ainda não estão qualificados para produção. Não os use para valores reais.

:::

## Transações atômicas entre espaços de dados {#atomic-transactions-across-data-spaces}

Uma transação atômica entre espaços de dados, ou **AMX**, altera vários espaços de dados com finalidade local de modo que todos apliquem sua parte ou nenhum a aplique. Por exemplo, Alice paga ienes no espaço de dados de um banco enquanto Bob paga dólares em outro.

A cadeia global atua como coordenadora. Ela nunca guarda o dinheiro.

<FlowScene name="amx">

1. A cadeia global confirma Begin, que indica a parte de cada participante.
2. Cada participante move seu valor para escrow e registra `Yes`, ou registra `No`.
3. As respostas certificadas voltam para a cadeia global.
4. A cadeia global registra Commit se todas as respostas forem `Yes`, ou Abort se não forem.
5. Cada participante paga o valor em escrow ou o devolve.

</FlowScene>

1. **Begin.** A cadeia global confirma `BeginAmxV1`. Essa instrução lista os participantes, a tarefa que cabe a cada um, chamada de parte, e um prazo na forma de altura global.
2. **Prepare.** Cada participante verifica uma prova de Begin e executa `PrepareAmxV1`. Ele move o valor para escrow e registra `Yes`, ou registra `No`.
3. **Retransmissão.** A resposta certificada de cada participante vai para a cadeia global com `RelayAmxPreparedV1`.
4. **Decisão.** A cadeia global registra Commit se todos os participantes responderem `Yes` até o prazo. Caso contrário, registra Abort.
5. **Liquidação.** Cada participante verifica uma prova da decisão e executa `SettleAmxV1`. Commit paga ao destinatário o valor em escrow. Abort o devolve.

Depois que um participante responde `Yes`, somente a decisão registrada pode liberar o escrow. Um participante que fique offline por algum tempo faz a liquidação quando volta, e um timeout do lado dele não pode desfazer um pagamento que os outros concluíram.

O proprietário de uma conta debitada deve primeiro conceder `CanPrepareAmx`, que aprova a transação exata. A permissão para transferir o ativo não é suficiente.

| Limite | Valor |
| ----------------------------------- | ------------------------------- |
| Participantes | 2 a 16 |
| Tamanho de uma parte | 64 KiB |
| Prazo | Até 7.200 blocos globais à frente |
| Transações à espera de uma decisão | 4.096 |
| Espaços de dados com finalidade local | 256 |

Uma transação comum não pode fazer isso. Um nó rejeita uma transação cujas instruções pertençam a mais de um espaço de dados. Para a liquidação privada entre espaços de dados que compartilham a cadeia global, consulte [Executar uma liquidação privada atômica entre espaços de dados](/pt/get-started/atomic-private-settlement.md).

## Monitorar pistas {#monitor-lanes}

Compare a altura confirmada de cada pista com a altura que a cadeia global mesclou. Uma diferença crescente significa que a cadeia global não está acompanhando o ritmo ou que os blocos da pista estão ficando obsoletos.

- `iroha ops sumeragi lanes` exibe o registro na cadeia de cada pista e o estado de sua instância. A rota HTTP é `GET /v1/sumeragi/lanes`.
- `sumeragi_committed_height{lane="3"}` é a altura que a pista 3 certificou.
- `sumeragi_global_work_merged_frames_total` conta os blocos de pista mesclados, por pista.
- `sumeragi_global_work_inputs_total` conta as transações executadas, por pista. A pista `0` é o trabalho da própria cadeia global.
- `sumeragi_global_work_block_inputs`, comparado com `sumeragi_global_work_input_slots`, mostra o quanto os blocos globais estão cheios. Quando eles permanecem cheios, mais pistas não ajudam.

## Leia em seguida {#read-next}

- [Consenso](/pt/blockchain/consensus.md)
- [O Iroha explicado](/pt/blockchain/iroha-explained.md)
- [Mundo, WSV e armazenamento do Kura](/pt/blockchain/world.md)
- [Referência do gênesis](/pt/reference/genesis.md)
