---
translation_locale: pt
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: c37bdf6be5ebb3d1e1babf6bf985cf4737dcc40f064fda708be485c33a5ea66a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-source-title-amendment+reviewed-delta
---
# Preparação para Lançamento {#release-readiness}

Antes de promover uma alteração em uma aplicação ou rede Iroha, exercite-a no menor ambiente capaz de expor o risco relevante. Execuções em Localnet, de regressão, em testnets compartilhadas, de ensaio e de resistência são diagnósticos, não pré-requisitos de implantação: uma versão de rede Iroha não exige uma execução completa de regressão, um ensaio com quatro validadores nem uma execução de falhas de duração fixa, como um teste de 24 horas. Implante a partir de código-fonte assinado e mantenha a custódia de seus artefatos; o fluxo de trabalho de implantação ainda executa suas verificações prévias, de inicialização autenticada, de finalidade e de prontidão. Consulte o [contrato de preparação de versões do Taira](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/source/taira_release.md) fixado.

## Diagnósticos opcionais em Localnet {#localnet-gate}

- Lance uma rede local descartável com o mesmo rastreamento Iroha e a contagem de validadores prática mais próxima.
- Execute testes unitários para construtores de transações, análise de consultas, tratamento de rejeições e carregamento de configuração.
- Exercite os menores caminhos bem-sucedidos de leitura e escrita através da mesma forma SDK ou CLI que o aplicativo usará mais tarde.
- Capture hashes criptográficos, status, eventos e leituras de estado de transações esperadas em artefatos de teste.

Veja [Iniciar Iroha 3](/pt/get-started/launch-iroha.md) e [Tutoriais de SDK](/pt/guide/tutorials/).

## Diagnósticos opcionais em testnet compartilhada {#shared-testnet-gate}

- Use Taira ou outro testnet compartilhado para o comportamento do endpoint , taxas, financiamento de conta, latência e ensaios operacionais.
- Mantenha as gravações na testnet ao vivo como opcional para que execuções de teste comuns não dependam da disponibilidade da rede nem gastem fundos da testnet.
- Antes de enviar cada transação de teste real, verifique os fundos do signatário, os metadados do ativo de taxa, as permissões da autoridade e o estado esperado.
- Aguarde um status terminal e, em seguida, verifique o estado resultante com uma consulta somente leitura.

Consulte [Desenvolver sobre SORA Nexus: Taira e Minamoto](/pt/get-started/sora-nexus-dataspaces.md).

## Implantação na mainnet ou em produção {#mainnet-or-production-gate}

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
