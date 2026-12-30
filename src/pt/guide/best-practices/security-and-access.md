---
translation_locale: pt
translation_source: /guide/best-practices/security-and-access.md
translation_source_hash: 55c0fa5e0e1213f2cbace48dcceca0500f51c916f3bede331d587585ec485b06
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Segurança e acesso {#security-and-access}

A prática de segurança no Iroha deve se basear em autoridade restrita, custódia de chaves controlada, exposição de rede explícita e mudanças auditáveis.

## Custódia de chaves {#key-custody}

- Gere as chaves de produção com entropia adequada à produção e armazene as chaves privadas fora de repositórios, sistemas de tickets, prompts, logs de chat e saídas de CI.
- Use material de chaves separado para clientes, nós, assinatura do gênesis, validadores, patrocinadores de taxas e contas técnicas.
- Faça a rotação das chaves de acordo com um processo escrito e ensaie a recuperação antes de um incidente real.
- Use armazenamento protegido por hardware ou pelo sistema operacional para chaves de assinatura de alto valor quando o risco da implantação o justificar.

Consulte [Gerar chaves criptográficas](/pt/guide/security/generating-cryptographic-keys.md) e [Armazenar chaves criptográficas](/pt/guide/security/storing-cryptographic-keys.md).

## Permissões {#permissions}

- Conceda o menor token de permissão ou papel que atenda ao fluxo de trabalho.
- Prefira contas técnicas dedicadas para serviços, gatilhos, agentes e automação. Evite executar automações duradouras com a conta pessoal de um operador.
- Decida no gênesis quem detém `CanManagePeers`, `CanManageRoles` e `CanUpgradeExecutor`. O executor padrão não permite que ninguém as conceda depois.
- Revise as permissões para gerenciamento de pares de rede, mutação de metadados, emissão, queima, registro de gatilhos, alterações de executor e governança SORA Nexus antes do lançamento em produção.
- Revogue as permissões temporárias após a janela de manutenção ou a migração que as exigiu.

Consulte [Permissões](/pt/blockchain/permissions.md) e [Tokens de permissão](/pt/reference/permissions.md).

## Exposição de rede {#network-exposure}

- Restrinja as rotas peer-to-peer, do Torii, de telemetria e de operador de acordo com o ambiente. O acesso público de leitura não implica acesso público de escrita nem de operador.
- Use VPNs, firewalls, proxies reversos, terminação TLS e limites de taxa de requisições quando forem adequados à implantação.
- Mantenha credenciais de autenticação básica, tokens de proxy e cabeçalhos encaminhados fora da configuração incluída em commits.
- Teste se clientes não autorizados não conseguem acessar as rotas restritas.

Consulte [Redes privadas virtuais](/pt/guide/security/vpn.md) e [Endpoints do Torii](/pt/reference/torii-endpoints.md).

## Monitoramento de fraudes e abusos {#fraud-and-abuse-monitoring}

- Monitore os eventos do livro-razão e os sinais operacionais para detectar movimentações inesperadas de ativos, concessões de permissão, mudanças de gatilhos, mudanças de nós e transações rejeitadas repetidamente.
- Preserve as evidências com hashes de transações, alturas de blocos, registros de eventos, logs e snapshots de status.
- Encaminhe os alertas aos responsáveis de segurança, de operações e de negócio pelos ativos ou fluxos de trabalho afetados.

Consulte [Monitoramento de fraudes](/pt/guide/security/fraud-monitoring.md).

## Limites de proteção para agentes e automação {#agent-and-automation-guardrails}

- Comece a automação com permissões somente leitura e adicione autoridade de escrita somente depois que o fluxo de trabalho for revisado.
- Exija aprovação humana explícita para mudanças em redes ativas, a menos que a automação seja um serviço de produção implantado deliberadamente.
- Não exponha chaves privadas em prompts de agentes. Use código local que carregue segredos de variáveis de ambiente, chaveiros do sistema, dispositivos de assinatura de hardware ou arquivos de configuração ignorados pelo controle de versão.
- Registre as decisões da automação de forma que permita auditorias sem vazar material secreto.
