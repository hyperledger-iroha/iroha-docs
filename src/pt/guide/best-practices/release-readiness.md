---
translation_locale: pt
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: fb3f80c6b9e1cbc036cfa5b8603e697f9af2c911a98b46583e163de7a7640c91
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-source-title-amendment+reviewed-delta
---
# Preparação para Lançamento {#release-readiness}

Antes de promover uma alteração em uma aplicação ou rede Iroha, exercite-a no menor ambiente capaz de expor o risco relevante. No Taira e em produção, o ensaio com quatro validadores e os testes de falhas de duração fixa, como um teste de 24 horas, são opcionais. Consulte a versão fixada da [especificação de implantação da rede](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/network_deployment.md).

Nenhuma verificação de regressão é pré-requisito para implantação no Taira ou em produção. O Taira exige código-fonte assinado e a custódia dos artefatos compilados. Seu fluxo de implantação continua executando as verificações prévias, de inicialização autenticada, de finalidade e de prontidão. Consulte o [contrato de preparação de versões do Taira](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/source/taira_release.md) fixado.

## Diagnósticos opcionais em Localnet {#optional-localnet-diagnostics}

- Lance uma rede local descartável com o mesmo rastreamento Iroha e a contagem de validadores prática mais próxima.
- Execute testes unitários para construtores de transações, análise de consultas, tratamento de rejeições e carregamento de configuração.
- Exercite os menores caminhos bem-sucedidos de leitura e escrita através da mesma forma SDK ou CLI que o aplicativo usará mais tarde.
- Capture hashes criptográficos, status, eventos e leituras de estado de transações esperadas em artefatos de teste.

Veja [Iniciar Iroha 3](/pt/get-started/launch-iroha.md) e [Tutoriais de SDK](/pt/guide/tutorials/).

## Diagnósticos opcionais em testnet compartilhada {#optional-shared-testnet-diagnostics}

- Use Taira ou outro testnet compartilhado para o comportamento do endpoint , taxas, financiamento de conta, latência e ensaios operacionais.
- Mantenha as gravações na testnet ao vivo como opcional para que execuções de teste comuns não dependam da disponibilidade da rede nem gastem fundos da testnet.
- Antes de enviar cada transação de teste real, verifique os fundos do signatário, os metadados do ativo de taxa, as permissões da autoridade e o estado esperado.
- Aguarde um status terminal e, em seguida, verifique o estado resultante com uma consulta somente leitura.

Consulte [Desenvolver sobre SORA Nexus: Taira e Minamoto](/pt/get-started/sora-nexus-dataspaces.md).

## Implantação na mainnet ou em produção {#mainnet-or-production-deployment}

- Use signatários, fundos, domínios e caminhos de configuração separados em produção. Não reutilize chaves da rede de testes nem pressupostos sobre o dispensador.
- Fixe a CLI, o binário do nó, a configuração e o código-fonte assinado exatos usados na implantação. Use a [Matriz de compatibilidade](/pt/reference/compatibility-matrix.md) para diagnósticos opcionais entre SDK diferentes.
- Revise permissões, patrocínio de taxas, limites de taxa, monitoramento, status de backup e critérios de reversão antes da janela de lançamento.
- Exigir um plano de transação ou migração por escrito para gravações de alto impacto.

## Reversão e Recuperação {#rollback-and-recovery}

- Defina quais alterações podem ser revertidas pelo deploy de código, quais exigem uma transação on-chain e quais não podem ser desfeitas diretamente.
- Para alterações de dados on-chain, prepare transações compensatórias ou scripts de migração antes da primeira gravação em produção.
- Para alterações na rede, mantenha o binário anterior, o pacote de configuração, o blockchain genesis assinado e o manual operacional disponíveis durante a implementação.
- Defina um ponto de decisão para abortar a implantação com base em sinais objetivos, como taxa de rejeição, crescimento da fila, latência ou integridade dos pares na rede.

## Lista de Verificação Final {#final-checklist}

- A configuração é específica do ambiente e não contém segredos apenas para testes.
- O comportamento de tentativa de transação é idempotente ou explicitamente limitado.
- O aplicativo pode distinguir rejeição, expiração, esgotamento do tempo limite e falhas de disponibilidade do endpoint.
- O monitoramento abrange taxa de transferência, latência, profundidade da fila, rejeições, alterações de visualização e eventos comerciais relevantes.
- Os operadores têm livros de procedimentos para modos de falha esperados.
- A revisão de segurança abrangeu custódia de chaves, permissões, exposição de rede e principal de autorização de automação.
