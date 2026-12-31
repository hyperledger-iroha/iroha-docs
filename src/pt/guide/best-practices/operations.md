---
translation_locale: pt
translation_source: /guide/best-practices/operations.md
translation_source_hash: 08b7cd72ef330f75260c2d29121e61be5cdcf44bd0121ef4f629bab2677c04ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex+reviewed-first-release-source-amendment
---

# Operações {#operations}

Prontidão operacional significa que a rede pode ser observada, alterada, salva em backup e recuperada sem depender de acesso improvisado aos hosts de validadores.

## Observabilidade {#observability}

- Escolha o perfil de telemetria de forma intencional. O padrão, `operator`, atende `/status` e também as rotas de status do Sumeragi para requisições assinadas por uma chave de operador. Use `extended` quando `/metrics` for necessário e `full` em execuções de teste que também precisem das rotas de desenvolvedor.
- Exiba em painéis a vazão aceita, a vazão rejeitada, a latência de confirmação, a profundidade da fila, a saturação da fila, as mudanças de visão, as mensagens de consenso descartadas e a pressão sobre o armazenamento.
- Mantenha os snapshots de status, as coletas de métricas, os logs e a configuração de implantação no mesmo conjunto de artefatos do incidente ou do benchmark.
- Emita alertas para crescimento contínuo da fila, picos inesperados de rejeições, altura de bloco estagnada, mudanças de visão frequentes e mudanças na integridade dos nós.

Consulte [Desempenho e métricas](/pt/guide/advanced/metrics.md).

## Guias de operação (runbooks) {#runbooks}

- Escreva procedimentos operacionais para reiniciar pares de rede e tratar degradação da Torii, comprometimento de chaves, erros de permissão, esgotamento do patrocinador de taxas, filas travadas e sintomas de partição da rede.
- Inclua verificações exatas somente leitura antes das operações de escrita, especialmente para registro de nós, concessões de permissão e mudanças de parâmetros.
- Mantenha os contatos de emergência e as regras de escalonamento fora do repositório da documentação se eles contiverem dados operacionais privados.
- Revise os runbooks após cada incidente, ensaio ou atualização importante.

Consulte [Segurança operacional](/pt/guide/security/operational-security.md).

Compare várias amostras de nós diferentes. Os exemplos usam uma rede local.

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

### Consenso parado {#stalled-consensus}

`blocks` é a altura do livro-razão, `peers` conta os nós conectados e `queue_size` conta as transações que estão aguardando. Os validadores não criam blocos vazios, então é normal que a altura não mude em uma rede ociosa.

Se houver trabalho na fila e a altura parar em todos os nós, verifique o quórum e restabeleça a conectividade. Acione a equipe de plantão se as confirmações não forem retomadas.

::: details Verificações rápidas · Sumeragi

Comece pelo snapshot público do nó e pela coleta do Prometheus; depois, use a CLI para obter o estado do consenso com autenticação de operador. A chave de operador deve ser permitida pelo nó de destino e só é carregada em tempo de execução. O caminho dela deve ser absoluto, e somente o proprietário pode ter acesso de leitura ao arquivo. Uma rede local criada com `kagami localnet generate` já tem uma chave pronta para uso:

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -fsS -H 'Accept: application/json' "$TORII/status" | jq .
curl -fsS "$TORII/metrics" | grep -E '^sumeragi_(halted|committed_height|applied_height)'

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

:::

| Sinal | Exemplos no Prometheus | O que observar |
| --- | --- | --- |
| Avanço | `sumeragi_committed_height`, `sumeragi_applied_height` | Os dois devem subir juntos sob carga |
| Mudanças de visão | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | Valores crescentes indicam problemas de tempo, topologia, carga útil ou rede |
| Consenso parado | `sumeragi_halted` | Qualquer valor 1 exige um operador; o rótulo `reason` informa o motivo |

[Número de nós e quórum](/pt/guide/advanced/metrics.md#node-count-and-quorum) · [O que medir](/pt/guide/advanced/metrics.md#what-to-measure)

### O Torii está lento ou indisponível {#torii-degraded}

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/readyz` retorna `Ready` quando a admissão ao consenso está disponível. Ele retorna `503` enquanto o driver de consenso está ausente ou parado, quando o nó opera no modo de emergência Fast ou quando uma ponte ISO 20022 habilitada não consegue persistir seus registros de auditoria. Use `/readyz` para controlar o tráfego e `/livez` para decidir sobre reinicializações.

**Verificar**

Retire do serviço os nós que não estiverem prontos. Se apenas as leituras externas falharem, verifique o proxy. Restabeleça o tráfego após obter `Ready` e uma leitura bem-sucedida.

### Saturação da fila {#queue-saturation}

A regra principal é a direção da fila. Se o TPS enviado for maior que o TPS confirmado e a fila continuar crescendo, a implantação está sobrecarregada, mesmo que amostras curtas pareçam saudáveis.

::: details Verificações rápidas · /metrics

```bash
curl -fsS --max-time 10 http://127.0.0.1:8080/metrics | grep -E '^(queue_size|sumeragi_tx_queue_(depth|saturated))'
```

| Perfil | `/status` | Status, pistas e diagnósticos assinados | `/metrics` | Parâmetros de consenso assinados |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | não | não | não | não |
| `operator` (padrão) | sim | sim | não | não |
| `extended` | sim | sim | sim | não |
| `developer` | sim | sim | não | sim |
| `full` | sim | sim | sim | sim |

:::

| Sinal | Exemplos no Prometheus | O que observar |
| --- | --- | --- |
| Profundidade da fila | `queue_size`, `sumeragi_tx_queue_depth` | Deve permanecer limitada durante o pico de carga |
| Saturação da fila | `sumeragi_tx_queue_saturated` | Valores diferentes de zero mantidos por algum tempo significam sobrecarga |

**Verificar**

Reduza os envios e as novas tentativas. Retome aos poucos quando a fila esvaziar, a saturação cessar e os blocos avançarem.

### Recuperar um validador {#validator-recovery}

Se o armazenamento estiver intacto, corrija os erros de configuração e reinicie normalmente. Se houve perda de dados, siga o procedimento de restauração abaixo.

```bash
iroha3d --config node/config.toml --check-config
```

Valida a configuração resolvida e o material de gênesis disponível e, em seguida, encerra sem vincular sockets de rede. O daemon exibe `Ready` quando a configuração e o gênesis são válidos, ou `Pending` quando a configuração é válida, mas o bloco gênesis não está disponível localmente. Assim como em uma inicialização real, uma identidade ausente de transporte SoraNet ou de streaming é criada antes.

::: warning `--sumeragi-assert-fresh-key`
Nunca use essa opção para um validador que perdeu seus dados. Um validador assim não assina nada até que os nós em execução tenham registrado sua chave novamente. Em um pacote de `kagami localnet generate`, crie o arquivo vazio `nodes/peerN/state/sumeragi-reanchor` para iniciar o validador uma vez dessa maneira.
:::

**Verificar**

Confirme que o nó se sincronizou com os demais e voltou a votar antes de intervir em outro validador.

| Sinal | Exemplos no Prometheus | O que observar |
| --- | --- | --- |
| Avanço | `sumeragi_committed_height`, `sumeragi_applied_height` | Os dois devem subir juntos sob carga |
| Assinatura | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Mostra se este nó vota. Um validador com uma chave não ancorada não assina |

### Restaurar um backup {#restore-backup}

Pare o validador original. Verifique a cópia restaurada offline. Se qualquer verificação falhar, mantenha o validador parado e acione a equipe de plantão.

Valide as restaurações em hosts que não sejam de produção. Com o nó parado, execute `iroha3d --config <file> --check-storage` para confirmar que os blocos podem ser lidos e `--check-replay` para executá-los novamente e comparar os resultados com os certificados.

```bash
iroha3d --config node/config.toml --check-storage && \
  iroha3d --config node/config.toml --check-replay
```

Depois de restaurar ou clonar os dados de um validador, inicie-o uma vez com `--sumeragi-storage-restored`. Restaure no máximo `f` validadores por vez.

**Verificar**

Confirme que o nó se sincronizou com os demais e voltou a votar antes de intervir em outro validador.

[`--sumeragi-storage-restored`](/pt/reference/iroha3d-cli.md#arg-sumeragi-storage-restored)

## Backups e recuperação {#backups-and-recovery}

- Faça backup do armazenamento do nó de acordo com o ponto de recuperação exigido pela implantação. Pare o nó primeiro, para que a cópia seja consistente.
- Deixe `<data_dir>/state/kura-sumeragi-records` fora de todos os backups e imagens de disco. Esses são os registros de segurança de assinatura do validador, e uma cópia antiga não pode impedi-lo de votar duas vezes.
- Mantenha recuperáveis o gênesis assinado, os metadados de versão, a configuração dos nós e os registros de custódia de chaves, mesmo que um host de validador esteja indisponível.
- Documente se um procedimento de recuperação sincroniza a partir de outros nós, restaura a partir de um backup ou substitui um nó com falha por uma nova identidade.
- Nunca teste procedimentos de restauração pela primeira vez durante um incidente em produção.

[Restaurar um backup](#restore-backup)

## Gestão de mudanças {#change-management}

- Trate as mudanças de configuração na cadeia como transações que exigem revisão, leituras de verificação prévia, autorização e verificação posterior à mudança.
- Altere as configurações do nó editando o arquivo dele, verificando-o com `--check-config` e reiniciando o nó. Não há interface remota que as altere.
- Reinicie um validador por vez e aguarde até que ele tenha se sincronizado antes de reiniciar o próximo.
- Distribua as atualizações dos binários dos nós com um plano de compatibilidade e um ponto de decisão para reversão.
- Antes de instalar uma versão do nó par, verifique se ela implementa a seleção de execução autenticada da rede e o histórico acima do seu ponto de controle de inicialização. Alterações nas definições do protocolo exigem uma transição de seleção qualificada e aprovada pela governança; após a ativação, a recuperação usa uma transição corretiva em vez de retornar a um binário antigo incompatível.
- Evite alterar a topologia dos nós, as configurações de consenso e a carga de trabalho da aplicação na mesma janela de manutenção, a menos que o plano de migração exija isso.
- Registre os hashes das transações e as alturas dos blocos das mudanças operacionais.

Consulte [Recarregamento a quente](/pt/guide/advanced/hot-reload.md) e [Matriz de compatibilidade](/pt/reference/compatibility-matrix.md).

## Revisões de capacidade {#capacity-reviews}

- Execute novamente os testes de carga quando mudarem o número de validadores, o hardware, a localização na rede, a composição da carga de trabalho ou os parâmetros de consenso.
- Meça o aquecimento, o regime estável e o pico de carga esperado em vez de confiar em uma amostra curta de vazão no melhor caso.
- Compare a vazão aceita com a vazão confirmada e a profundidade da fila. Se o TPS enviado exceder o TPS confirmado e as filas crescerem, a rede terá ultrapassado sua faixa sustentável.
