---
translation_locale: pt
translation_source: /guide/best-practices/operations.md
translation_source_hash: 402b533e2c30c3c61f84e919b46c58996ece04d54a6c93b961af43be23fa485a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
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

- Escreva runbooks para reinicialização de nós, degradação do Torii, comprometimento de chaves, erros de permissão, esgotamento de fundos do patrocinador de taxas, filas travadas e sintomas de partição de rede.
- Inclua verificações exatas somente leitura antes das operações de escrita, especialmente para registro de nós, concessões de permissão e mudanças de parâmetros.
- Mantenha os contatos de emergência e as regras de escalonamento fora do repositório da documentação se eles contiverem dados operacionais privados.
- Revise os runbooks após cada incidente, ensaio ou atualização importante.

Consulte [Segurança operacional](/pt/guide/security/operational-security.md).

## Backups e recuperação {#backups-and-recovery}

- Faça backup do armazenamento do nó de acordo com o ponto de recuperação exigido pela implantação. Pare o nó primeiro, para que a cópia seja consistente.
- Deixe `<data_dir>/state/kura-sumeragi-records` fora de todos os backups e imagens de disco. Esses são os registros de segurança de assinatura do validador, e uma cópia antiga não pode impedi-lo de votar duas vezes.
- Valide as restaurações em hosts que não sejam de produção. Com o nó parado, execute `iroha3d --config <file> --check-storage` para confirmar que os blocos podem ser lidos e `--check-replay` para executá-los novamente e comparar os resultados com os certificados.
- Depois de restaurar ou clonar os dados de um validador, inicie-o uma vez com `--sumeragi-storage-restored`. Restaure no máximo `f` validadores por vez.
- Mantenha recuperáveis o gênesis assinado, os metadados de versão, a configuração dos nós e os registros de custódia de chaves, mesmo que um host de validador esteja indisponível.
- Documente se um procedimento de recuperação sincroniza a partir de outros nós, restaura a partir de um backup ou substitui um nó com falha por uma nova identidade.
- Nunca teste procedimentos de restauração pela primeira vez durante um incidente em produção.

## Gestão de mudanças {#change-management}

- Trate as mudanças de configuração na cadeia como transações que exigem revisão, leituras de verificação prévia, autorização e verificação posterior à mudança.
- Altere as configurações do nó editando o arquivo dele, verificando-o com `--check-config` e reiniciando o nó. Não há interface remota que as altere.
- Reinicie um validador por vez e aguarde até que ele tenha se sincronizado antes de reiniciar o próximo.
- Distribua as atualizações dos binários dos nós com um plano de compatibilidade e um ponto de decisão para reversão.
- Evite alterar a topologia dos nós, as configurações de consenso e a carga de trabalho da aplicação na mesma janela de manutenção, a menos que o plano de migração exija isso.
- Registre os hashes das transações e as alturas dos blocos das mudanças operacionais.

Consulte [Recarregamento a quente](/pt/guide/advanced/hot-reload.md) e [Matriz de compatibilidade](/pt/reference/compatibility-matrix.md).

## Revisões de capacidade {#capacity-reviews}

- Execute novamente os testes de carga quando mudarem o número de validadores, o hardware, a localização na rede, a composição da carga de trabalho ou os parâmetros de consenso.
- Meça o aquecimento, o regime estável e o pico de carga esperado em vez de confiar em uma amostra curta de vazão no melhor caso.
- Compare a vazão aceita com a vazão confirmada e a profundidade da fila. Se o TPS enviado exceder o TPS confirmado e as filas crescerem, a rede terá ultrapassado sua faixa sustentável.
