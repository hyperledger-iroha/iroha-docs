---
translation_locale: pt
translation_source: /guide/best-practices/index.md
translation_source_hash: b668a6053f9c34cc6c801d29cb627fcd4d5bdd81a99f2374df2f8192f21edf4b
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# Melhores Práticas {#best-practices}

Esta seção coleta orientações voltadas para a produção para aplicações e redes Iroha. Ela está organizada pela decisão que você precisa tomar, e não pelo recurso que por acaso a implementa.

Use-o como uma lista de verificação antes de um ensaio de testnet compartilhado, um lançamento de produção ou uma grande liberação para clientes.

## Categorias {#categories}

|Categoria|Foco|
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [Desenvolvimento de Aplicativos](./application-development.md) |Configuração do cliente, envio de transações, tentativas, eventos, consultas e desenvolvimento assistido por agente|
| [Modelagem de Dados](./data-modeling.md)                     |Domínios, contas, ativos, NFTs, metadados, dados fora da cadeia e convenções de nomenclatura|
| [Implantação de Rede](./network-deployment.md)           |gênese da blockchain, topologia, chaves de pares da rede, exposição Torii, configurações de consenso e separação de ambientes|
| [Operações](./operations.md)                           |Observabilidade, runbooks, backups, gerenciamento de mudanças, verificações de capacidade e manejo de incidentes|
| [Segurança e Acesso](./security-and-access.md)         |Manuseio de segredos, permissões, contas técnicas, acesso à rede e trilhas de auditoria|
| [Preparação para Lançamento](./release-readiness.md)             |Localnet, Taira, Minamoto, verificações de compatibilidade, salvaguardas da rede ao vivo e planejamento de reversão|

## Regras Transversais {#cross-cutting-rules}

- Mantenha a configuração de desenvolvimento local, testnet compartilhada e produção separadas.
- Trate o gênese da blockchain, a topologia de pares da rede, a política do executor e o material de chave como artefatos de implantação controlados.
- Modele intencionalmente o estado do livro-razão blockchain durável. Não use metadados como um depósito para dados grandes, privados ou de alta rotatividade.
- Envie transações através de fluxos de trabalho idempotentes que possam lidar com rejeição, expiração, tentativas e status atrasado.
- Prefira permissões restritas, contas técnicas dedicadas e manuais operacionais explícitos em vez de acesso amplo de administrador.
- Use redes locais descartáveis e testnets compartilhadas para diagnósticos opcionais. Execuções completas de regressão, ensaios e durações de testes de resistência não são pré-requisitos de implantação; a custódia do código-fonte assinado e as verificações próprias do fluxo de trabalho de implantação continuam valendo.

## Referências Relacionadas {#related-references}

- [Configuração e Gerenciamento](/pt/guide/configure/overview.md)
- [Segurança](/pt/guide/security/)
- [Desempenho e Métricas](/pt/guide/advanced/metrics.md)
- [Matriz de Compatibilidade](/pt/reference/compatibility-matrix.md)
- [Torii API pontos de extremidade](/pt/reference/torii-endpoints.md)
- [Tokens de Permissão](/pt/reference/permissions.md)
