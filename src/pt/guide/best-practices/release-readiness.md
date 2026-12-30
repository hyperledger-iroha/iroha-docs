---
translation_locale: pt
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: 1a4aee64764b440d75ad711741888fc8cbc988fd8cd10cc3ba9f391642d95e99
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-title-amendment
---

# Preparação para o lançamento {#release-readiness}

Antes de promover uma alteração em uma aplicação ou rede Iroha, exercite-a no menor ambiente capaz de expor o risco relevante. No Taira e em produção, o ensaio com quatro validadores e os testes de falhas de duração fixa, como um teste de 24 horas, são opcionais. Consulte a versão fixada da [especificação de implantação da rede](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/network_deployment.md).

Nenhuma verificação de regressão é pré-requisito para implantação no Taira ou em produção. O Taira exige código-fonte assinado e a custódia dos artefatos compilados. Seu fluxo de implantação continua executando as verificações prévias, de inicialização autenticada, de finalidade e de prontidão. Consulte o [contrato de preparação de versões do Taira](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_release.md) fixado.

## Diagnósticos opcionais em Localnet {#optional-localnet-diagnostics}

- Inicie uma rede local descartável com a mesma linha de versões do Iroha e o número de validadores mais próximo possível do real.
- Execute testes de unidade para os construtores de transações, a análise de consultas, o tratamento de rejeições e o carregamento da configuração.
- Exercite os menores caminhos de leitura e escrita bem-sucedidos com a mesma forma de SDK ou CLI que a aplicação usará depois.
- Guarde nos artefatos de teste os hashes de transações, os status, os eventos e as leituras de estado esperados.

Consulte [Iniciar o Iroha 3](/pt/get-started/launch-iroha.md) e [Tutoriais dos SDKs](/pt/guide/tutorials/).

## Diagnósticos opcionais em testnet compartilhada {#optional-shared-testnet-diagnostics}

- Use a Taira ou outra rede de testes compartilhada para verificar o comportamento dos endpoints, as taxas, o financiamento de contas e a latência e para ensaiar as operações.
- Mantenha opcionais as escritas reais na rede de testes, para que as execuções comuns de testes não dependam da disponibilidade da rede nem gastem fundos da rede de testes.
- Verifique os fundos do signatário, os metadados do ativo da taxa, as permissões da autoridade e o estado esperado antes de enviar cada transação de teste real.
- Aguarde um status terminal e, em seguida, verifique o estado resultante com uma consulta somente leitura.

Consulte [Desenvolver sobre SORA Nexus: Taira e Minamoto](/pt/get-started/sora-nexus-dataspaces.md).

## Implantação na mainnet ou em produção {#mainnet-or-production-deployment}

- Use signatários, fundos, domínios e caminhos de configuração separados para produção. Não leve para produção chaves da rede de testes nem suposições baseadas no faucet.
- Fixe a CLI, o binário do nó, a configuração e o código-fonte assinado exatos usados na implantação. Use a [Matriz de compatibilidade](/pt/reference/compatibility-matrix.md) para diagnósticos opcionais entre SDK diferentes.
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
