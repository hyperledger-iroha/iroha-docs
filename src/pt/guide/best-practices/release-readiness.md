---
translation_locale: pt
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: 5acf21c5fb677817a8e22382148ff9ebb5bf84eca95ddcae0f05d0e96346f5a7
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Preparação para o lançamento {#release-readiness}

Antes de promover uma mudança em uma aplicação ou rede Iroha, comprove o comportamento no menor ambiente capaz de expor o risco relevante e, em seguida, avance de forma deliberada pelas etapas de aprovação da rede de testes compartilhada e de produção.

## Critérios de aprovação na rede local {#localnet-gate}

- Inicie uma rede local descartável com a mesma linha de versões do Iroha e o número de validadores mais próximo possível do real.
- Execute testes de unidade para os construtores de transações, a análise de consultas, o tratamento de rejeições e o carregamento da configuração.
- Exercite os menores caminhos de leitura e escrita bem-sucedidos com a mesma forma de SDK ou CLI que a aplicação usará depois.
- Guarde nos artefatos de teste os hashes de transações, os status, os eventos e as leituras de estado esperados.

Consulte [Iniciar o Iroha 3](/pt/get-started/launch-iroha.md) e [Tutoriais dos SDKs](/pt/guide/tutorials/).

## Critérios de aprovação na rede de testes compartilhada {#shared-testnet-gate}

- Use a Taira ou outra rede de testes compartilhada para verificar o comportamento dos endpoints, as taxas, o financiamento de contas e a latência e para ensaiar as operações.
- Mantenha opcionais as escritas reais na rede de testes, para que as execuções comuns de testes não dependam da disponibilidade da rede nem gastem fundos da rede de testes.
- Verifique os fundos do signatário, os metadados do ativo da taxa, as permissões da autoridade e o estado esperado antes de enviar cada transação de teste real.
- Aguarde um status terminal e, em seguida, verifique o estado resultante com uma consulta somente leitura.

Consulte [Desenvolver na SORA 3: Taira e Minamoto](/pt/get-started/sora-nexus-dataspaces.md).

## Critérios de aprovação na rede principal ou em produção {#mainnet-or-production-gate}

- Use signatários, fundos, domínios e caminhos de configuração separados para produção. Não leve para produção chaves da rede de testes nem suposições baseadas no faucet.
- Confirme os cenários exigidos entre SDKs com a [Matriz de compatibilidade](/pt/reference/compatibility-matrix.md). Separadamente, fixe e teste a CLI, o binário do nó, a configuração e a versão da rede exatos usados pela implantação.
- Revise as permissões, o patrocínio de taxas, os limites de taxa de requisições, o monitoramento, o status dos backups e os critérios de reversão antes da janela de lançamento.
- Exija um plano escrito de transação ou de migração para escritas de alto impacto.

## Reversão e recuperação {#rollback-and-recovery}

- Defina quais mudanças podem ser revertidas por uma implantação de código, quais exigem uma transação na cadeia e quais não podem ser desfeitas diretamente.
- Para mudanças de dados na cadeia, prepare transações compensatórias ou scripts de migração antes da primeira escrita em produção.
- Para mudanças na rede, mantenha disponíveis durante o lançamento o binário anterior, o pacote de configuração, o gênesis assinado e o runbook operacional.
- Antes de atualizar um nó, pare-o e execute o novo binário com `--check-config`, `--check-storage` e `--check-replay`. Essas verificações não alteram o livro-razão armazenado.
- Defina um ponto de decisão para interromper a distribuição com base em sinais objetivos, como a taxa de rejeição, o crescimento da fila, a latência ou a integridade dos nós.

## Lista de verificação final {#final-checklist}

- A configuração é específica do ambiente e não contém segredos usados somente em testes.
- O comportamento de novas tentativas de transação é idempotente ou tem um limite explícito.
- A aplicação consegue distinguir entre falhas por rejeição, expiração, timeout e indisponibilidade do endpoint.
- O monitoramento abrange a vazão, a latência, a profundidade da fila, as rejeições, as mudanças de visão e os eventos de negócio relevantes.
- Os operadores têm runbooks para os modos de falha esperados.
- A revisão de segurança abrangeu a custódia de chaves, as permissões, a exposição da rede e a autoridade da automação.
