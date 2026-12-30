---
translation_locale: pt
translation_source: /guide/advanced/chaos-testing.md
translation_source_hash: 456f768fa98afb0c0ac8d40089c9a7bcf7297f8b1b9870de2fc4f570edac89fd
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Testes de caos com o Izanami {#chaos-testing-with-izanami}

Izanami é uma ferramenta de testes de caos do workspace upstream do Iroha. Ela inicia um cluster local descartável do Iroha, envia uma carga de trabalho configurável e injeta falhas em nós selecionados para que os operadores possam verificar se a rede continua avançando sob falhas controladas.

Use o Izanami para verificações de resiliência antes da produção, reprodução de regressões e ajuste do consenso. Não o aponte para uma rede de produção: a ferramenta foi projetada para controlar totalmente os nós que inicia, o que inclui reiniciar nós, apagar o armazenamento, criar partições temporárias entre nós confiáveis e gerar pressão local de CPU ou de disco.

## Pré-requisitos {#prerequisites}

Execute o Izanami a partir do [repositório de código-fonte do Iroha](https://github.com/hyperledger-iroha/iroha), não deste repositório de documentação:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build -p izanami
```

O binário precisa de autorização explícita para criar e manipular nós em rede. Passe `--allow-net` em toda execução sem a TUI ou habilite `allow_net` na TUI.

```bash
cargo run -p izanami -- --allow-net --peers 4 --faulty 1 --duration 120s
```

Para uma configuração interativa da execução:

```bash
cargo run -p izanami -- --tui --allow-net
```

O Izanami salva as configurações de cada execução no diretório de configuração do usuário. A TUI parte das configurações salvas, e as flags que você passar têm precedência sobre elas. Execuções sem `--tui` usam somente as flags e seus valores padrão. Revise as configurações exibidas antes de iniciar uma execução.

## Execução de referência {#baseline-run}

Comece com uma linha de base reproduzível antes de adicionar falhas graves:

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --target-blocks 100 \
  --progress-interval 15s \
  --progress-timeout 120s \
  --latency-p95-threshold 2s \
  --tps 15 \
  --max-inflight 32 \
  --submitters 1 \
  --seed 42
```

`--peers` deve ser um tamanho válido de grupo de validadores, com `3f + 1` nós: 4, 7, 10 e assim por diante, até 31. `--faulty` não pode exceder `f`; portanto, uma execução com quatro nós permite um nó com falha.

Esta execução só tem sucesso se o cluster atingir o número de blocos solicitado, continuar avançando dentro do timeout e permanecer abaixo do limiar opcional do intervalo de blocos p95.

Registre junto com os logs o comando, a semente, o commit do Iroha, o número de nós, o número de nós com falha, o perfil da carga de trabalho, o TPS alvo e o limiar de latência. Sem esses valores, outro operador não consegue reproduzir o mesmo padrão de falhas.

## Perfis de carga de trabalho {#workload-profiles}

O Izanami tem dois perfis de carga de trabalho:

| Perfil | Use-o para | Observações |
| -------- | -------------------------------------------------- | -------------------------------------- |
| `stable` | Execuções longas de resistência e verificações de desempenho reproduzíveis | Favorece receitas seguras para execução |
| `chaos` | Cobertura dos caminhos de falha | Inclui receitas intencionalmente inválidas |

Use primeiro o perfil estável:

```bash
cargo run -p izanami -- --allow-net --workload-profile stable --seed 42
```

Mude para o perfil de caos quando já entender bem a linha de base:

```bash
cargo run -p izanami -- --allow-net --workload-profile chaos --seed 42
```

As receitas de implantação de contratos ficam desabilitadas nas execuções estáveis, a menos que sejam permitidas explicitamente:

```bash
cargo run -p izanami -- \
  --allow-net \
  --workload-profile stable \
  --allow-contract-deploy-in-stable
```

Use `--nexus` quando a execução precisar usar os padrões incorporados da SORA Nexus do workspace upstream. Esses padrões também selecionam o consenso NPoS.

Passe `--diagnostic-dir <DIR>` para guardar uma cópia dos diagnósticos dos nós. O Izanami apaga o cluster quando a execução termina.

## Controles de falhas {#fault-controls}

Quando `--faulty` é maior que zero, pelo menos um cenário de falha deve estar habilitado. As opções de falha vêm habilitadas por padrão, e as flags booleanas podem ser desabilitadas com `=false`. O Izanami aguarda entre 5 e 20 segundos entre as falhas; altere o intervalo com `--fault-interval-min` e `--fault-interval-max`.

| Falha | Flag da CLI | O que exercita |
| ------------------------ | ------------------------------------------ | ------------------------------------------ |
| Queda e reinício | `--fault-enable-crash-restart` | Perda e recuperação de processos de nós |
| Apagar o armazenamento e reiniciar | `--fault-enable-wipe-storage` | Recuperação quando falta o estado local |
| Spam de transações inválidas | `--fault-enable-spam-invalid-transactions` | Caminhos de admissão e de rejeição |
| Latência de rede | `--fault-enable-network-latency` | Gossip lento entre os nós |
| Partição de rede | `--fault-enable-network-partition` | Isolamento temporário de nós confiáveis |
| Sobrecarga de CPU | `--fault-enable-cpu-stress` | Pressão local sobre a validação e o agendamento |
| Saturação de disco | `--fault-enable-disk-saturation` | Pressão sobre o armazenamento local |

Para uma execução somente com partição de rede:

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --fault-window-start 60s \
  --fault-window-end 180s \
  --tps 15 \
  --submitters 1 \
  --max-inflight 32 \
  --fault-enable-crash-restart=false \
  --fault-enable-wipe-storage=false \
  --fault-enable-spam-invalid-transactions=false \
  --fault-enable-network-latency=false \
  --fault-enable-network-partition=true \
  --fault-enable-cpu-stress=false \
  --fault-enable-disk-saturation=false \
  --seed 42
```

Use `--fault-window-start` e `--fault-window-end` para manter um período controlado de estado estável antes e depois da falha injetada. Isso facilita distinguir o ruído da inicialização do efeito da falha.

## Formatos de cenário {#scenario-shapes}

O [catálogo de cenários do Izanami](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/izanami_communication_vulnerabilities.md) do upstream associa formas comuns de falha de comunicação em blockchains a perfis da CLI. Você pode modelá-las com as mesmas flags:

| Cenário | Formato típico |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Carga direcionada | `--faulty 0`, `--tps` alto, um único remetente, `--max-inflight` alto |
| Falha transitória | Habilite queda/reinício somente dentro de uma janela de falhas limitada |
| Parada e recuperação | Use o maior valor de `--faulty` que o número de nós permitir, com queda/reinício |
| Isolamento do líder | Use exatamente um nó com falha, somente com a falha de partição de rede; o Izanami segue a telemetria de líder do Sumeragi |

O Izanami não pode descartar pacotes de rede; portanto, não reproduz cenários de perda de pacotes.

Para executar o conjunto inteiro, use o script de matriz da árvore de código-fonte:

```bash
scripts/run_izanami_communication_vulnerability_matrix.sh --mode quick
```

Altere uma variável por vez. Se você mudar o número de nós, o perfil da carga de trabalho, a janela de falhas e o TPS na mesma execução, será difícil interpretar o resultado.

## O que observar {#what-to-watch}

Durante a execução, observe os mesmos sinais usados na validação de desempenho:

- o avanço da altura dos blocos em todos os nós em execução
- as transações enviadas, aceitas, rejeitadas e com timeout
- profundidade da fila, saturação da fila e contrapressão dos endpoints
- mudanças de visão e votos de timeout
- requisições de blocos e corpos de bloco ausentes
- a saturação de CPU, memória, disco e rede no host que executa os nós

A última linha de log `izanami::summary` informa o resultado da execução. Para ver mais da atividade do próprio Izanami, aumente o nível de log com `--log-filter` ou `RUST_LOG`:

```bash
RUST_LOG=izanami=debug cargo run -p izanami -- --allow-net --seed 42
```

Compare os intervalos de bloco p95 com `sumeragi_commit_latency_ms`, os contadores de mudanças de visão e a pressão sobre a fila antes de alterar as configurações de tempo. Consulte [Desempenho e métricas](./metrics.md#prometheus-signals).

## Interpretar os resultados {#interpreting-results}

Considere uma execução saudável quando todos os nós selecionados continuarem confirmando blocos, o trabalho pendente não crescer sem limite e as falhas deixarem de causar nova atividade de recuperação depois que a janela configurada terminar.

Considere que uma execução falhou quando:

- o avanço dos blocos fica parado por mais tempo que `--progress-timeout`
- as alturas dos nós divergem e não voltam a convergir
- a latência p95 ultrapassa `--latency-p95-threshold`
- as filas crescem durante o restante da execução depois que uma janela de falhas termina
- as transações rejeitadas ou com timeout não são explicadas pela carga de trabalho selecionada
- a recuperação após o reinício de nós, a eliminação do armazenamento ou uma partição exige limpeza manual

Após uma falha, execute novamente com a mesma semente e um tipo de falha a menos. Isso mantém reproduzíveis a carga de trabalho e os tempos enquanto reduz as causas possíveis.

## Páginas relacionadas {#related-pages}

- [Desempenho e métricas](./metrics.md)
- [Executar o Iroha em bare metal](./running-iroha-on-bare-metal.md)
- [Endpoints do Torii](../../reference/torii-endpoints.md)
