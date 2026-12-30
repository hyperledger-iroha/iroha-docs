---
translation_locale: pt
translation_source: /guide/advanced/metrics.md
translation_source_hash: 56ee8f65049625c1541eddcc079237aea261c5d3744205fb81deca0c55c85ff1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Desempenho e métricas {#performance-and-metrics}

O desempenho do Iroha depende da carga de trabalho, da topologia dos validadores, das condições da rede e das configurações de consenso. Por isso, um número isolado de TPS só é útil quando está associado a uma execução de benchmark com uma configuração fixa.

Para o planejamento de capacidade, trate o desempenho como uma faixa de operação:

- a rede aceita a taxa de transações solicitada
- a latência de confirmação, ou seja, o tempo entre a execução de uma proposta e a confirmação do bloco dela, permanece dentro do limite previsto
- as filas de transações permanecem limitadas
- o consenso não depende de repetidas mudanças de visão nem de caminhos de recuperação

Use esta página para estimar se uma implantação está em um estado de desempenho alto, médio ou baixo para um determinado número de nós, limiar de latência de rede e TPS alvo.

## O que medir {#what-to-measure}

Comece pelo snapshot público do nó e pela coleta do Prometheus; depois, use a CLI para obter o estado do consenso com autenticação de operador. A chave de operador deve ser permitida pelo nó de destino e só é carregada em tempo de execução. O caminho dela deve ser absoluto, e somente o proprietário pode ter acesso de leitura ao arquivo. Uma rede local criada com `kagami localnet generate` já tem uma chave pronta para uso:

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -s -H 'Accept: application/json' "$TORII/status" | jq .
curl -s "$TORII/metrics" > metrics.prom

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics

iroha --config ./localnet/client.toml ledger parameter list all
```

`ops sumeragi lanes` mostra o mesmo status para cada pista de consenso, e `ops sumeragi evidence list` mostra as condutas indevidas de validadores que foram registradas.

A Taira pública é útil para aprender o formato dos snapshots anônimos de um nó. Seus diagnósticos de operador ficam intencionalmente indisponíveis sem uma chave de operador da Taira:

```bash
TAIRA=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA/v1/time/now" \
  | jq '{now, offset_ms}'
```

Não use observações da rede de testes pública como números de capacidade de produção para a sua própria implantação.

O que um nó mostra depende de `telemetry_profile` no arquivo do nó:

| Perfil | `/status` | Status, pistas e diagnósticos assinados | `/metrics` | Parâmetros de consenso assinados |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | não | não | não | não |
| `operator` (padrão) | sim | sim | não | não |
| `extended` | sim | sim | sim | não |
| `developer` | sim | sim | não | sim |
| `full` | sim | sim | sim | sim |

```toml
telemetry_profile = "full"
```

`/status` e `/metrics` não exigem assinatura; portanto, não os exponha à internet sem controle de acesso. As redes locais geradas usam `extended`. Nelas, `ops sumeragi params` é recusado até que você selecione `full`, mas `iroha ledger parameter list all` lê os mesmos parâmetros na cadeia.

## Faixas de desempenho {#performance-bands}

Use estas faixas para uma execução observada com vazão alvo de `Y` TPS e limite de latência de `L` milissegundos. Execute a carga de trabalho por tempo suficiente para incluir o aquecimento, o estado estável e pelo menos um período do pico de carga esperado.

| Faixa | Condições | Significado |
| --- | --- | --- |
| Alta | A vazão aceita é igual ou superior a `Y`, a latência de confirmação p95 está abaixo de `0.8 * L`, as filas permanecem abaixo de 10% da capacidade e os contadores de mudanças de visão/recuperação não aumentam | A implantação tem folga para a carga de trabalho solicitada |
| Média | A vazão aceita está próxima de `Y`, a latência de confirmação p95 está abaixo de `L`, as filas estão estáveis abaixo de 50% da capacidade e as mudanças de visão são raras | A implantação funciona, mas tem tolerância limitada a picos |
| Baixa | A vazão aceita está abaixo de `Y`, a latência de confirmação p95 ultrapassa `L`, as filas crescem durante a execução ou os contadores de mudanças de visão/contrapressão aumentam continuamente | A carga de trabalho solicitada ultrapassa pelo menos um gargalo |

A regra principal é a direção da fila. Se o TPS enviado for maior que o TPS confirmado e a fila continuar crescendo, a implantação está sobrecarregada, mesmo que amostras curtas pareçam saudáveis.

## Número de nós e quórum {#node-count-and-quorum}

Mais validadores melhoram a tolerância a falhas, mas aumentam os custos de coordenação, de assinaturas e de distribuição na rede. O protocolo Sumeragi da primeira versão exige:

- um comitê de votação com exatamente `n = 3f + 1`
- `4 <= n <= 31`, portanto os tamanhos válidos são 4, 7, 10 e assim por diante
- um quórum de confirmação de `2f + 1`
- nós observadores sincronizam blocos, mas não votam nem propõem

| Validadores | Falhas toleradas | Quórum de confirmação | Observação sobre a capacidade |
| --- | --- | --- | --- |
| 4 | 1 | 3 | Mínimo comum para tolerar uma falha |
| 7 | 2 | 5 | Mais resiliente, com mais tráfego de votos e de propagação |
| 10 | 3 | 7 | Custo de coordenação maior; o ajuste da rede e da entrada de tráfego importa mais |
| 31 | 10 | 21 | Comitê máximo da primeira versão; meça com cuidado o custo de coordenação e de assinaturas |

A geração do gênesis e a validação na inicialização rejeitam tamanhos de comitê não conformes; não faça benchmarks de uma topologia que a versão não possa admitir.

Ao avaliar "X nós", separe os validadores votantes dos observadores. Adicionar observadores geralmente custa menos do que adicionar validadores, mas os observadores também consomem gossip de blocos, sincronização de blocos, disco e largura de banda da rede.

## Fatores que influenciam o desempenho {#factors-that-influence-performance}

### Formato da carga de trabalho {#workload-shape}

O mesmo TPS pode ser barato ou caro, dependendo do que cada transação faz. Registre:

- o número de instruções por transação
- o número de assinaturas e os algoritmos de assinatura
- o tamanho da transação em bytes e o tamanho da carga útil descomprimida
- a proporção entre leituras e escritas
- o tamanho dos metadados e as operações com ativos
- o custo de execução de contratos inteligentes, gatilhos e da IVM
- a carga de consultas executada nos mesmos nós

Pequenas transações de transferência não representam cargas de trabalho com uso intenso de contratos ou de metadados.

### Cadência do consenso {#consensus-cadence}

O snapshot dos parâmetros efetivos do Sumeragi contém a cadência de blocos imutável e assinada e o limite de desvio do relógio:

- `block_cadence_ms`
- `max_clock_drift_ms`

Inspecione-os com:

```bash
iroha --config ./localnet/client.toml ledger parameter list all | jq .sumeragi
```

`block_cadence_ms` é fixado pelo gênesis assinado e não pode mudar; não é um parâmetro de ajuste em operação. Compare redes com entradas de gênesis assinado diferentes somente como cenários de benchmark separados. Quando surgem mudanças de visão, buscas de cargas úteis ausentes ou contrapressão, uma cadência mais curta geralmente torna a sobrecarga mais visível em vez de aumentar a vazão sustentável.

### Limites de candidatos e de entrada {#candidate-and-ingress-bounds}

O tamanho de um bloco é um parâmetro na cadeia; assim, todos os validadores aplicam os mesmos limites: o número máximo de transações (`max_transactions` nos parâmetros de bloco) e a maior carga útil (`max_block_bytes` nos parâmetros do Sumeragi).

Os ajustes de tempo são locais a cada nó. Não os defina, a menos que uma medição mostre um problema. Cada um assume um valor padrão adequado ao número de validadores:

| Configuração do nó | O que controla |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | Espera antes que um nó desista de um líder (2.000 ms, ou 3.000 ms a partir de 10 validadores) |
| `sumeragi.view_timeout_max_ms` | Maior espera após falhas repetidas (30.000 ms) |
| `sumeragi.build_timeout_ms` | Tempo que um líder pode gastar na montagem de um bloco |
| `sumeragi.rebroadcast_interval_ms` | Frequência com que um nó reenvia seu estado de consenso |
| `sumeragi.fetch_retry_ms` | Tempo antes de pedir a outro nó um corpo de bloco ausente |
| `sumeragi.sync_batch`, `sumeragi.sync_retry_ms` | Tamanho e tempo de nova tentativa das requisições de sincronização de blocos atrasados |
| `sumeragi.max_observers` | Número de observadores que um nó acompanha (64) |

O nó verifica esses valores em conjunto na inicialização e recusa uma combinação que possa impedir o avanço. Compare o snapshot de diagnóstico com a memória do processo e com as métricas do Sumeragi abaixo antes de alterar um valor por vez:

```bash
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

### Condições da rede {#network-conditions}

O desempenho do consenso é sensível a:

- RTT entre os validadores
- jitter e perda de pacotes
- largura de banda para as cargas úteis dos blocos. O líder divide cada carga útil em fragmentos com código de apagamento (Reed-Solomon, RS16); por isso, os validadores enviam mais bytes do que o bloco contém
- links assimétricos entre regiões
- comportamento de NAT, firewall ou nós de retransmissão que atrasa a conectividade entre os nós

Como regra de planejamento, defina um limite de latência alto o suficiente para cobrir várias viagens de ida e volta entre validadores, além do tempo de execução e de gravação em disco. Se o RTT p95 da rede já estiver próximo da latência de confirmação p95 desejada, a meta não é realista.

### Filas e limites de admissão {#queues-and-admission-limits}

As configurações de admissão e de fila definem quanta pressão de pico um nó pode absorver:

- `queue.capacity`
- `queue.capacity_per_user`
- `queue.max_retained_bytes`
- `queue.transaction_time_to_live_ms`
- os limites de transação do gênesis, como o máximo de assinaturas, instruções, bytes e bytes descomprimidos
- limites das filas P2P, como `network.p2p_queue_cap_high` e `network.p2p_queue_cap_low`

Uma fila de alta capacidade pode esconder a sobrecarga por algum tempo, mas não aumenta a vazão sustentável. Uma fila estável é saudável; uma fila que cresce é trabalho acumulado.

### Hardware e armazenamento {#hardware-and-storage}

Meça todos os validadores, não apenas o líder:

- a saturação da CPU durante a validação, a verificação de assinaturas e a execução
- a pressão de memória causada por filas, snapshots e buffers de recuperação de cargas úteis
- a latência de escrita em disco para o armazenamento de blocos e os snapshots
- a saturação da rede na transmissão/recepção
- as configurações opcionais de aceleração por hardware, quando usadas pela carga de trabalho

O validador votante mais lento pode determinar a latência de cauda da rede.

## Sinais do Prometheus {#prometheus-signals}

Os nomes das métricas vêm do [catálogo de telemetria](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_telemetry/src/metrics/catalog_v2.tsv) incluído no repositório. A disponibilidade das séries e a amostragem ainda dependem dos recursos de compilação e de `telemetry_profile`; portanto, inspecione `/metrics` no nó de destino antes de criar um painel.

As séries do Sumeragi têm um rótulo `lane`. O valor dele é `global` para a cadeia principal ou o número de uma pista.

Os sinais comuns incluem:

| Sinal | Exemplos no Prometheus | O que observar |
| --- | --- | --- |
| Vazão aceita | `sum(rate(txs{type="accepted"}[5m]))` | Deve atingir ou superar o TPS alvo em estado estável |
| Rejeições | `sum(rate(txs{type="rejected"}[5m]))` | Devem poder ser explicadas pelo plano de teste |
| Latência de confirmação | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_commit_latency_ms_bucket[5m])))` | Compare p95/p99 com o limite de latência previsto |
| Latência de aplicação | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_apply_latency_ms_bucket[5m])))` | Tempo entre a confirmação e o armazenamento durável; discos lentos o aumentam |
| Avanço | `sumeragi_committed_height`, `sumeragi_applied_height` | Os dois devem subir juntos sob carga |
| Profundidade da fila | `queue_size`, `sumeragi_tx_queue_depth` | Deve permanecer limitada durante o pico de carga |
| Saturação da fila | `sumeragi_tx_queue_saturated` | Valores diferentes de zero mantidos por algum tempo significam sobrecarga |
| Mudanças de visão | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | Valores crescentes indicam problemas de tempo, topologia, carga útil ou rede |
| Mensagens descartadas | `sum by (lane, queue) (rate(sumeragi_dropped_total[5m]))`, `p2p_dropped_posts`, `p2p_dropped_broadcasts` | Descartes sob carga costumam explicar picos de latência |
| Sincronização e corpos ausentes | `sum by (lane, kind) (rate(sumeragi_fetch_requests_total[5m]))` | Uma taxa constante significa que faltam continuamente ao nó blocos (`sync`) ou corpos de bloco (`body`) |
| Consenso parado | `sumeragi_halted` | Qualquer valor 1 exige um operador; o rótulo `reason` informa o motivo |
| Assinatura | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Mostra se este nó vota. Um validador com uma chave não ancorada não assina |

Nos nós compilados a partir de [`cc18295e96`](https://github.com/hyperledger-iroha/iroha/commit/cc18295e9677e079d2e3eabe283e80e5e31bd7f3), a métrica `torii_websocket_connections_active` conta as conexões WebSocket desde a conclusão da troca de protocolo até a desconexão. Selecione `stream="blocks"` para `/v1/blocks/stream` e `stream="events"` para `/v1/events/ws`. A revisão `ccca3ef0fa` usada como base deste guia não expõe essa métrica.

Quando um valor existe apenas em `/v1/sumeragi/status`, como o líder atual, capture o snapshot JSON nos mesmos artefatos de execução que a coleta do Prometheus.

A árvore de código-fonte inclui um painel do Grafana, [`sumeragi_consensus.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/grafana/sumeragi_consensus.json), e alertas do Prometheus, [`sumeragi_rules.yml`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/alerts/sumeragi_rules.yml), para essas séries. Os alertas cobrem consenso parado, confirmações paralisadas, um nó à espera de aplicar um bloco e uma chave não ancorada.

Para uma visualização rápida sem o Prometheus, `iroha_monitor` mostra no terminal o estado de um ou mais nós:

```bash
cargo run -p iroha_monitor -- --attach http://127.0.0.1:8080
```

## Fluxo de trabalho de estimativa {#estimation-workflow}

1. Defina o cenário:
   - número de validadores e número de observadores
   - modo de consenso
   - TPS alvo
   - limites de latência de confirmação p95 e p99
   - composição das transações
   - RTT, jitter e largura de banda esperados da rede
2. Registre a configuração efetiva:

   ```bash
   iroha --config ./localnet/client.toml ledger parameter list all \
     > artifacts/parameters.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi status \
     > artifacts/sumeragi-status.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi diagnostics \
     > artifacts/sumeragi-diagnostics.json
   ```

3. Execute a carga de trabalho com o TPS alvo.
4. Capture o status e as métricas no início, no meio e no fim da execução.
5. Classifique a execução com a tabela de faixas de desempenho.
6. Se a faixa for Média ou Baixa, altere um fator por vez e repita.

## Modelo de relatório de benchmark {#benchmark-report-template}

Publique números de desempenho somente com contexto suficiente para reproduzi-los:

- commit, versão e flags de recursos do Iroha
- números de validadores e de observadores
- modo de consenso e cadência de blocos assinada
- comitê exato de `3f + 1`, quórum e lista de observadores
- limites de bloco na cadeia, ajustes de tempo de `sumeragi` e limites de `network` e `queue`
- perfil de telemetria
- detalhes de hardware, armazenamento e sistema operacional (OS)
- premissas de RTT, jitter, perda e largura de banda da rede
- composição das transações e tamanhos das cargas úteis
- TPS oferecido e duração da execução
- TPS aceito/rejeitado
- latência de confirmação p50/p95/p99
- profundidade e saturação da fila
- mudanças de visão, mensagens descartadas e requisições de sincronização
- utilização de CPU, memória, disco e rede por validador

Sem esses detalhes, um número de TPS deve ser tratado apenas como um relato isolado.

## Páginas relacionadas {#related-pages}

- [Testes de caos com o Izanami](./chaos-testing.md)
- [Endpoints do Torii](../../reference/torii-endpoints.md)
- [Operar o Iroha 3 pela CLI](../../get-started/operate-iroha-via-cli.md)
- [Referência da configuração do nó](../../reference/peer-config/params.md)
