---
translation_locale: pt
translation_source: /blockchain/staking-rewards.md
translation_source_hash: a5cfb9a0f9b4911348d2f3b293a47d2f582b375d6c3682b635f94b480893cd04
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Recompensas de staking {#staking-rewards}

O SORA Nexus distribui automaticamente as recompensas financiadas de cada validador entre as contas que lhe delegaram stake. Validadores e operadores da tesouraria não enviam listas de destinatários.

As recompensas usam apenas XOR realmente recebido por conversão autenticada de taxas. O principal em staking e tokens recém-emitidos nunca financiam recompensas.

## Quando o stake gera recompensas {#when-stake-earns}

Cada validador obtém sua recompensa bruta a partir das contagens de serviço autenticadas de um mês civil no fuso horário de Honiara. A vinculação de pagamento conta os blocos finalizados assinados por validadores cujo registro estava ativo em sua faixa de autoridade de staking na altura do serviço. A divisão da recompensa usa o stake elegível confirmado ao final de cada bloco de serviço finalizado. Os saldos de conversão e de resgate não determinam as participações passadas.

Somente o stake próprio bloqueado e as delegações bloqueadas geram recompensas. Um depósito começa a gerar recompensas no bloco que o registra no estado confirmado.

O valor solicitado para desbloqueio deixa de gerar recompensas no bloco que confirma a solicitação, mesmo que continuem as obrigações de permanência no comitê ou a responsabilidade por penalidades. Uma penalidade altera o stake elegível a partir do bloco em que é aplicada, sem reescrever a exposição anterior.

## Como as recompensas são divididas {#how-rewards-are-divided}

A comissão é zero. Metadados descritivos do validador não podem impor uma comissão.

Com stakes elegíveis constantes de `20` para o validador, `30` para um nominador e `50` para outro, uma recompensa de `100` XOR aloca `20`, `30` e `50` XOR, respectivamente.

Blocos de serviço consecutivos com stakes idênticos formam um grupo. Para a recompensa bruta do validador `G` em unidades mínimas e a contagem total de serviços `T`, um grupo entre as contagens acumuladas `P` e `C` recebe `floor(G*C/T) - floor(G*P/T)`.

Cada grupo divide seu valor proporcionalmente às quantidades exatas de stake. As unidades mínimas restantes vão para os maiores restos fracionários; empates são resolvidos pela ordem canônica das contas. Cada unidade mínima é preservada.

Um grupo de serviço sem stake elegível atribui sua recompensa ao validador que realizou o serviço.

## Acumulação e resgate {#accrual-and-withdrawal}

A conversão reserva o XOR financiado antes que qualquer resgate fique disponível. Cada alocação financiada avança no máximo uma página de exposição de tamanho limitado por bloco confirmado, antes da execução das instruções dos clientes. A próxima conversão para a mesma vinculação de pagamento aguarda a conclusão dessas páginas.

Por isso, o financiamento e o crédito podem atrasar; nenhuma ação do validador é necessária para aprovar a participação de um nominador. O crédito não cria blocos nem transações; uma cadeia totalmente inativa aguarda que trabalho comum enviado ou fusões certificadas de faixas produzam outro bloco.

Resgate as recompensas disponíveis com uma instrução autenticada `ClaimPublicLaneRewards`. O destinatário assina um `PublicLaneRewardClaimPlanV1` que contém seu escopo de rede, uma altura de expiração e um `fee_claim`. O resgate vincula o selo do ciclo de vida da conversão, a identidade e a revisão do beneficiário, o ativo XOR do fundo de recompensas, o ativo XOR do destinatário, o valor resgatável completo e a próxima sequência de resgate. Resgates ausentes, obsoletos e sem efeito são rejeitados antes de qualquer movimentação de fundos. Valores abaixo do limite de pagamento da política de taxas permanecem reservados e continuam se acumulando; eles nunca são perdidos.

`GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account>` informa o XOR acumulado do beneficiário atual, incluindo valores abaixo do limite de pagamento, quando a faixa solicitada está ativa e corresponde à faixa de recompensas da vinculação de pagamento ativa. Uma vinculação inativa produz uma lista vazia mesmo que haja recompensas reservadas. `iroha --fee-payer authority app staking claim-rewards --lane-id <LANE_ID> --claim-plan <PATH>` envia um plano de resgate em Norito JSON; o destinatário padrão é a autoridade configurada.

A recuperação da conta preserva o histórico do beneficiário para que o sucessor autenticado receba recompensas pendentes e atrasadas. O desbloqueio, a saída e a revinculação do validador não apagam direitos registrados.

Os resgates têm proteção contra repetição, e um pagamento que falha reverte o resgate e seus registros contábeis. A reconciliação na reinicialização verifica alocações financiadas, direitos creditados, resgates e fundos reservados em custódia. As recompensas permanecem separadas do principal em staking, portanto a acumulação não altera o stake bloqueado, e cada membro do comitê mantém um voto de consenso igual.

As páginas encerradas do histórico de participação e os recibos de recompensas permanecem no arquivo original autenticado da blockchain. O estado ativo mantém páginas finais de tamanho limitado, referências compactas ao histórico, pontos de verificação e saldos ainda não pagos. Quando um mês de apuração termina, sua página final pode sair do estado ativo antes da chegada do financiamento atrasado; a acumulação consulta a página arquivada quando necessário.

As referências restantes do mês só são removidas após a conclusão do financiamento e da acumulação, quando o registro persistente de liquidação das carteiras comprova que o mês não pode receber novos créditos de taxas. Se o arquivo estiver indisponível, o processamento aguarda sem alterar parcialmente saldos ou pedidos de saque. Os direitos a recompensas já registrados não expiram.

A qualificação da conversão financiada automática e dos resgates assinados por vários nominadores em uma rede real com vários pares continua pendente no candidato fixado. Consulte a [especificação de staking das faixas públicas](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/nexus_public_lanes.md) e a [implementação da acumulação de recompensas](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_core/src/validation_fee_rewards.rs) fixadas.
