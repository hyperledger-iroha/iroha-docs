---
translation_locale: pt
translation_source: /guide/best-practices/index.md
translation_source_hash: c463a3ca8fdef5c852746a7fdcfd6a1f7be5f95f88a5cf443c989ec0a458cd7d
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Boas práticas {#best-practices}

Esta seção reúne orientações voltadas à produção para aplicações e redes Iroha. Ela está organizada pela decisão que você precisa tomar, não pelo recurso que a implementa.

Use-a como lista de verificação antes de um ensaio em uma rede de testes compartilhada, de um lançamento em produção ou de uma versão importante do cliente.

## Categorias {#categories}

| Categoria | Foco |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [Desenvolvimento de aplicações](./application-development.md) | Configuração do cliente, envio de transações, novas tentativas, eventos, consultas e desenvolvimento assistido por agentes |
| [Modelagem de dados](./data-modeling.md) | Domínios, contas, ativos, NFTs, metadados, dados fora da cadeia e convenções de nomenclatura |
| [Implantação de rede](./network-deployment.md) | Gênesis, topologia, chaves de nós, exposição do Torii, configurações de consenso e separação de ambientes |
| [Operações](./operations.md) | Observabilidade, runbooks, backups, gestão de mudanças, verificações de capacidade e tratamento de incidentes |
| [Segurança e acesso](./security-and-access.md) | Tratamento de segredos, permissões, contas técnicas, acesso à rede e trilhas de auditoria |
| [Preparação para o lançamento](./release-readiness.md) | Rede local, Taira, Minamoto, verificações de compatibilidade, salvaguardas para redes ativas e planejamento de reversão |

## Regras transversais {#cross-cutting-rules}

- Mantenha separadas as configurações de desenvolvimento local, da rede de testes compartilhada e de produção.
- Trate o gênesis, a topologia dos nós, a política do executor e o material de chaves como artefatos de implantação controlados.
- Modele de forma intencional o estado durável do livro-razão. Não use os metadados como depósito de dados grandes, privados ou que mudem com muita frequência.
- Envie transações por fluxos de trabalho idempotentes que possam lidar com rejeição, expiração, novas tentativas e status atrasado.
- Prefira permissões restritas, contas técnicas dedicadas e runbooks operacionais explícitos a um acesso amplo de administrador.
- Comprove primeiro o comportamento em uma rede local descartável e, em seguida, faça um ensaio na Taira ou em outra rede de testes compartilhada antes de qualquer operação na rede principal.

## Referências relacionadas {#related-references}

- [Configuração e gerenciamento](/pt/guide/configure/overview.md)
- [Segurança](/pt/guide/security/)
- [Desempenho e métricas](/pt/guide/advanced/metrics.md)
- [Matriz de compatibilidade](/pt/reference/compatibility-matrix.md)
- [Endpoints do Torii](/pt/reference/torii-endpoints.md)
- [Tokens de permissão](/pt/reference/permissions.md)
