---
translation_locale: pt
translation_source: /guide/security/fraud-monitoring.md
translation_source_hash: a60dc24e2586e0b4fa379c52c25ed0f0ec2cb9a830a1c64a529f0b69284a1c7b
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Monitoramento de fraudes {#fraud-monitoring}

O monitoramento de fraudes de uma implantação do Iroha é um controle operacional construído em torno dos eventos do livro-razão, das consultas, das permissões e do contexto da aplicação. O Iroha registra o que foi enviado, aceito, rejeitado e confirmado. O seu sistema de monitoramento decide quais padrões são suspeitos para o seu processo de negócio e encaminha esses casos a analistas ou a controles de resposta automatizados.

Trate o monitoramento de fraudes como um serviço separado, não como uma lógica incorporada a um validador. O serviço deve se inscrever na atividade do livro-razão, enriquecê-la com o contexto de risco fora da cadeia, persistir as evidências e enviar transações de resposta somente por meio de contas que tenham permissões explícitas.

O livro-razão tem um controle incorporado: a governança pode exigir que toda transação contenha uma avaliação de risco de um mecanismo de pontuação aprovado. Ele vem desativado por padrão. Consulte [Exigir uma avaliação de risco](#require-a-risk-assessment).

## Modelo de monitoramento {#monitoring-model}

Um pipeline de monitoramento útil tem quatro etapas:

1. **Coletar** sinais do livro-razão e de operador a partir dos streams de eventos, das consultas e das métricas do Torii.
2. **Enriquecer** os eventos com o contexto fora da cadeia, como status do cliente, listas de contrapartes, identificadores de sessão da aplicação, limites esperados e IDs de casos.
3. **Detectar** comportamentos suspeitos com regras determinísticas, filas de análise ou pontuação de risco.
4. **Responder** alertando os operadores, pausando fluxos de trabalho do lado da aplicação, revogando permissões desnecessárias ou enviando transações compensatórias quando o seu processo de governança permitir.

Mantenha as decisões de política fora do consenso, a menos que todos os validadores precisem reproduzir a mesma decisão. A validação no ambiente de execução deve impor as permissões e a validade das transações. O monitoramento de fraudes deve explicar o risco, preservar evidências e ajudar os operadores a agir rapidamente.

## Sinais a coletar {#signals-to-collect}

Comece com inscrições restritas e adicione streams mais amplos somente para investigação:

| Sinal | Fonte | Uso |
| --- | --- | --- |
| Status das transações | Eventos de pipeline | Detectar rejeições repetidas, tentativas de autorização com falha e padrões de envio incomuns |
| Ciclo de vida e metadados das contas | Eventos de dados e consultas de contas | Detectar contas novas, mudanças de alias, atualizações de identidade e edições inesperadas de metadados |
| Saldos e transferências de ativos | Eventos de dados de ativos e consultas de ativos | Detectar movimentações de alto valor, dispersão rápida, esvaziamento de saldos e contrapartes incomuns |
| Papéis e permissões | Consultas de papéis e de permissões, eventos de dados de papéis | Detectar escalonamento de privilégios, concessões de emergência e acessos antigos de alto risco |
| Mudanças em gatilhos e contratos | Eventos de gatilhos, de contratos e do executor | Detectar novas automações, caminhos de execução alterados e atividade de atualização suspeita |
| Mudanças de configuração e de nós | Eventos de configuração e de nós | Detectar mudanças de governança que afetam a validação, a rede ou a visibilidade dos operadores |
| Integridade operacional | `/metrics` e rotas de status do Sumeragi | Distinguir comportamento suspeito de usuários de sobrecarga de nós, pressão nas filas ou falhas de rede |

Use [filtros de eventos](/pt/blockchain/filters.md) para não processar o stream de eventos inteiro quando uma regra só precisa de contas, ativos, papéis ou mudanças de configuração. Para uma reconciliação periódica, combine o stream com [consultas](/pt/blockchain/queries.md) paginadas, para que o monitor possa se recuperar após uma indisponibilidade.

Os streams de eventos são apenas em tempo real. Eles não têm cursor de reenvio; portanto, um monitor que se desconecta perde os eventos ocorridos nesse intervalo. Registre a altura do último bloco que você processou. Após uma reconexão, leia os blocos que faltam no stream de blocos em `/v1/blocks/stream` ou reconcilie com consultas. O stream de blocos exige a permissão `CanReadAllLedgerData`. Além disso, um monitor só vê eventos de um espaço de dados restrito se a conta dele tiver acesso de leitura a esse espaço de dados.

## Regras de detecção {#detection-rules}

As famílias de regras comuns incluem:

| Família de regras | Exemplo de condição | Resposta típica |
| --- | --- | --- |
| Velocidade | Uma conta transfere mais do que o valor ou o número esperado em uma janela curta | Alertar os analistas e pausar os saques dessa conta do lado da aplicação |
| Dispersão | Fundos passam de uma conta para muitas contas vistas pela primeira vez | Exigir aprovação manual antes de permitir mais transferências |
| Esvaziamento de saldo | Uma grande parcela do saldo de uma conta sai logo após uma mudança de chave, de alias ou de metadados | Escalar como possível tomada de controle da conta |
| Escalonamento de privilégios | Uma permissão ou um papel de alto risco é concedido fora de uma janela de mudanças | Alertar os operadores e analisar a transação de concessão |
| Pico de rejeições | Um signatário ou cliente produz repetidas transações rejeitadas | Verificar abuso de credenciais, erros de integração ou sondagem |
| Mudança de automação | Um gatilho, um contrato ou um objeto relacionado ao executor muda inesperadamente | Pausar os fluxos de trabalho dependentes até que a mudança seja analisada |
| Mudança sensível à governança | Ocorrem mudanças de nós, de configuração ou do estado do ambiente de execução sem um chamado aprovado | Comparar com o registro de governança e o processo de incidentes |

As regras devem ser explícitas quanto às evidências que exigem, à janela de tempo que avaliam, à ação que executam e à pessoa ou ao sistema que pode encerrar o caso. Os limiares que dependem do risco do cliente, do tipo de ativo ou da jurisdição devem ficar na configuração do seu serviço de monitoramento, não em scripts improvisados.

## Exigir uma avaliação de risco {#require-a-risk-assessment}

A governança pode ativar uma verificação de admissão com o parâmetro personalizado `fraud_admission_policy_v1`. A partir do bloco seguinte, todos os nós aplicam a mesma regra a todas as transações:

| Campo | Significado |
| ------------------------------ | ------------------------------------------------------------------- |
| `version` | Sempre `1` |
| `enabled` | Ativa a verificação. Por padrão, está desativada |
| `required_minimum_band` | Menor faixa de risco aceita. Se estiver ausente, nada é verificado |
| `missing_assessment_permitted` | Se uma transação sem avaliação ainda é aceita |
| `attesters` | Até 256 mecanismos de pontuação, cada um com um `engine_id` e uma chave pública |

O cliente obtém uma avaliação do serviço de pontuação antes de assinar e coloca o resultado nos metadados da transação:

| Chave de metadados | Valor |
| ---------------------------- | ---------------------------------------------------------------- |
| `fraud_assessment_band` | `low`, `medium`, `high` ou `critical` |
| `fraud_assessment_tenant` | Nome do provedor de pagamentos que solicitou a pontuação |
| `fraud_assessment_score_bps` | A pontuação, até 10.000. Deve corresponder à faixa |
| `fraud_assessment_envelope` | A `FraudAssessment` assinada, codificada em Norito, como base64 |
| `fraud_assessment_digest` | Hash da avaliação sem a assinatura, em hexadecimal |

O nó deriva a faixa esperada da pontuação em uma de duas escalas:

| A pontuação é | `low` | `medium` | `high` | `critical` |
| ------------- | ----------- | ----------- | ----------- | ------------ |
| 1.000 ou menos | 0-249 | 250-549 | 550-749 | 750-1.000 |
| Acima de 1.000 | 1.001-2.499 | 2.500-5.499 | 5.500-7.499 | 7.500-10.000 |

Use uma única escala no seu mecanismo de pontuação. Em uma escala de 0 a 10.000, evite pontuações de 1.000 ou menos, porque o nó as lê na escala menor: uma pontuação de 900 é `critical`.

O envelope e o digest são obrigatórios quando a política lista atestadores. Nesse caso, o nó verifica a assinatura do mecanismo, se a pontuação assinada é igual à pontuação dos metadados e o digest.

Conheça os limites antes de confiar nesta verificação:

- Ela rejeita uma faixa **abaixo** do mínimo. Com `required_minimum_band` definido como `low`, toda avaliação válida passa, inclusive `critical`. A verificação prova que um mecanismo pontuou algo. Ela não bloqueia pagamentos arriscados.
- O nó não lê a `decision` do mecanismo nem compara a avaliação com a transação. Uma avaliação assinada pode ser anexada a uma transação diferente. Seu serviço deve rejeitar a reutilização.
- Sem atestadores, a pontuação é apenas uma declaração do remetente.
- Os metadados são públicos. Use um pseudônimo para o provedor de pagamentos e nunca inclua dados de clientes.
- As operações incorporadas de pagamento e de liquidação privada não enviam metadados; portanto, uma política que exige uma avaliação as rejeita.

`[fraud_monitoring]` na configuração do nó contém apenas `service_endpoints`, `connect_timeout_ms` (500) e `request_timeout_ms` (1.500) do serviço de pontuação. Essas configurações não podem aceitar nem rejeitar uma transação.

Com a telemetria habilitada, `/metrics` informa os resultados da verificação:

| Métrica | O que conta |
| ------------------------------------ | -------------------------------------------------------------- |
| `fraud_psp_assessments_total` | Avaliações, por provedor de pagamentos e faixa |
| `fraud_psp_missing_assessment_total` | Transações sem avaliação, com a causa `missing` ou `permitted` |
| `fraud_psp_invalid_metadata_total` | Metadados malformados, por campo |
| `fraud_psp_attestation_total` | Resultados de assinatura e digest, por mecanismo |
| `fraud_psp_score_bps` | Distribuição das pontuações |

## Registros de risco das contas {#account-risk-records}

O livro-razão também pode armazenar uma política de multiplicador de taxas e um valor de risco para cada conta. Essa parte se chama Hijiri. Uma alteração exige a permissão `CanSetHijiriParameters`.

Esses registros não têm efeito sobre os pagamentos. Nenhum cálculo de taxa os lê, e eles não bloqueiam transações nem afetam os validadores. Não confie neles como controle de fraude.

## Controles de resposta {#response-controls}

Projete as ações de resposta antes de habilitar os alertas. Um caso de fraude de alta gravidade deve ter um caminho documentado da detecção à contenção:

- notificar os responsáveis de segurança, de operações e de negócio pelo domínio ou pela definição de ativo afetados
- preserve a altura do bloco, o hash do bloco, o hash da transação, a autoridade, a carga útil e o snapshot de consulta usados pela regra de detecção
- pausar as ações do lado da aplicação que ficam fora do livro-razão, como fluxos de trabalho de finalização de compra, saque, assinatura, ponte ou liquidação
- revogar papéis ou permissões que o plano de resposta a incidentes não justifique mais
- enviar transações posteriores ao livro-razão somente quando a política de governança e o modelo de permissões ativos permitirem
- rotacionar as chaves quando as evidências sugerirem o comprometimento de um signatário

Evite dar ao serviço de monitoramento um acesso de escrita amplo. Use uma conta técnica dedicada com o menor conjunto de permissões necessário para as ações de resposta que ela pode executar. A aprovação humana deve continuar fazendo parte de qualquer fluxo de trabalho que possa movimentar ativos, mudar permissões ou alterar a configuração que afeta os validadores.

## Evidências e retenção {#evidence-and-retention}

Armazene as evidências do monitoramento em um sistema somente de acréscimo, separado do diretório de dados do validador. Cada alerta deve incluir:

- nome e filtro do stream de eventos
- altura e hash do bloco
- hash da transação e autoridade
- ID da conta, do domínio, do ativo, do papel, do gatilho ou da configuração afetados
- carga útil bruta do evento ou um hash canônico dela
- snapshots das consultas usadas para enriquecer o alerta
- nome, versão, limiar e pontuação da regra e decisão do analista

Não armazene notas sensíveis de investigação como metadados públicos do livro-razão, a menos que a política de governança de dados da rede permita isso explicitamente. Se precisar vincular um caso fora da cadeia ao estado na cadeia, prefira um identificador de caso, uma atestação assinada ou um compromisso de hash que não exponha detalhes privados.

## Lista de verificação da implementação {#implementation-checklist}

- Habilite o perfil de telemetria necessário para `/metrics` e para as rotas de operador.
- Inscreva-se nos streams de eventos do Torii com filtros restritos para os objetos que você monitora.
- Persista a altura do último bloco processado e preencha as lacunas após uma reconexão.
- Reconcilie os streams com consultas paginadas em intervalos regulares.
- Mantenha os limiares de risco e as listas de permissões em uma configuração sob controle de versão.
- Teste as regras de alerta com blocos históricos antes de habilitar ações automatizadas.
- Use contas técnicas dedicadas para as ações de resposta.
- Analise periodicamente as concessões de papéis e de permissões.
- Inclua os alertas do monitoramento de fraudes no processo de resposta a incidentes.

## Páginas relacionadas {#related-pages}

- [Eventos](/pt/blockchain/events.md)
- [Receber eventos em tempo real](/pt/cookbook/stream-events.md)
- [Filtros](/pt/blockchain/filters.md)
- [Consultas](/pt/blockchain/queries.md)
- [Permissões](/pt/blockchain/permissions.md)
- [Desempenho e métricas](/pt/guide/advanced/metrics.md)
- [Endpoints do Torii](/pt/reference/torii-endpoints.md)
- [Segurança operacional](/pt/guide/security/operational-security.md)
