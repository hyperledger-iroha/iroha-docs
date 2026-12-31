---
translation_locale: pt
translation_source: /reference/torii-endpoints.md
translation_source_hash: 92f1c015ccdae1468b145a452012d711498d4a060c164b75ad1a9518046ffdaf
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Endpoints do Torii {#torii-endpoints}

O Torii é o gateway HTTP, SSE e WebSocket do Iroha 3. Ele atende tanto às APIs voltadas ao livro-razão quanto aos endpoints de operador.

As regras atuais do protocolo são:

- o formato binário canônico é **Norito**
- os endpoints que oferecem ambas as representações respondem em JSON quando a requisição não tem cabeçalho `Accept` ou tem apenas os intervalos `*/*` ou `application/*` com qualidade diferente de zero; envie `Accept: application/x-norito` para Norito
- as métricas são expostas no formato do Prometheus

Use esta página para encontrar a família de rotas de uma tarefa, as credenciais de que ela precisa e as regras comuns a todas as rotas. O [console da API do Torii](/pt/reference/torii-api-console.md) lista todas as operações documentadas com seus parâmetros e esquemas.

Para ver detalhes do formato, negociação de conteúdo, flags de layout, hashes de esquema e orientações sobre Norito RPC, consulte a [referência do Norito](/pt/reference/norito.md).

## Endpoints comuns {#common-endpoints}

| Endpoint | Formato | Finalidade |
| ---------------------------------------- | -------------- | -------------------------------------------------------------------- |
| `POST /v1/pipeline/transactions` | Norito ou JSON | Envia uma transação assinada; `202` significa admitida, não executada |
| `GET /v1/pipeline/transactions/status` | Norito ou JSON | Lê o status no pipeline de um hash de transação |
| `POST /v1/pipeline/transactions/batch` | Norito | Envia várias transações assinadas independentes em uma requisição |
| `POST /v1/pipeline/transactions/details` | Norito ou JSON | Lê o registro completo de uma transação com uma consulta assinada |
| `POST /v1/fees/quote` | JSON | Cota a intenção de taxa de uma transação não assinada |
| `POST /v1/query` | Norito ou JSON | Envia uma consulta assinada |
| `GET /v1/events/ws` | WebSocket | Faz a inscrição em streams de eventos |
| `GET /v1/events/sse` | SSE | Faz a inscrição em streams de eventos por SSE |
| `GET /v1/blocks/stream` | WebSocket | Transmite blocos confirmados |
| `GET /v1/peers` | Norito ou JSON | Lista os nós online; exige uma assinatura de operador |
| `GET /livez` | Texto | Informa apenas se o processo está ativo; não implica prontidão do protocolo |
| `GET /readyz` | Texto | Pronto quando a admissão no consenso e a custódia do beacon estão disponíveis; `503` durante a inicialização Fast de emergência ou quando uma ponte ISO 20022 configurada não consegue persistir os registros de auditoria |
| `GET /health` | Texto | Confirma que o Torii responde a requisições; não testa a prontidão |
| `GET /v1/api/version`            | Texto           |Versão canônica do formato de transmissão de blocos assinados; `503` antes da gênese|
| `GET /status`                    | Norito ou JSON | Status de diagnóstico de alto nível |
| `GET /metrics` | Prometheus | Fornece o endpoint de coleta do Prometheus |
| `GET /v1/schema` | JSON | Informa o número de tipos do modelo de dados de cada categoria, com 64 nomes de tipos de exemplo |
| `GET /openapi.json` | JSON | Fornece o documento OpenAPI das rotas HTTP ativas do Torii |
| `GET /v1/parameters` | JSON | Fornece um snapshot dos parâmetros do nó |
| `GET /v1/node/capabilities` | JSON | Fornece metadados sobre as capacidades do nó e o modelo de dados |
| `GET /v1/accounts/capabilities` | JSON | Fornece a identidade da rede e os algoritmos de assinatura, legíveis sem uma conta |
| `GET /v1/time/now` | JSON | Fornece um snapshot do tempo da rede com desvio e confiança |
| `GET /v1/time/status` | JSON | Fornece diagnósticos de sincronização de tempo; exige uma assinatura de operador |

`/readyz` retorna `Ready` quando a admissão ao consenso está disponível. Ele retorna `503` enquanto o driver de consenso está ausente ou parado, quando o nó opera no modo de emergência Fast ou quando uma ponte ISO 20022 habilitada não consegue persistir seus registros de auditoria. Use `/readyz` para controlar o tráfego e `/livez` para decidir sobre reinicializações.

As rotas SSE respondem a `Accept: text/event-stream`:

```http
Accept: text/event-stream
```

Uma requisição que aceita apenas outro tipo de mídia é rejeitada com `406`. Se não for possível abrir o stream, por exemplo porque a autenticação falhou, o Torii retorna um envelope de erro JSON comum com seu próprio código de status. Os streams de eventos e de blocos não mantêm um log de reenvio para `Last-Event-ID`: `/v1/events/sse` e `/v1/events/ws` entregam apenas os eventos que ocorrem depois da inscrição, enquanto `/v1/blocks/stream` retoma a partir da altura de bloco indicada em sua requisição de inscrição. Os clientes WebSocket oferecem o subprotocolo `iroha-norito-v1`. Consulte a [receita de stream de eventos](/pt/cookbook/stream-events.md) para ver um cliente completo.

`/openapi.json` é a especificação gerada das rotas do esquema, não um inventário completo de rotas. Um nó omite as operações que seu build não inclui, e algumas rotas montadas, como o gateway público do SoraFS e o gateway de aplicações hospedadas, não constam no documento. Gere os clientes de rotas a partir do documento ativo. Use o [console da API do Torii](/pt/reference/torii-api-console.md) para carregar esse documento ativo, testar rotas JSON, copiar requisições curl e gerar código de cliente a partir do esquema atual.

Toda operação OpenAPI baseada no catálogo inclui um objeto `x-iroha-route-auth`. As ferramentas MCP baseadas no catálogo expõem as mesmas informações como `_meta["iroha/routeAuth"]`. As duas projeções contêm `schemaVersion`, `stableRouteId`, `authentication` e `admission`. Trate a versão `1` como um formato exato: rejeite uma `schemaVersion` incompatível em vez de supor como os rótulos de autenticação ou de admissão dela devem ser interpretados. Os metadados da rota descrevem o limite da requisição; eles não substituem as credenciais exigidas por esse limite.

## Resumo da autenticação {#authentication-at-a-glance}

O rótulo `authentication` informa quais credenciais uma rota espera:

| `authentication` | O que o chamador envia |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `unauthenticated` | Nada específico da rota |
| `torii_default` | Nada por padrão; um cabeçalho `x-api-token` quando o nó define `torii.require_api_token` |
| `canonical_account_signature` | Os [cabeçalhos de conta de aplicação](#app-account-request-protocol) de uma conta registrada |
| `optional_canonical_account_signature` | Nada para espaços de dados públicos, ou os cabeçalhos de conta de aplicação para incluir os espaços de dados restritos que a conta pode ler |
| `canonical_signed_body` | Um corpo que já é assinado, como uma transação ou uma consulta assinada |
| `operator_signature` | Os [cabeçalhos de operador](#operator-request-protocol) de uma chave incluída na lista de permissões |
| `operator_credential_exchange` | Dados de inscrição ou de login WebAuthn para as rotas de sessão de operador |
| `onboarding_token` | Um token dedicado em `x-iroha-onboarding-token`, para o cadastro patrocinado de contas |
| `identity_bound_signature` | Uma assinatura no estilo de operador feita por uma chave específica de validador ou de auditor governado |
| `protocol_handshake` | Credenciais definidas pelo protocolo, como um token de sessão do Connect ou um token de stream do SoraFS |
| `manifest_conditional_content` | Nada para um pacote de conteúdo público, ou os cabeçalhos de conta de aplicação para um pacote restrito por papel ou por patrocinador |
| `nested_route_authentication` | As credenciais da rota que uma chamada de ferramenta MCP seleciona, passadas nos argumentos da ferramenta |

O token de API é um controle que vale para todo o nó. Quando habilitado, ele se aplica além das credenciais da tabela. A raiz de um espaço de dados privado independente sempre exige um token de API.

## Experimentar rotas ativas da Taira {#try-live-taira-routes}

A rede de testes pública Taira expõe a mesma interface JSON do Torii que os clientes de aplicações usam para exploração somente leitura. Estes comandos não exigem chaves:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA_ROOT/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA_ROOT/openapi.json" \
  | jq -r '.paths | keys[]' \
  | grep '^/v1/' \
  | head -n 20

curl -fsS -H 'Accept: application/json' \
  "$TAIRA_ROOT/v1/node/capabilities" \
  | jq '{abi_version, data_model_version, query: .query.aggregate.supported_resources}'
```

Experimente leituras de recursos no estado mundial atual:

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

Se uma rota pública da rede de testes retornar `502`, exceder o tempo limite ou informar uma fila saturada, trate isso como um problema de disponibilidade do endpoint e tente novamente mais tarde antes de depurar o código do seu cliente.

## Endpoints de consenso e do ambiente de execução {#consensus-and-runtime-endpoints}

Todas as rotas do Sumeragi abaixo exigem a assinatura de requisição de operador. Todas elas, exceto as rotas de evidências, também exigem um build com telemetria habilitada e um [perfil de telemetria](#telemetry-profiles) que as exponha.

| Endpoint | Formato | Finalidade |
| --------------------------------- | -------------- | ------------------------------------------------------- |
| `GET /v1/sumeragi/status` | Norito ou JSON | Status de consenso autoritativo, mantido pelo reducer |
| `GET /v1/sumeragi/diagnostics` | JSON | Diagnósticos não autoritativos do pipeline, da fila e das pistas |
| `GET /v1/sumeragi/status/sse` | SSE | Stream contínuo do status de consenso autoritativo |
| `GET /v1/sumeragi/lanes` | Norito ou JSON | Pistas confirmadas e a instância de cada pista neste nó |
| `GET /v1/sumeragi/consensus-keys` | JSON | Chaves de consenso ativas |
| `GET /v1/sumeragi/bls-keys` | JSON | Chaves de consenso BLS ativas |
| `GET /v1/sumeragi/params` | JSON | Parâmetros atuais do Sumeragi na cadeia |
| `GET /v1/sumeragi/evidence` | JSON | Registros de evidências, opcionalmente filtrados pela string de consulta |
| `GET /v1/sumeragi/evidence/count` | JSON | Contagem de registros de evidências |

A rodada atual, o líder, o bloqueio e a altura confirmada são campos do snapshot de status. Para verificar a finalidade de fora do conjunto de validadores, use as provas de `/v1/bridge/finality/*` em vez dos diagnósticos de operador.

Uma atualização do ambiente de execução é um conjunto de mudanças governado. As rotas abaixo nunca o ativam: elas preparam rascunhos de propostas e atestações para assinatura local, e a rede aplica um conjunto de mudanças aprovado em sua altura de vigência.

| Endpoint | Autenticação | Finalidade |
| --------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| `GET /v1/runtime/abi/active` | Assinatura de conta | Versão ativa da ABI da IVM |
| `GET /v1/runtime/abi/hash` | Nenhuma | Hash ativo da ABI da IVM |
| `GET /v1/runtime/metrics` | Assinatura de conta | Snapshot das métricas do ambiente de execução |
| `GET /v1/runtime/release` | Assinatura de operador | Versão deste nó e se ela pode executar as seleções atual e agendada |
| `GET /v1/runtime/upgrades` | Assinatura de operador | Seleção confirmada do ambiente de execução e todos os conjuntos de mudanças registrados |
| `POST /v1/runtime/upgrades/draft` | Assinatura de operador | Rascunho do conjunto de mudanças que ativa uma adição incluída nesta versão |
| `POST /v1/runtime/upgrades/propose` | Assinatura de operador | Rascunho da proposta ao Parlamento SORA que agenda um conjunto de mudanças |
| `POST /v1/runtime/upgrades/attest/{id}` | Assinatura de operador | Rascunho da declaração deste validador de que sua versão oferece suporte a um conjunto de mudanças agendado |
| `POST /v1/runtime/upgrades/cancel/{id}` | Assinatura de operador | Rascunho da proposta que retira um conjunto de mudanças agendado |
| `POST /v1/runtime/migrations/draft` | Assinatura de operador | Rascunho de uma etapa de uma migração de armazenamento |
| `GET /v1/runtime/containments` | Assinatura de operador | Contenções de emergência e seus status |
| `GET /v1/runtime/boundaries` | Assinatura de operador | Limites do histórico: âncora de adoção, pisos de inicialização e checkpoints |
| `GET /v1/runtime/checkpoint/package` | Assinatura de operador | Descritor do pacote de checkpoint que este nó fornece a um novo nó |

## Famílias de rotas de aplicativos e do SORA Nexus {#app-and-sora-route-families}

Quando o Torii é compilado com o conjunto de recursos voltado a aplicações, ele expõe famílias JSON adicionais para exploradores, serviços da SORA, fluxos de pontes, provas e armazenamento. O build padrão do nó inclui esse conjunto de recursos, mas uma família só responde de forma útil quando a rede tem o estado ou o serviço correspondente.

`/openapi.json` descreve as rotas registradas no catálogo gerado da API de aplicação; ele é autoritativo para as entradas que contém, não para todas as rotas montadas pelo processo. Em particular, as rotas públicas locais de CID do SoraFS e as rotas well-known são montadas fora desse documento gerado e devem ser sondadas diretamente.

As tabelas abaixo agrupam todas as famílias por tarefa. "Conta" significa os [cabeçalhos de conta de aplicação](#app-account-request-protocol), "conta opcional" significa que uma requisição não assinada vê apenas os espaços de dados públicos, "operador" significa os [cabeçalhos de operador](#operator-request-protocol) e "nenhuma" significa que se aplica apenas o token de API de todo o nó. O [console da API](/pt/reference/torii-api-console.md) lista as demais rotas de cada família.

As rotas cujos nomes contêm `draft`, `prepare`, `plan`, `propose` ou `instructions` retornam uma instrução ou transação não assinada para que o chamador a verifique e assine localmente. O Torii nunca aceita uma chave privada.

### Contas, nomes e identidade {#accounts-names-and-identity}

| Família de rotas | Autenticação | Finalidade e rotas principais |
| ---------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/accounts/*` | Conta opcional | Listar contas e ler os ativos, o histórico, as transações, os papéis e as permissões de uma conta; `/v1/accounts/{uaid}/portfolio` soma as posições nas contas de um ID de conta universal |
| `/v1/accounts/{account_id}/signing-key` | Nenhuma | Ler a chave de assinatura fora da cadeia que uma conta registrou, se houver |
| `/v1/accounts/onboard/*` | Token de cadastro | Criar uma conta cujas taxas são pagas por um patrocinador; `/v1/accounts/onboarding/readiness` informa se o serviço está pronto |
| `/v1/accounts/faucet/*` | Desafio de prova de trabalho | Solicitar fundos de teste em uma rede que opera um faucet; comece por `/v1/accounts/faucet/puzzle` |
| `/v1/accounts/recovery/*` | Conta | Definir guardiões e propor, aprovar, cancelar ou finalizar a substituição de um controlador perdido |
| `/v1/aliases/*` | Conta; conta opcional para `resolve` e `by-account` | Resolver aliases de conta e planejar a configuração, a renovação e a renovação automática de aliases |
| `/v1/sns/*` | Nenhuma | Ler nomes do SORA Name Service e políticas de sufixos |
| `/v1/identifiers/*`, `/v1/identifier-policies` | Conta para resolver; nenhuma para políticas e recibos | Resolver um identificador criptografado, como um número de telefone, para uma conta segundo uma política publicada |
| `/v1/multisig/*` | Conta | Propor, aprovar, cancelar e consultar propostas multisig |
| `/v1/roles` | Conta opcional | Listar papéis e suas permissões |
| `/v1/space-directory/*` | Conta opcional para ler; conta para criar rascunhos | Ler os manifestos que vinculam um ID de conta universal a espaços de dados ou criar rascunhos deles |

### Ativos e pagamentos {#assets-and-payments}

| Família de rotas | Autenticação | Finalidade e rotas principais |
| --------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `/v1/domains` | Conta opcional | Listar e consultar domínios |
| `/v1/assets/*` | Conta opcional; conta para `transfer` | Ler definições, titulares e movimentações de ativos, resolver aliases de ativos e preparar ou enviar uma transferência |
| `/v1/nfts`, `/v1/rwas` | Conta opcional | Listar e consultar NFTs e lotes de ativos do mundo real |
| `/v1/nft-offers/*` | Nenhuma | Ler ofertas de venda única de NFT e se o mercado nativo de NFT está disponível |
| `/v1/bonds/*` | Nenhuma | Ler títulos de dívida e os direitos de seus titulares |
| `/v1/confidential/assets/{definition_id}/transitions` | Nenhuma | Ler as transições de política de um ativo confidencial |
| `/v1/controls/asset-transfer/query` | Conta | Ler os controles de congelamento e de limites que se aplicam a uma transferência de ativos |
| `/v1/repo/agreements` | Nenhuma para a lista; conta para consultar | Listar acordos de recompra |
| `/v1/subscriptions/*` | Nenhuma para ler; conta para alterar | Ler planos e assinaturas recorrentes, registrar uso, cobrar, pausar, retomar ou cancelar |
| `/v1/retail/recipients/*` | Conta | Buscar o destinatário de um pagamento pelas rotas bancárias que o operador configurou |
| `/v1/fees/quote`, `/v1/fee-sponsor-programs/by-id`, `/v1/fee-sponsor-enrollments/by-id` | Conta | Cotar a intenção de taxa de uma transação e ler programas de patrocínio de taxas e inscrições neles |
| `/v1/validation-fee/*` | Conta | Cotar taxas de validação e ler o status mensal, os extratos, os recibos e as propostas de governança da conta |
| `/v1/kagemusha/*` | Conta | Inscrever uma carteira de dinheiro offline e recuperar seus recibos de carga e a finalidade no livro-razão |
| `/v1/iso20022/*` | Operador, além de um papel de participante ou de auditoria | Enviar e acompanhar [mensagens ISO 20022](#iso-20022-bridge) |

### Transações, histórico e provas {#transactions-history-and-proofs}

| Família de rotas | Autenticação | Finalidade e rotas principais |
| --------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/v1/pipeline/*` | Corpo assinado para enviar; nenhuma para `status`; operador para recuperação e verificação prévia | Enviar transações e acompanhá-las pelo pipeline |
| `/v1/transactions/query` | Conta opcional | Consultar transações confirmadas, das mais recentes para as mais antigas |
| `/v1/explorer/*` | Conta opcional; conta para `metrics` | [Visualizações do explorador](#ledger-visibility-and-explorer-cursors) de contas, ativos, domínios, blocos, transações e instruções, com streams SSE |
| `/v1/ledger/*` | Nenhuma para `headers`, `state` e `state-proof`; conta para blocos e provas de blocos | Ler cabeçalhos de blocos, raízes de estado e provas de que uma entrada pertence a um bloco |
| `/v1/bridge/finality/*` | Nenhuma | Ler provas e pacotes de finalidade que um cliente fora do conjunto de validadores pode verificar |
| `/v1/proofs/*` | Nenhuma para uma prova; corpo assinado para consultar; operador para `retention` | Ler os registros de provas verificadas |
| `/v1/zk/*` | Nenhuma para chaves, provas e tags; conta para o restante | Ler chaves de verificação e registros de provas, armazenar anexos de provas e verificar um lote de provas |
| `/v1/privacy/*` | Conta para `capabilities`; credencial de emissor para emissão | Ler as capacidades dos protocolos de privacidade e emitir credenciais anônimas quando a implantação configura um emissor |
| `/v1/triggers/*` | Operador para `completed`; nenhuma para provas de ciclo de vida | Ler execuções de gatilhos concluídas e dados da testemunha do ciclo de vida de gatilhos |
| `/v1/amx/debit-approval/{height}` | Conta com `CanReadAllLedgerData` | Provar a aprovação de débito de uma transação atômica entre espaços de dados em uma altura |

### Contratos, governança e aplicações {#contracts-governance-and-applications}

| Família de rotas | Autenticação | Finalidade e rotas principais |
| --------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/contracts/*` | Conta opcional para atividade, eventos e agregações; nenhuma para `state`; conta para o restante | Chamar, simular, visualizar e inspecionar [contratos inteligentes](/pt/blockchain/smart-contracts.md) |
| `/v1/gov/*` | Conta para a maioria das rotas; nenhuma para votos anônimos | Ler referendos, bloqueios e apurações, criar rascunhos de propostas e transições do Parlamento e votar; `/v1/gov/stream` transmite atualizações |
| `/v1/ministry/agenda/proposals/*` | Conta | Criar rascunhos de propostas de agenda para o Ministério da Informação e ler essas propostas |
| `/v1/musubi/*` | Conta | Consultar o registro de pacotes do Musubi em `queries/` e montar suas instruções em `instructions/` |
| `/v1/games/*` | Nenhuma | Ler os perfis de jogo compatíveis, as sessões e as provas de sessão |
| `/v1/ram-lfe/*` | Nenhuma para políticas; conta para executar | Executar [programas de função oculta](/pt/blockchain/ram-lfe.md#torii-routes) e verificar seus recibos |
| `/v1/soracles/*` | Nenhuma | Ler feeds de oráculos, seu histórico e a atestação DeFi mais recente |
| `/v1/connect/*` | Tokens de sessão do Connect | Criar sessões do [Iroha Connect](/pt/cookbook/wallet-connect.md) entre uma aplicação e uma carteira e retransmitir seus frames WebSocket |
| `/v1/kaigi/*` | Consulte [Sessões do Kaigi](#kaigi-sessions) | Ler registros de reuniões, metadados de sinalização e o estado dos nós de retransmissão |
| `/v1/notify/devices` | Conta | Registrar ou remover um dispositivo para notificações push |
| `/v1/webhooks/*` | Operador | Registrar, listar ou excluir webhooks |
| `/v1/mcp` | A da rota da ferramenta selecionada | Oferecer rotas do Torii como ferramentas do Model Context Protocol; o perfil padrão é `read_only` e oculta as rotas de operador |

### SORA Nexus, pontes e armazenamento {#nexus-bridges-and-storage}

| Família de rotas | Autenticação | Finalidade e rotas principais |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/nexus/*` | Nenhuma para ciclo de vida, staking e pistas públicas; conta ou assinatura vinculada à identidade para liquidação privada | Ler o ciclo de vida dos espaços de dados, os validadores, o stake e as recompensas pendentes; preparar o staking; realizar liquidações privadas e trocas privadas |
| `/v1/sccp/*` | Nenhuma | Ler clientes leves, comitês, mensagens, provas, controles e prontidão de governança do SCCP |
| `/v1/da/*` | Nenhuma para manifestos, compromissos e políticas; conta para ingerir ou provar | Ingerir cargas úteis de [disponibilidade de dados](/pt/blockchain/sora-nexus-services.md) e provar ou verificar seus compromissos |
| `/v1/sorafs/*` | Depende da tarefa | Fixar, publicar, reparar e auditar conteúdo armazenado; descobrir provedores; acompanhar recursos, moderação, cobrança e relatórios de transparência |
| `/routing/v1/*` | Nenhuma | Encontrar os provedores de um ID de conteúdo ou os endereços de um nó |
| `/sorafs/cid/{cid}`, `/.well-known/sorafs/manifest` | Nenhuma | Fornecer conteúdo do SoraFS a partir deste nó |
| `/v1/evidence/*` | Conta de um jurado, auditor ou revisor designado | Visualizar evidências de moderação do SoraFS em uma sessão com tempo limitado, retenções legais e um log de acesso |
| `/v1/soracloud/*` | Conta; nenhuma para descoberta pública | Implantar e operar serviços, aplicações, agentes, modelos e trabalhos de treinamento do SoraCloud |
| `/v1/content/{bundle}/{path}` | Depende do manifesto do pacote | Fornecer um arquivo de um pacote de conteúdo na cadeia |
| `/api/*`, `/v1/app-api/*`, `/v1/api/cid/*` | Definida pelo serviço hospedado | Encaminhar requisições a uma aplicação hospedada no SoraCloud |
| `/v1/soradns/directory/*` | Nenhuma | Ler o diretório de resolvedores mais recente do SoraDNS e seus eventos |
| `/v1/vpn/*` | Conta; nenhuma para `profile` | Cotar e abrir sessões de VPN da SoraNet e ler seus recibos |
| `/v1/soranet/privacy/*` | Operador | Coletar telemetria dos nós de retransmissão com preservação da privacidade |

SCCP é o protocolo entre cadeias da SORA. Suas rotas apenas leem o estado confirmado; uma transferência precisa de uma rota que o Parlamento tenha ativado, e o protocolo não está qualificado para uso em produção.

### Operação do nó {#node-operation}

| Família de rotas | Autenticação | Finalidade e rotas principais |
| ------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/v1/node/*` | Nenhuma para `capabilities`; operador ou conta para projeções | Ler a versão da ABI, a versão do modelo de dados e as capacidades de consulta do nó |
| `/v1/configuration`, `/v1/policy` | Operador | Ler a configuração ativa e a política de admissão do nó |
| `/v1/operator/auth/*` | WebAuthn, ou operador para gerenciar credenciais | Inscrever chaves de segurança de operador e abrir [sessões de operador](#operator-request-protocol) |
| `/v1/telemetry/*` | Nenhuma | Ler o snapshot mais recente da telemetria dos nós ou receber a telemetria da rede em tempo real |
| `/v1/sumeragi/*`, `/v1/runtime/*` | Consulte [consenso e ambiente de execução](#consensus-and-runtime-endpoints) | Observar o consenso e preparar atualizações do ambiente de execução |
| `/v1/debug/*`, `/debug/pprof/profile` | Operador | Inspecionar o cache de provas entre espaços de dados; a análise de desempenho da CPU precisa de um build com o recurso `profiling-endpoint` |

### Limites de leitura do status do pipeline {#pipeline-status-read-limits}

`GET /v1/pipeline/transactions/status` pode recusar uma leitura devido a limites de recursos:

- **413, `history_read_exceeds_request_budget`:** um item de histórico necessário excede o orçamento da requisição. `details.field` identifica o recurso; `details.actual`, a quantidade necessária; e `details.expected`, o limite. A resposta não tem indicação de nova tentativa; repetir a mesma requisição com o mesmo orçamento não resolve esse limite.
- **429:** a capacidade local de leitura impediu a conclusão. Aguarde de acordo com `Retry-After` e com a indicação correspondente `details.retry_after_seconds` antes de tentar novamente.

Nenhuma das duas recusas estabelece a ausência da transação nem um resultado terminal de execução.

## Consultas de coleções {#collection-queries}

As rotas que listam uma coleção, como `/v1/accounts`, `/v1/assets/definitions`, `/v1/nfts`, `/v1/transactions/query` e `/v1/subscriptions`, compartilham uma mesma linguagem de consulta. Envie os controles como parâmetros de consulta à rota `GET` ou como membros JSON à rota `POST .../query` correspondente.

| Controle | Significado |
| --------------- | -------------------------------------------------------------------------------------------- |
| `filter` | Condição sobre os campos da linha, com no máximo 32 KiB |
| `sort` | Até 8 campos separados por vírgulas; um `-` inicial ordena em ordem decrescente |
| `select` | Até 64 campos a retornar |
| `limit` | Linhas por página; o padrão é 100 e o máximo é 500, a menos que o operador os altere |
| `cursor` | O valor `next_cursor` da página anterior |
| `include_total` | Conta todas as linhas correspondentes e retorna a contagem como `total` |
| `aggregate` | Somente `POST`: agrupa linhas e calcula `count`, `sum`, `min`, `max`, `avg` ou `distinct_count` |

Um filtro compara campos com `=`, `!=`, `<`, `<=`, `>`, `>=`, `in`, `not in`, `is null` ou `exists()` e combina condições com `and`, `or` e `not`. A resposta tem sempre a mesma forma:

```json
{ "items": [], "next_cursor": null }
```

Continue até que `next_cursor` seja `null`. Uma página pode ser curta ou vazia e ainda assim ter uma próxima página. As coleções de histórico, como transações, histórico de contas, movimentações de ativos e eventos de contratos, retornam primeiro as linhas mais recentes e rejeitam `sort`, `include_total` e `aggregate`.

O Torii não ignora nada silenciosamente: um parâmetro desconhecido, um campo que a coleção não expõe ou um valor malformado retorna `400` com um código que indica o controle, como `invalid_filter` ou `invalid_cursor`. Uma consulta que inspeciona linhas demais falha com `query_scan_limit_exceeded`; restrinja o filtro. A [especificação das consultas de coleções](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md) lista os campos de cada coleção.

Essas coleções compartilham uma única linguagem de consulta e um único envelope de página. Onde ambos os métodos existem, `GET` e `POST …/query` compartilham a semântica de consulta, e somente `POST` aceita `aggregate`. Para acordos de repo, `POST` exige uma assinatura de conta canônica, enquanto `GET` permite leituras sem assinatura:

| Coleção | Lista | Consulta |
| --- | --- | --- |
|domínios |`GET /v1/domains` |`POST /v1/domains/query` |
|contas |`GET /v1/accounts` |`POST /v1/accounts/query` |
|definições de ativos |`GET /v1/assets/definitions` |`POST /v1/assets/definitions/query` |
|NFTs |`GET /v1/nfts` |`POST /v1/nfts/query` |
| lotes RWA | `GET /v1/rwas` | `POST /v1/rwas/query` |
| saldos de contas | `GET /v1/accounts/{account_id}/assets` | `POST /v1/accounts/{account_id}/assets/query` |
| titulares de ativos | `GET /v1/assets/{definition_id}/holders` | `POST /v1/assets/{definition_id}/holders/query` |
| movimentos de ativos | `GET /v1/assets/{definition_id}/movements` | `POST /v1/assets/{definition_id}/movements/query` |
| transações | — | `POST /v1/transactions/query` |
| transações de conta | `GET /v1/accounts/{account_id}/transactions` | `POST /v1/accounts/{account_id}/transactions/query` |
|acordos de repo |`GET /v1/repo/agreements` |`POST /v1/repo/agreements/query` |
|Permissões de conta |`GET /v1/accounts/{account_id}/permissions` |`POST /v1/accounts/{account_id}/permissions/query` |
| planos de assinatura | `GET /v1/subscriptions/plans` | `POST /v1/subscriptions/plans/query` |
| assinaturas | `GET /v1/subscriptions` | `POST /v1/subscriptions/query` |
| manifestos UAID | `GET /v1/space-directory/uaids/{uaid}/manifests` | `POST /v1/space-directory/uaids/{uaid}/manifests/query` |
|movimentos de contas |`GET /v1/accounts/{account_id}/history` |`POST /v1/accounts/{account_id}/history/query` |
| atividade de contratos | `GET /v1/contracts/activity` | `POST /v1/contracts/activity/query` |
| eventos de contratos | `GET /v1/contracts/events` | `POST /v1/contracts/events/query` |
| títulos | `GET /v1/bonds` | — |
| direitos sobre títulos | `GET /v1/bonds/{bond_id}/entitlements` | — |

As linhas de permissões contêm `name` e `payload`, incluindo concessões diretas e herdadas de funções. Os planos de assinatura contêm `id`, `provider`, `billing` e `pricing`. As assinaturas são linhas planas com `id`, `owned_by`, um `status` em minúsculas, seus campos de estado, `invoice` e `plan`. Os registros de manifesto UAID ficam em `items`; o UAID delimita o caminho e o cursor.

## Autenticação de conta, visibilidade e cursores do explorador {#account-authentication-visibility-and-explorer-cursors}

### Protocolo de requisições de conta da aplicação {#app-account-request-protocol}

<FlowScene name="signedRequest">

1. O cliente constrói os bytes da requisição para uma rede e os assina.
2. A requisição leva a conta, a chave pública, a assinatura, o horário e um nonce.
3. O Torii verifica se a chave pertence à conta, se a assinatura é válida e se a requisição é recente e nova.
4. O Torii lê apenas os espaços de dados que essa conta pode ver.
5. O cliente recebe o resultado.

</FlowScene>

As rotas voltadas a aplicações aceitam nenhum cabeçalho de autenticação, uma única prova direta de chave única ou uma única testemunha multisig. Cada cabeçalho de autenticação deve aparecer no máximo uma vez.

Para uma prova direta, envie os cinco cabeçalhos juntos:

- `X-Iroha-Account`: o endereço de conta exato e canônico em hexadecimal minúsculo com `0x` ou um alias de conta ASCII canônico e ativo. O texto I105 não é seguro como valor de campo HTTP; use a grafia hexadecimal canônica dessa conta.
- `X-Iroha-Public-Key`: os bytes canônicos da chave pública do signatário, sem a tag do algoritmo, em base64 estrito com preenchimento. Um ID de conta é um compromisso com um controlador e não contém a chave, portanto a requisição deve apresentá-la.
- `X-Iroha-Signature`: a carga útil da assinatura em base64 estrito com preenchimento.
- `X-Iroha-Timestamp-Ms`: um carimbo de data e hora Unix canônico em milissegundos, decimal e sem sinal, dentro da janela de desvio configurada.
- `X-Iroha-Nonce`: de 1 a 256 bytes ASCII imprimíveis (`0x21` a `0x7e`), único dentro da janela de proteção contra repetição.

O controlador de chave única registrado assina exatamente estes bytes:

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

A construção canônica da query string analisa o valor bruto como `application/x-www-form-urlencoded` (`+` significa espaço), decodifica a codificação percentual dos pares, ordena-os por `(key, value)` e os codifica novamente como formulário. O protocolo admite no máximo 64 pares decodificados e 64 KiB de texto bruto de query string. Calcule o hash dos bytes do corpo exatamente como foram transmitidos. Não insira um separador entre o ID da rede fixo de 32 bytes e o método em maiúsculas.

O verificador V1 também limita, antes da análise, o token do método a 32 bytes, o caminho da requisição com codificação percentual a 64 KiB e uma identidade direta de conta a 36 KiB. Os aliases de conta têm o limite estrutural mais rígido de três segmentos de nome mais os separadores. Exceder um limite faz a autenticação falhar antes da verificação da assinatura ou de uma alocação proporcional ao tamanho da entrada.

Uma conta pode registrar uma chave de assinatura separada, fora da cadeia, depois que a rede ativa a adição `iroha.account.signing_key.v1`. Essa conta passa a autenticar requisições ao Torii somente com essa chave: as requisições assinadas por seu controlador e as testemunhas multisig são recusadas. A assinatura cobre então um envelope vinculado à finalidade em torno da requisição, em vez de apenas os bytes da requisição. Leia a chave registrada e sua geração em `GET /v1/accounts/{account_id}/signing-key` e consulte a [especificação da chave de assinatura](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md) para conhecer o envelope.

Um controlador multisig deve, em vez disso, enviar `X-Iroha-Witness` como Norito canônico em base64 estrito com preenchimento e omitir `X-Iroha-Public-Key`, `X-Iroha-Signature`, `X-Iroha-Timestamp-Ms` e `X-Iroha-Nonce`. `X-Iroha-Account` é opcional nesta forma; quando presente, deve ser igual ao `subject_account` da testemunha. A `CanonicalRequestWitnessV1` contém `schema_version`, `subject_account`, `timestamp_ms`, `nonce`, um `Hash` do Iroha dos bytes da requisição para a rede exata, até o digest do corpo, mas sem os campos de atualidade, no máximo 64 assinaturas de membros e a política multisig da conta. Cada assinatura identifica seu membro pelo índice, em ordem crescente. Cada membro assina a codificação Norito canônica dessa mesma carga útil sem as assinaturas e sem a política. O Torii verifica se a política corresponde ao compromisso da conta, e os membros verificados devem satisfazê-la. A testemunha codificada é limitada a 1 MiB.

Não fornecer nenhum cabeçalho de autenticação seleciona o acesso anônimo. Fornecer uma prova parcial, mista, repetida, malformada, desatualizada ou reutilizada faz a autenticação falhar; ela nunca recorre à visibilidade anônima.

### Protocolo de requisições de operador {#operator-request-protocol}

As rotas marcadas como autenticadas por operador exigem os quatro cabeçalhos, cada um uma única vez:

- `x-iroha-operator-public-key`: a chave pública canônica em multihash do Iroha.
- `x-iroha-operator-timestamp-ms`: o carimbo de data e hora Unix canônico em milissegundos, decimal e sem sinal.
- `x-iroha-operator-nonce`: de 1 a 256 bytes ASCII imprimíveis, único para essa chave dentro da janela de proteção contra repetição.
- `x-iroha-operator-signature`: a carga útil da assinatura em base64 estrito com preenchimento.

Os valores dos cabeçalhos não devem conter espaços em branco ao redor. A chave de operador assina:

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

As regras de caminho, query string, corpo, carimbo de data e hora e nonce são as mesmas regras canônicas usadas pelo protocolo de aplicação. A chave também deve ser admitida por `[torii.operator_signatures]`: liste-a em `allowed_public_keys` ou habilite explicitamente `allow_node_key` ao usar a chave do nó. Quando o cache de proteção contra repetição está saturado, a requisição é recusada por segurança com `503 Service Unavailable`.

A assinatura exata da requisição é sempre obrigatória. Quando `[torii.operator_auth].enabled = true`, cada rota comum de operador também exige um `x-iroha-operator-session` válido; quando `require_mtls = true`, ela exige ainda `x-forwarded-client-cert` de um ponto de ingresso confiável. Nenhum dos dois fatores substitui a assinatura da requisição.

A inscrição e o login com WebAuthn usam estes quatro endpoints JSON:

| Método e endpoint | Finalidade |
| --------------------------------------------- | ---------------------------------------- |
| `POST /v1/operator/auth/registration/options` | Inicia a inscrição de uma credencial WebAuthn |
| `POST /v1/operator/auth/registration/verify` | Verifica e persiste a credencial |
| `POST /v1/operator/auth/login/options` | Inicia a autenticação WebAuthn |
| `POST /v1/operator/auth/login/verify` | Verifica a asserção e emite uma sessão |

Configure `torii.operator_auth.tokens` com valores de inicialização dedicados. Antes que exista alguma credencial, envie um deles como `x-iroha-operator-token` para iniciar o primeiro registro. Esse token nunca autoriza uma rota comum de operador, e os valores `x-api-token` do listener nunca são reutilizados neste fluxo. Quando já existe uma credencial, inscrever outra exige uma sessão autenticada. A verificação do login retorna o token de sessão, que deve ser enviado junto com cada nova assinatura de requisição de operador para a rede exata. As credenciais persistem em `<torii.data_dir>/operator_auth/operator_webauthn.json`. Um operador as lista com `GET /v1/operator/auth/credentials` e remove uma delas com `DELETE /v1/operator/auth/credentials/{credential_id}`.

As rotas ISO 20022 aplicam duas verificações independentes. Primeiro, a requisição deve passar por esta lista de permissões de operadores e por este protocolo de assinatura; em seguida, o manipulador ISO exige que a mesma chave ocupe o papel exato de participante ou de auditoria descrito abaixo.

### Visibilidade do livro-razão e cursores do explorador {#ledger-visibility-and-explorer-cursors}

As leituras do livro-razão voltadas a aplicativos usam a fronteira opcional de conta de aplicativo descrita acima. Uma requisição sem assinatura recebe apenas os espaços de dados configurados como públicos. Uma requisição com assinatura válida acrescenta os espaços de dados vinculados ao UAID atual do chamador, cada espaço de dados restrito indicado por uma permissão exata `CanReadRestrictedDataspace { dataspace }`, ou todas as rotas quando a conta possui `CanReadAllLedgerData`.

Use a rota que corresponde à autoridade do chamador:

| Método e endpoint | Autenticação e visibilidade |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `POST /v1/transactions/query` | Assinatura de conta opcional; aplica a visibilidade do chamador |
| `POST /v1/pipeline/transactions/details` | Corpo de consulta assinado; lê uma transação por completo |
| `GET /v1/triggers/completed` | Assinatura de requisição de operador; lê conclusões de gatilhos a partir de resultados de execução confirmados |

O mesmo objeto de visibilidade filtra as leituras de contas, domínios, definições de ativos, ativos, NFTs, RWAs, titulares e do explorador. Um objeto ausente e um objeto fora das rotas visíveis do chamador são intencionalmente indistinguíveis. O histórico de transações e instruções confirmadas só é mostrado quando todas as partes de rota registradas para a transação são visíveis. Portanto, uma transação com vários espaços de dados fica oculta mesmo quando apenas uma parte participante está fora do escopo do chamador; um contexto de roteamento ausente, desatualizado ou malformado só é visível para um leitor global.

O Torii aplica esse escopo antes dos filtros, da paginação, das contagens ou das projeções do usuário nos caminhos de SSE, de WebSocket, de eventos de contratos e de reenvio de eventos. Os streams de longa duração reavaliam a mesma autorização à medida que as permissões do livro-razão mudam e terminam com uma falha genérica de autorização depois que o acesso é revogado.

As coleções do explorador aceitam os controles `filter`, `select`, `limit` e `cursor` das [consultas de coleções](#collection-queries) e rejeitam `sort`, `include_total` e `aggregate`. As coleções baseadas no estado mundial (contas, domínios, definições de ativos, ativos, NFTs e RWAs) usam cursores de conjunto de chaves opacos e canônicos em base64url. O limite padrão da página é 25, o máximo é 100, e uma página inspeciona no máximo 512 chaves candidatas. Cada cursor está vinculado à sua coleção, aos filtros, à última chave canônica e ao digest do conjunto de rotas visível para o chamador; por isso, não pode ser reutilizado em outra consulta nem depois que a visibilidade do chamador muda.

Os feeds são `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` e `instructions/latest`. Leia um deles com `GET /v1/explorer/{collection}` ou `POST /v1/explorer/{collection}/query`. Uma página de `blocks` pode conter até 1.000 linhas. Os filtros de pertencimento aceitam uma única igualdade de string na conjunção externa: `domain` e `with_asset` para contas, `domain` para NFTs e RWAs, `asset_id` para transações e `account` ou `asset_id` para instruções.

Os cursores de histórico de blocos, transações, transações mais recentes, instruções e instruções mais recentes também fixam a altura e o hash de bloco do snapshot confirmado. Toda resposta contém `items` e `next_cursor`. Um cursor de outra rota ou de outro conjunto de filtros, um digest de visibilidade alterado ou um snapshot que o nó não consegue mais validar é recusado por segurança. A varredura do histórico permanece dentro da autorização de admissão de consultas do Torii enquanto o worker bloqueante é executado.

Os fluxos SSE do Explorer emitem resumos filtrados e recalculam a visibilidade conforme mudam as permissões do livro-razão: perder um acesso detido na admissão encerra o fluxo, e revogar uma concessão de espaço de dados adquirida posteriormente restringe a saída subsequente. Fluxos de eventos como `GET /v1/events/sse` terminam assim que o leitor perde qualquer escopo de espaço de dados que o fluxo tenha observado. A rota nativa `GET /v1/blocks/stream` é diferente: emite blocos assinados completos, exige `CanReadAllLedgerData` durante a negociação inicial e encerra a conexão se essa permissão for posteriormente revogada. Não use o fluxo nativo para um explorador limitado a espaços de dados.

O stream em tempo real de diagnóstico do consenso, `GET /v1/sumeragi/status/sse`, também não é um feed anônimo de espaços de dados. Ele exige o quarteto completo de cabeçalhos de assinatura de operador em cada tentativa de conexão. Os clientes geram uma nova assinatura para o URI exato do stream e não seguem redirecionamentos nem reenviam uma tentativa assinada por meio de uma nova tentativa automática de transporte.

## Ponte ISO 20022 {#iso-20022-bridge}

Torii monta a ponte ISO 20022 em `/v1/iso20022/*` em todas as compilações; ela só atende envios quando `torii.iso_bridge.enabled` está definido. A ponte é propositalmente delimitada: não é um gateway de compensação ISO 20022 de uso geral, mas um subconjunto suportado para transformar mensagens de pagamento selecionadas em liquidações atômicas assinadas no Iroha e para rastrear o status delas no livro-razão.

Configure um `torii.iso_bridge.store_dir` local e durável antes de admitir qualquer envio. O campo de configuração só é opcional para que um nó possa iniciar para uso somente leitura ou de diagnóstico: todo envio ISO autenticado exige o diretório e retorna `503 Service Unavailable`, que permite uma nova tentativa, quando a persistência está ausente ou quando falha a gravação de um tombstone de proteção contra repetição ou de um registro detalhado.

### Endpoints ISO 20022 do Torii {#torii-iso-20022-endpoints}

| Método e endpoint | Finalidade |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `POST /v1/iso20022/pacs008` | Envia uma transferência de crédito de cliente FI-to-FI e constrói a liquidação atômica correspondente |
| `POST /v1/iso20022/pacs009` | Envia uma transferência de crédito FI-to-FI usada para PvP ou para o financiamento em dinheiro de operações com valores mobiliários |
| `POST /v1/iso20022/pacs002` | Envia um relatório de status de pagamento pertencente à contraparte; a liquidação precisa de evidência de transação confirmada |
| `POST /v1/iso20022/pacs004` | Envia uma devolução de pagamento pertencente à contraparte |
| `POST /v1/iso20022/camt056` | Envia uma solicitação de cancelamento de pagamento pertencente ao originador |
| `POST /v1/iso20022/sese023` | Envia uma instrução de liquidação de valores mobiliários |
| `POST /v1/iso20022/sese024` | Envia uma mensagem de status de liquidação de valores mobiliários pertencente à contraparte |
| `POST /v1/iso20022/sese025` | Envia uma confirmação de liquidação de valores mobiliários pertencente à contraparte |
| `POST /v1/iso20022/colr012` | Envia uma mensagem de substituição de garantia |
| `GET /v1/iso20022/messages/{msg_id}` | Lê o registro canônico da ponte para uma mensagem |
| `GET /v1/iso20022/audit/messages` | Lê o manifesto de auditoria de mensagens, que evidencia adulterações |
| `GET /v1/iso20022/messages/{msg_id}/pacs002` | Gera o status atual do pagamento como XML `pacs.002` |
| `GET /v1/iso20022/messages/{msg_id}/pacs004` | Gera a devolução atual do pagamento como XML `pacs.004` |
| `GET /v1/iso20022/messages/{msg_id}/camt029` | Gera a resolução atual do cancelamento como XML `camt.029` |
| `GET /v1/iso20022/messages/{msg_id}/sese024` | Gera o status atual da liquidação como XML `sese.024` |
| `GET /v1/iso20022/messages/{msg_id}/sese025` | Gera a confirmação atual da liquidação como XML `sese.025` |

Os envios de `pacs.008` devem fornecer o ID da mensagem, um UETR, o valor da liquidação interbancária, a moeda, a data de liquidação, os IBANs do devedor e do credor e os BICs do devedor e do credor. Quando há dados de referência configurados, a ponte também verifica as correspondências entre BIC, IBAN e moeda ISO 4217 antes que a transação gerada entre no pipeline.

Os envios de `pacs.009` devem fornecer o ID da mensagem de negócio, o ID da definição da mensagem, a data e hora de criação, um UETR, o valor da liquidação interbancária, a moeda, a data de liquidação, os BICs do agente que instrui e do agente instruído e os IBANs do devedor e do credor. Se a mensagem incluir `Purp`, a ponte aceitará somente o financiamento destinado a valores mobiliários: `Purp=SECU`.

Os dois endpoints aceitam somente envelopes XML ISO. Cada mensagem também deve conter um elemento `NexusSettlement`, no namespace `urn:iroha:iso20022:nexus:v1`, dentro de `SplmtryData/Envlp`. Ele declara a intenção de liquidação do remetente, e todos os campos são obrigatórios:

| Campo | Significado |
| ------------------- | ------------------------------------------------------------------ |
| `NetworkId` | A rede que deve executar a liquidação |
| `ExpiresAtHeight` | A altura de bloco confirmada após a qual a liquidação não deve ser executada |
| `SourceAccountId` | A conta à qual o IBAN do devedor corresponde |
| `TargetAccountId` | A conta à qual o IBAN do credor corresponde |
| `AssetDefinitionId` | O ativo ao qual a moeda corresponde |

Os valores devem ser iguais às contas e ao ativo que o operador do gateway configurou para a mensagem; a ponte rejeita uma divergência em vez de escolher um dos lados. Cada moeda configurada também tem um valor máximo. A ponte envia então uma única instrução `SettleAtomic`; assim, a liquidação é concluída por inteiro ou não altera nada.

A resposta é `202 Accepted` com `message_id`, `transaction_hash`, `status`, `pacs002_code` e o contexto resolvido de livro-razão, conta e ativo. Aceitação não é liquidação: consulte periodicamente o registro da mensagem ou seu documento `pacs.002` até que a transação seja confirmada.

### Autorização de participantes e propriedade do ciclo de vida {#participant-authorization-and-lifecycle-ownership}

Toda ponte habilitada tem um catálogo de participantes. Cada entrada de participante tem um ID de participante exclusivo, uma ou mais chaves públicas de operador, um ou mais identificadores financeiros, um conjunto de perfis permitidos e os papéis `originator`, `counterparty` ou ambos. As chaves de operador e os identificadores financeiros não podem pertencer a mais de um participante. Configure `audit_admin_keys` separadamente; uma chave de administrador de auditoria não pode ser também uma chave de participante que faz alterações.

Todas as rotas ISO exigem uma assinatura de operador recente. Em um envio inicial `pacs.008`, `pacs.009`, `sese.023` ou `colr.012`, o operador autenticado deve pertencer ao participante identificado pela identidade financeira `From` do cabeçalho de aplicação. A identidade `To` deve ser resolvida para um participante configurado com o papel `counterparty`, e o perfil selecionado deve ser permitido para os dois participantes. A admissão durável registra o originador, a contraparte, o participante e a chave de operador que fizeram a admissão, o perfil original e a política original de assinatura incorporada.

A autorização do ciclo de vida é derivada desse registro imutável, e não de valores selecionados pelo chamador:

| Mensagem do ciclo de vida | Participante exigido |
| ---------------------------------------------- | -------------------------------------------------- |
| `pacs.002`, `pacs.004`, `sese.024`, `sese.025` | Contraparte original com o papel `counterparty` |
| `camt.056` | Originador original com o papel `originator` |

O perfil original e a política de assinatura permanecem fixados durante todo o ciclo de vida, portanto um chamador não pode selecionar um perfil mais fraco para uma atualização. Um código `pacs.002` que representa liquidação (`ACSC`, `ACCP`, `SETT` ou `SETTLED`) só muda o registro original para liquidado quando o Torii tem evidências confirmadas de que a transação foi bem-sucedida. Até lá, a requisição retorna `503` com o código `iso_settlement_outcome_pending`.

Qualquer um dos participantes originais pode ler o registro de sua mensagem e os documentos de saída gerados. O endpoint de auditoria retorna somente os registros em que o participante autenticado é o originador ou a contraparte. Um administrador de auditoria configurado separadamente recebe uma visão global de auditoria, somente leitura, e não pode enviar nem alterar mensagens. Participantes desconhecidos e identificadores de mensagens não relacionadas não são revelados.

### Identidade durável contra repetição e documentos de saída assinados {#durable-replay-identity-and-signed-outbox-documents}

Os tombstones de proteção contra repetição são o limite estrito de admissão. O Torii interrompe a inicialização se um tombstone estiver ilegível, grande demais, malformado, com nome incorreto, em conflito ou explicitamente incompatível. Ele também a interrompe se um registro detalhado tiver uma versão de esquema explicitamente incompatível, um participante, um perfil ou uma política de assinatura ausente da configuração atual ou um tombstone ativo ausente ou divergente.

Outros danos em registros detalhados são tratados de forma diferente: arquivos ilegíveis ou grandes demais, JSON inválido, registros inválidos no esquema atual, nomes de arquivo não canônicos e identidades de repetição em conflito são registrados em log ou ignorados. Um índice de auditoria da versão atual que esteja ilegível ou inválido é gerado novamente a partir dos registros retidos; somente uma versão explicitamente incompatível do índice de auditoria interrompe a inicialização. Monitore os logs de inicialização e reconcilie o manifesto de auditoria gerado novamente em vez de presumir que todo arquivo corrompido de registro detalhado impede o nó de atender requisições.

Cada registro detalhado retido mantém imutável a proveniência dos participantes. Um tombstone durável separado mantém o ID da mensagem, o hash da carga útil, o ID da mensagem de negócio e o UETR durante todo o TTL de deduplicação, mesmo depois que os detalhes do registro são removidos.

O Torii persiste a admissão contra repetição antes de assinar ou processar uma mensagem do ciclo de vida. Ele nunca remove uma identidade de repetição que não tenha expirado. Se a capacidade configurada estiver totalmente ocupada por registros protegidos ou identidades de repetição não expiradas, os envios recebem `503 Service Unavailable`, que permite uma nova tentativa, sem alterar o estado do ciclo de vida nem o contábil.

Todo documento `pacs.002`, `pacs.004`, `camt.029`, `sese.024` ou `sese.025` gerado é retornado como `application/xml` com estes cabeçalhos de resposta:

| Cabeçalho | Significado |
| ------------------------------ | ----------------------------------------------------- |
| `X-Iroha-Iso-Signature-Domain` | Sempre `iroha.iso20022.outbound.v2` |
| `X-Iroha-Iso-Signer` | Chave pública canônica do signatário configurado da ponte |
| `X-Iroha-Iso-Signature` | Assinatura em Base64 sobre os bytes XML com separação de domínio |

Verifique a assinatura sobre a sequência de bytes UTF-8 `iroha.iso20022.outbound.v2`, um byte zero e o corpo exato da resposta. Não reformate nem normalize o XML antes da verificação.

### Suporte adicional de análise e mapeamento {#additional-parser-and-mapping-support}

O utilitário ISO da IVM também valida e materializa as seguintes famílias de mensagens para validação de envelopes, mapeamento de liquidação ou reconciliação posterior. Elas não têm rotas próprias no Torii.

| Família de mensagens | Suporte atual |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `head.001` | Validação do cabeçalho de aplicação de negócio para envelopes ISO, incluindo `BizMsgIdr`, `MsgDefIdr`, a data e hora de criação e os campos BIC opcionais do remetente e do destinatário |
| `pacs.007`, `pacs.028`, `pacs.029` | Análise de estorno de pagamento, solicitação de status e resolução ou status de investigação |
| `pain.001`, `pain.002` | Validação de iniciação de pagamento de cliente e de relatório de status de pagamento |
| `camt.052`, `camt.053`, `camt.054` | Validação de relatório, extrato e notificação de conta |

## Sessões do Kaigi {#kaigi-sessions}

O Kaigi registra no Iroha a criação de reuniões, as mudanças de participação, os manifestos de retransmissão, o uso e o estado de encerramento. As aplicações são responsáveis pelo transporte de mídia e de sinalização. As ações privadas provam o conhecimento de uma abertura em relação ao contexto autenticado exato do livro-razão; os signatários, as contas originais dos participantes, a duração e o gás cobrado permanecem visíveis no livro-razão.

O ciclo de vida consiste em `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `RecordKaigiUsage` e `EndKaigi`. No modo `ZkRosterV1`, criar, entrar, sair e encerrar exigem, cada um, um conjunto completo de compromisso, anulador, raiz atual da lista de membros e prova de autorização. O uso privado exige sua própria prova de uso. Uma assinatura do organizador, por si só, não pode substituir a autorização de criação ou de encerramento do organizador.

O Torii expõe as seguintes leituras voltadas a aplicações:

| Rota | Autenticação | Finalidade |
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
| `/v1/kaigi/calls/{call_id}` | nenhuma | registro atual da chamada |
| `/v1/kaigi/calls/{call_id}/participation` |solicitação de conta de rede exata canônica|a situação do próprio chamador assinado|
| `/v1/kaigi/calls/{call_id}/signals` | requisição de conta canônica para a rede exata | metadados de sinalização confirmados, com paginação |
| `/v1/kaigi/calls/{call_id}/events` | requisição de conta canônica para a rede exata | stream do ciclo de vida da chamada |
| `/v1/kaigi/relays` | requisição de operador incluído na lista de permissões | resumo dos nós de retransmissão |
| `/v1/kaigi/relays/{relay_id}` | requisição de operador incluído na lista de permissões | registro e detalhes de integridade de um nó de retransmissão |
| `/v1/kaigi/relays/health` | requisição de operador incluído na lista de permissões | integridade agregada dos nós de retransmissão |
| `/v1/kaigi/relays/events` | requisição de conta canônica para a rede exata | stream de eventos de registro e de integridade dos nós de retransmissão |

A visão voltada a aplicações é uma projeção, não o livro-razão de participação completo e autoritativo. Obtenha as identidades e as sequências de participação originais a partir do estado retido autenticado ao preparar uma prova.

As rotas de chamada `participation` e `events` não estão em `/openapi.json`.

As rotas de retransmissão também dependem da configuração da API de aplicação e da telemetria da implantação. Os eventos de domínio do Kaigi incluem `KaigiRosterSummary`, `KaigiRelayManifestUpdated`, `KaigiRelayHealthUpdated` e `KaigiUsageSummary`. O fato de uma rota estar acessível não estabelece, por si só, a qualificação das provas, da mídia, do transporte de retransmissão nem da implantação.

### Teste rápido com a CLI {#cli-smoke-test}

O comando de início rápido cria uma chamada transparente e exibe seu identificador e as dicas de conexão. A conta configurada deve ter autoridade sobre o domínio existente e totalmente qualificado que foi escolhido. Todo comando que envia uma transação precisa de um pagador da taxa explícito: `--fee-payer authority` cobra da conta que faz o envio.

```bash
iroha --fee-payer authority app kaigi quickstart \
  --domain streaming.universal --summary-out kaigi-summary.json
```

Use contas registradas separadas para o organizador e para o participante no ciclo de vida transparente explícito. Execute as ações do organizador com a configuração de cliente dele e as ações do participante com a configuração do participante.

```bash
iroha --config host.toml --fee-payer authority app kaigi create \
  --domain streaming.universal \
  --call-name daily \
  --host <host-i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha --config host.toml --fee-payer authority app kaigi invite \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi join \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi leave \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config host.toml --fee-payer authority app kaigi record-usage \
  --domain streaming.universal --call-name daily --duration-ms 120000 --billed-gas 1500

iroha --config host.toml --fee-payer authority app kaigi end \
  --domain streaming.universal --call-name daily
```

Uma sala autenticada, que é o padrão, precisa de um convite do organizador para cada entrada. Escolha `--room-policy public` para permitir que qualquer conta entre.

Para chamadas privadas, a opção mais simples é `--secret-file`: a CLI mantém o segredo do chamador nesse arquivo, acessível somente ao proprietário, e prova cada ação localmente. Para usar um provador externo, use `create --privacy-mode zk-roster-v1` com `--commitment-hex`, `--nullifier-hex`, `--roster-root-hex` e `--proof-hex`; cada ação privada posterior do ciclo de vida também precisa de seus artefatos de prova completos. Os argumentos escalares são valores Pasta canônicos de 32 bytes em little-endian, não hashes marcados do livro-razão. O nó deve ter chaves governadas ativas, selecionadas por `zk.kaigi_authorization_vk` e `zk.kaigi_usage_vk`. Falhas de prova ou de política rejeitam a ação privada solicitada.

Consulte [Autorização do Kaigi em JavaScript](/pt/guide/tutorials/kaigi.md) para conhecer o gerador de provas atual, o fluxo de trabalho com estado retido e os limites de qualificação.

## Status e métricas {#status-and-metrics}

Os endpoints de status e de métricas são os primeiros que você deve conectar aos painéis:

- `/status` expõe os campos de nível superior de nós, blocos, fila e consenso
- `/metrics` expõe contadores, medidores e histogramas do Prometheus

`/status` responde `503` com o código `status_state_busy` quando o nó está ocupado com uma atualização do livro-razão. Tente novamente após um instante; `/status/blocks` e `/health` são verificações mais leves.

O roteamento do SORA Nexus é obrigatório. A saída de status inclui os espaços de dados e as faixas de execução configurados; seus catálogos e o estado de roteamento confirmado determinam a topologia informada.

## JSON versus Norito {#json-vs-norito}

Os endpoints que oferecem ambas as representações, como `/status` e `/v1/sumeragi/status`, respondem em JSON quando a requisição não tem cabeçalho `Accept` ou tem apenas os intervalos `*/*` ou `application/*` com qualidade diferente de zero. Solicite Norito explicitamente:

```http
Accept: application/x-norito
```

Um endpoint que produz apenas uma representação rejeita com `406` um valor de `Accept` que a exclua. Quando um endpoint aceita Norito tipado diretamente, use `application/x-norito` como tipo de conteúdo da requisição. Consulte [Norito](/pt/reference/norito.md#torii-and-norito-rpc) para conhecer os detalhes de transporte.

## Perfis de telemetria {#telemetry-profiles}

A visibilidade dos endpoints depende da configuração `telemetry_profile` no nível raiz do nó. A configuração atual expõe cinco níveis de perfil:

| Perfil | `/status` | `/metrics` | Rotas de desenvolvedor |
| ----------- | --------- | ---------- | ---------------- |
| `disabled` | não | não | não |
| `operator` | sim | não | não |
| `extended` | sim | sim | não |
| `developer` | sim | não | sim |
| `full` | sim | sim | sim |

O perfil padrão é `operator`. As rotas de desenvolvedor são `/v1/sumeragi/params`, `/v1/sumeragi/bls-keys` e `/v1/debug/axt/cache`. O stream de consenso `/v1/sumeragi/status/sse` precisa de `extended`, `developer` ou `full`. As demais rotas de consenso e de telemetria funcionam em todos os perfis, exceto `disabled`.

## Atalhos da CLI {#cli-shortcuts}

A CLI `iroha` já encapsula muitos desses endpoints:

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

`ops sumeragi params` funciona somente em um nó com o [perfil de telemetria](#telemetry-profiles) `developer` ou `full`.

## Referências do repositório upstream {#upstream-references}

- [Visão geral da API e da observabilidade no README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/README.md)
- [Implementação da ponte ISO 20022](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/iso20022_bridge.rs)
- [Desempenho e métricas](/pt/guide/advanced/metrics.md)
