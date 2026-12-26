---
translation_locale: pt
translation_source: /blockchain/sora-nexus-services.md
translation_source_hash: 2cdf014266f7ca65fa9e3828a8789fea7bc55c12dbd8e5f0c16c347e55c63bd3
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Serviços da SORA Nexus {#sora-nexus-services}

A SORA Nexus acrescenta ao Iroha 3 camadas de serviço voltadas a aplicações. Esses serviços não são livros-razão separados. Eles estão ancorados no estado mundial do Iroha, em manifestos Norito, em registros de governança e em famílias de rotas do Torii.

A disponibilidade depende do build do nó e do perfil da rede. Use [`/openapi.json`](/pt/reference/torii-endpoints.md#app-and-sora-route-families) para descobrir as rotas geradas da API de aplicações no nó de destino. As rotas públicas locais de CID e well-known do SoraFS são montadas fora desse documento gerado, portanto teste essas rotas diretamente ao verificar uma implantação.

## Mapa de componentes {#component-map}

| Componente | Função | Interfaces principais |
| --- | --- | --- |
| [Soracloud](#soracloud) | Implantação de aplicações, serviços hospedados e controle do ciclo de vida dos serviços. | `/v1/soracloud/*`, `/api/*`, `iroha soracloud ...` |
| [Inrou](#inrou) | Ambiente de execução HTTP hospedado para revisões de serviços do Soracloud que precisam de um plano HTTP ativo. | Configuração do ambiente de execução do Soracloud, anúncios de capacidades dos hosts, estado de execução das réplicas |
| [SoraNet](#soranet) | Leituras em três saltos de conteúdo público fixado no SoraFS e uma VPN paga com um único nó de retransmissão de saída. | `iroha app sorafs private-read`, `/v1/vpn/*` |
| [Disponibilidade de dados (DA)](#data-availability-da) | Compromissos e intenções de pin para cargas úteis às quais se referem as pistas do Nexus, os manifestos do SoraFS e os fluxos de prova. | `/v1/da/*`, `iroha app da`, `FindDaPinIntent*`, `[nexus.da]` |
| [SoraFS](#sorafs) | Armazenamento endereçado por conteúdo para manifestos, cargas úteis CAR, conteúdo fixado, buscas pelo gateway e provas de recuperabilidade. | `/v1/sorafs/*`, `/sorafs/*`, `sorafs_cli`, `FindSorafsProviderOwner` |
| [SoraDNS](#soradns) | Nomenclatura determinística e atestação de resolvedores para serviços e conteúdo hospedados na SORA. | `/v1/soradns/*`, `/soradns/*`, eventos do diretório de resolvedores |
| [Hospedagem de conteúdo](#content-hosting) | Pequenos pacotes estáticos armazenados no livro-razão e servidos pelo Torii. | `/v1/content/*`, `iroha app content` |
| [Kaigi](#kaigi) | Registros de chamadas no livro-razão: membros, uso e pagamento. | `/v1/kaigi/*`, `iroha app kaigi` |
| [Taikai](#taikai) | Segmentos assinados de uma transmissão ao vivo, publicados pela DA. | `iroha app taikai`, `/v1/da/ingest` |
| [Aitai](#aitai) | Liquidação entre moeda fiduciária e ativos no nível da aplicação, baseada em registros de escrow nativo e não em um livro-razão separado. | `OpenAssetEscrow`, `FindAssetEscrow*`, `EscrowEventFilter`, funções incorporadas `escrow_*` da linguagem Kotodama |

```mermaid
flowchart LR
    app["Application or user"] --> dns["SoraDNS name resolution"]
    app --> aitai["Aitai escrow app"]
    dns --> route["Soracloud route"]
    dns --> content["SoraFS content gateway"]
    route --> ivm["Deterministic IVM service"]
    route --> inrou["Inrou hosted HTTP service"]
    aitai --> escrow["Native escrow records"]
    content --> da["DA pin intents and commitments"]
    da --> storage["SoraFS providers"]
    app --> net["SoraNet (Rust)"]
    net --> pinned["Pinned public SoraFS content"]
    ledger["Iroha world state and governance"] --> dns
    ledger --> route
    ledger --> content
    ledger --> da
    escrow --> ledger
```

## Fluxos comuns {#common-flows}

### Aplicação dividida hospedada {#hosted-split-application}

Uma aplicação típica que combina várias camadas de serviço usa todos os componentes juntos:

<FlowScene name="hostedApp">

1. Um navegador abre o host público, por exemplo `<app>.sora`, registrado pelo SoraDNS.
2. Os recursos estáticos do frontend vêm do SoraFS, onde foram empacotados e fixados.
3. O Soracloud roteia `/api/v1/search` para um serviço HTTP do Inrou.
4. O Soracloud roteia `/api/auth` e `/api/v1/user` para manipuladores determinísticos da IVM.

</FlowScene>

| Caminho | Camada que o atende | Motivo |
| ----------------- | --------------------- | ------------------------------------------------- |
| `/` | Conteúdo estático do SoraFS | Raiz de conteúdo reproduzível e cache no gateway |
| `/assets/*` | Conteúdo estático do SoraFS | Recursos endereçados por conteúdo e provas de manifesto |
| `/api/auth*` | Soracloud IVM | Estado de autenticação e de desafios de carteira protegido contra repetição |
| `/api/v1/user*` | Soracloud IVM | Mudanças de estado sensíveis à governança |
| `/api/v1/search*` | Soracloud Inrou | Serviço HTTP ativo com seu próprio cache ou índice |

### Publicação de conteúdo {#content-publication}

A publicação no SoraFS estabelece o armazenamento e a finalidade antes que um nome aponte para o conteúdo:

<FlowScene name="sorafsPublish">

1. O publicador empacota o conteúdo e seu manifesto.
2. O publicador registra um pin pago, e o livro-razão atribui os provedores.
3. O publicador envia os chunks aos provedores atribuídos.
4. Cada provedor verifica a carga útil completa e registra a conclusão.
5. O publicador lê o conteúdo de volta e verifica todos os digests.

</FlowScene>

O procedimento completo é:

1. Empacote a carga útil em um CAR determinístico, um plano de chunks e um manifesto Norito.
2. Registre o pin pago e verifique a atribuição finalizada de provedores em relação a um checkpoint confiável obtido de forma independente para a rede configurada.
3. Envie os chunks de origem autenticados aos provedores atribuídos. Cada provedor verifica a carga útil completa e envia sua própria conclusão nativa.
4. Verifique a conclusão finalizada de cada provedor atribuído, depois leia de volta cada recurso empacotado e confira o digest e o comprimento dele.
5. Registre qualquer evidência adicional de DA exigida pelo perfil de destino e vincule o conteúdo verificado a um nome do SoraDNS ou a uma rota de frontend estático do Soracloud.

## Aitai {#aitai}

O Aitai é o corredor de aplicações da SORA para liquidações no estilo de mercado em que um comprador e um vendedor coordenam um pagamento fora da cadeia enquanto o Iroha controla a custódia do ativo na cadeia. Para novos fluxos de custódia de ativos numéricos, ele deve usar a família de instruções de escrow nativo em vez de uma conta de escrow pertencente a um contrato.

O escrow nativo mantém a custódia no livro-razão. O vendedor abre uma oferta com `OpenAssetEscrow`, o comprador a aceita e marca o pagamento fora da cadeia com `AcceptAssetEscrow` e `MarkEscrowPaymentSent`, e o vendedor libera o ativo com `ReleaseAssetEscrow` ou cancela antes que o pagamento seja marcado. Se o comprador e o vendedor discordarem, qualquer um deles poderá abrir uma disputa, e uma conta com `CanResolveEscrowDispute` poderá dividir o valor bloqueado.

Para ver o ciclo de vida completo, os bloqueios genéricos de ativos, o escrow anônimo, as consultas, os eventos e os exemplos em Rust, consulte [Escrow nativo de ativos](/pt/blockchain/escrow.md).

| Interface do Aitai | Use-a para |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow` | Ofertas transparentes de ativos numéricos, incluindo fluxos de liquidação denominados em XOR. |
| `OpenAnonymousAssetEscrow`, `AcceptAnonymousAssetEscrow`, `MarkAnonymousEscrowPaymentSent`, `ReleaseAnonymousAssetEscrow`, `CancelAnonymousAssetEscrow` | As ofertas blindadas usam anexos de prova para os movimentos de depósito e de encerramento. |
| `OpenEscrowDispute`, `ResolveEscrowDispute`, `OpenAnonymousEscrowDispute`, `ResolveAnonymousEscrowDispute` | Abertura de disputas e resolução no estilo de um tribunal. |
| `FindAssetEscrowById`, `FindAssetEscrowsBySeller`, `FindAssetEscrowsByBuyer`, `FindAssetEscrowsByStatus` | Páginas de status da aplicação, rotinas de conciliação e ferramentas de suporte. |
| `EscrowEventFilter` | Inscrições em tempo real em eventos de escrow transparente por ID do escrow, vendedor, comprador, status ou tipo de evento. |
| Kotodama `escrow_open_offer`, `escrow_accept`, `escrow_mark_payment_sent`, `escrow_release`, `escrow_cancel`, `escrow_open_dispute`, `escrow_resolve_dispute` | Chamadas de contratos Kotodama baseadas nas chamadas de sistema de escrow V1. |

Para o uso público na Taira ou na Minamoto, trate o sistema de pagamento fora da cadeia e qualquer fluxo de suporte ou de tribunal como política da aplicação. O Iroha registra o estado da custódia, os eventos do ciclo de vida, os hashes de evidências e o movimento final do ativo; por si só, ele não verifica a liquidação em moeda fiduciária.

## Verificar um nó de destino {#check-a-target-node}

Antes de usar os exemplos desta página, confirme que a família de rotas existe no nó de destino:

```bash
export TORII_URL=https://taira.sora.org

curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(test("^/v1/(soracloud|sorafs|soradns|content|kaigi|connect|vpn|da)/"))'

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" | jq .
```

`/openapi.json` é o endpoint OpenAPI canônico. A disponibilidade exata das rotas depende dos recursos incluídos na compilação e da configuração da rede. O documento não enumera as rotas públicas locais de CID e well-known do SoraFS; verifique esses endpoints diretamente, como descrito abaixo.

### Verificações rápidas somente leitura na Taira {#taira-read-only-smoke-checks}

O endpoint público da Taira é útil para verificações de leitura, mas não o use para exemplos que alteram o estado, a menos que você opere uma conta autorizada e pretenda mudar o estado público da rede de testes.

```bash
export TORII_URL=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" \
  | jq '{version: .build.version, peers, blocks, lanes: (.teu_lane_commit | length)}'

curl -fsS "$TORII_URL/v1/vpn/profile" \
  | jq '{available, relay_endpoint, supported_exit_classes}'

curl -fsS "$TORII_URL/v1/sorafs/storage/peers?limit=4" \
  | jq '{gateway_base_url, pin_torii_urls}'

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/soracloud/status" \
  | jq '.control_plane | {service_count, services: [.services[] | {service_name, current_version}]}'
```

A Taira pode expor rotas do plano de controle específicas da implantação que não estão listadas no mapa de caminhos do OpenAPI. Trate `/openapi.json` como a especificação gerada das rotas que ele contém e depois confirme diretamente as rotas específicas da implantação e as rotas públicas locais do SoraFS antes de documentá-las como disponíveis.

## Soracloud {#soracloud}

O Soracloud é o plano de controle de aplicações da SORA. Ele acompanha os pacotes de implantação, as revisões de serviços, o roteamento, o estado da distribuição gradual, as entradas de configuração autoritativas, os segredos criptografados dos serviços, os registros do catálogo de modelos e os recibos de execução.

O Soracloud usa dois planos de execução:

| Plano de execução | Ambiente de execução | Use-o para |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `DeterministicService` | `Ivm` | Autenticação, estado de cofres, leituras certificadas, manipuladores de caixas de mensagens ordenadas, mudanças sensíveis à governança |
| `HttpService` | `Inrou` | APIs HTTP ativas e serviços apoiados em cache ou índice |

O plano de controle é autoritativo. Os comandos de implantação, atualização, reversão, configuração, segredos, modelos e status são enviados pelo Torii e leem o estado mundial confirmado; eles não dependem de um espelho separado local à CLI. O roteamento público se baseia no prefixo mais longo, portanto um mesmo host registrado pode dividir o tráfego entre rotas HTTP hospedadas e rotas de API determinísticas.

O Soracloud também mantém no livro-razão registros de agentes, modelos, trabalhos de treinamento e arrendamentos do Hugging Face (`iroha soracloud agent`, `model` e `hf`). Esses comandos gerenciam registros, artefatos e arrendamentos. O Soracloud não executa inferência em um modelo enviado nem em um modelo arrendado do Hugging Face.

### Gerar a estrutura de uma aplicação dividida {#scaffold-a-split-app}

O modelo de aplicação dividida cria um frontend estático, uma API ativa hospedada e um serviço determinístico de cofre/API:

```bash
iroha soracloud app init \
  --template split-app \
  --app-name solswap_indexer \
  --app-version 0.1.0 \
  --public-host solswap-indexer.sora \
  --output-dir ./apps/solswap-indexer

iroha soracloud app plan \
  --manifest ./apps/solswap-indexer/app_manifest.json

iroha soracloud app doctor \
  --manifest ./apps/solswap-indexer/app_manifest.json
```

`plan` exibe a divisão das rotas, os manifestos dos serviços subordinados, os caminhos dos scripts do workspace e o modo esperado de publicação do frontend. `doctor` valida localmente a especificação da versão antes de você envolver o Torii.

### Implantar a aplicação e inspecionar seu estado {#deploy-and-inspect-app-state}

Reutilize uma mesma época futura de retenção do SoraFS em todas as novas tentativas da versão. Como o modelo de aplicação dividida contém um serviço do Inrou, qualifique o artefato exato dele nos armazenamentos offline dos provedores selecionados antes da mudança online:

```bash
export SORACLOUD_TORII_URL=https://<soracloud-enabled-torii>
export SORAFS_RETENTION_EPOCH=<future-unix-seconds>

iroha soracloud app preseed \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-target <validator-account,peer-id,absolute-store-path> \
  --inrou-preseed-max-capacity-bytes <bytes> \
  --inrou-preseed-helper /absolute/path/to/sorafs-node \
  --inrou-preseed-helper-sha256 <lowercase-sha256> \
  --receipt-out /absolute/path/to/solswap-inrou-preseed.json

iroha soracloud app release \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-receipt /absolute/path/to/solswap-inrou-preseed.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud app status \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Repita `--inrou-preseed-target` para cada armazenamento de provedor exigido pela política de implantação. `release` monta e sincroniza os manifestos, executa o diagnóstico da aplicação, envia uma única mudança canônica da infraestrutura da aplicação, reconcilia o status autoritativo e verifica os destinos ativos declarados. Uma aplicação com artefatos do Inrou precisa do recibo de pré-carga ou de um recibo assinado de validador para cada host planejado, passado com `--inrou-host-receipt`.

Para um serviço já implantado, use comandos com escopo de serviço:

```bash
iroha soracloud service status \
  --service-name solswap_indexer_live \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service rollback \
  --service-name solswap_indexer_live \
  --target-version 0.1.0 \
  --torii-url "$SORACLOUD_TORII_URL"
```

### Material de configuração e segredos {#config-and-secret-material}

As entradas de configuração e de segredos do Soracloud fazem parte do estado autoritativo da implantação. A implantação, a atualização e a reversão são recusadas por segurança quando os vínculos de configuração ou de segredos exigidos estão ausentes ou são incompatíveis com os manifestos ativos.

```bash
iroha soracloud service config-set \
  --service-name solswap_indexer_live \
  --config-name indexer/public_config \
  --value-file ./config/public-config.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service secret-set \
  --service-name solswap_indexer_live \
  --secret-name indexer/api_key \
  --secret-file ./secrets/api-key.envelope.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Use a ajuda da CLI para ver as opções exatas de credenciais exigidas pelo seu perfil:

```bash
iroha soracloud service config-set --help
iroha soracloud service secret-set --help
```

## Inrou {#inrou}

O Inrou é o ambiente de execução HTTP hospedado usado pelo Soracloud. Um nó do Iroha com o ambiente de execução do Soracloud incorporado projeta o estado admitido do Soracloud em um plano local de materialização, inicia as réplicas de serviços hospedados que lhe foram atribuídas como serviços de loopback e informa o estado de execução das réplicas ao modelo autoritativo. A hospedagem fica desligada por padrão. Um operador a ativa com `[soracloud_runtime.inrou] enabled = true` em um host capaz de executar as máquinas virtuais convidadas.

Use o Inrou para cargas de trabalho que precisam de uma interface HTTP ativa, como APIs de busca e manipuladores apoiados em cache. Uma réplica responde a requisições, mas não pode abrir conexões de rede de saída, portanto não pode coletar dados de outros sites. Uma resposta `text/event-stream` só funciona quando a réplica é executada no nó que recebe a requisição. Uma aplicação que precise funcionar por meio de qualquer nó deve usar consultas periódicas.

### Requisitos do ambiente de execução {#runtime-requirements}

- O ambiente de execução do manifesto do contêiner deve ser `Inrou`.
- O plano de execução do manifesto do serviço deve ser `HttpService`.
- `HttpService + Inrou` exige exatamente um `PersistentRootLeaseVolume` montado em `/`.
- Um serviço pode adicionar até 32 volumes de dados. Cada um é montado em `/var/lib/soracloud/volumes/<volume_name>`, e seu nome tem no máximo 15 bytes.
- Cada volume pertence a uma única réplica. As réplicas não compartilham disco, portanto mantenha em um serviço determinístico o estado de que todas as réplicas precisam.
- Um serviço tem de uma a quatro réplicas, e cada réplica precisa de seu próprio host.
- Os nós de hospedagem em produção devem anunciar uma capacidade real do Inrou em vez de operar apenas como proxy.

### Fragmento do manifesto {#manifest-fragment}

O exemplo abaixo mostra o formato dos dois manifestos. É um fragmento, não um pacote de implantação completo. `guest_images` precisa de pelo menos um conjunto de instruções. `published_artifact` permanece `null` até que a etapa de publicação preencha o digest do manifesto e o ID de conteúdo da imagem.

```jsonc
// container_manifest.json
{
  "schema_version": 1,
  "runtime": { "runtime": "Inrou", "value": null },
  "bundle_path": "/bundles/solswap-indexer.inrou",
  "entrypoint": "/app/bin/launch-indexer.sh",
  "args": [],
  "env": {
    "RUST_LOG": "info",
  },
  "inrou": {
    "schema_version": 1,
    "guest_images": {
      "x86_64": {
        "kernel_image_path": "/inrou/x86_64/vmlinux",
        "rootfs_image_path": "/inrou/x86_64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
      "aarch64": {
        "kernel_image_path": "/inrou/aarch64/vmlinux",
        "rootfs_image_path": "/inrou/aarch64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
    },
  },
  "lifecycle": {
    "start_grace_secs": 60,
    "stop_grace_secs": 30,
    "healthcheck_path": "/api/indexer/v1/health",
  },
}
```

```jsonc
// service_manifest.json
{
  "schema_version": 1,
  "service_name": "solswap_indexer_live",
  "service_version": "0.1.0",
  "execution_plane": { "execution_plane": "HttpService", "value": null },
  "replicas": 2,
  "route": {
    "host": "solswap-indexer.sora",
    "path_prefix": "/api/v1/search",
    "service_port": 8080,
    "visibility": { "visibility": "Public", "value": null },
    "tls_mode": { "tls": "Required", "value": null },
  },
  "lease_volumes": [
    {
      "volume_name": "root_disk",
      "kind": {
        "lease_volume": "PersistentRootLeaseVolume",
        "value": null,
      },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/",
      "max_total_bytes": 8589934592,
    },
    {
      "volume_name": "index_state",
      "kind": { "lease_volume": "ServiceLeaseVolume", "value": null },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/var/lib/soracloud/volumes/index_state",
      "max_total_bytes": 1073741824,
    },
  ],
}
```

Em tempo de execução, cada volume arrendado montado é exposto por variáveis de ambiente derivadas do nome do volume:

```text
SORACLOUD_LEASE_VOLUME_ROOT_DISK_DIR
SORACLOUD_LEASE_VOLUME_ROOT_DISK_MOUNT_PATH
SORACLOUD_LEASE_VOLUME_INDEX_STATE_DIR
SORACLOUD_LEASE_VOLUME_INDEX_STATE_MOUNT_PATH
```

## SoraNet {#soranet}

A SoraNet é uma rede de nós de retransmissão que ficam entre um cliente e um serviço. Ela tem dois usos: leituras privadas de conteúdo público do SoraFS e uma VPN paga. Ambos estão implementados, mas fechados. O cliente e o nó de retransmissão se recusam a abrir uma conexão até que o transporte QUIC seja qualificado para lançamento, e não há conexão direta como alternativa.

### Leituras privadas {#private-reads}

Uma leitura privada busca um objeto público fixado no SoraFS por meio de três nós de retransmissão: um de entrada, um intermediário e um de saída. O nó de entrada vê quem está lendo, e o nó de saída vê o que é lido. Nenhum nó de retransmissão vê as duas coisas sozinho. Os três nós juntos, ou um observador que compare tempo e volume nas duas pontas, ainda podem vincular o leitor ao conteúdo. A SoraNet não oferece nenhuma garantia contra análise de tráfego.

O livro-razão registra um compromisso com o diretório atual de nós de retransmissão no parâmetro personalizado `soranet_directory_v1`. O cliente verifica um diretório com base em uma prova desse parâmetro em um bloco finalizado e depois mantém por 30 dias um pequeno conjunto de nós de entrada, chamados de guardas. Ele usa dois guardas por padrão.

A CLI tem três etapas:

| Comando | O que faz |
| --- | --- |
| `iroha app sorafs private-read evidence` | Coleta o diretório e sua prova de finalidade |
| `iroha app sorafs private-read update` | Verifica essa evidência e atualiza o arquivo local de diretórios |
| `iroha app sorafs private-read fetch` | Lê um objeto por meio dos nós de retransmissão |

`fetch` recebe o digest confiável do manifesto e um plano de chunks. O comando usa um circuito novo para o manifesto e para cada grupo de chunks, executa um handshake híbrido autenticado com cada nó de retransmissão e verifica os bytes que recebe de volta. Um objeto pode ter até 64 MiB. As aplicações em Rust podem usar o crate `sorafs_orchestrator`.

As chamadas diretas ao gateway do SoraFS a partir de uma CLI ou de um SDK rejeitam as políticas `soranet-strict` e `upload-pq-only` antes de acessar a rede. Um `RoutePlan` apenas identifica nós de retransmissão candidatos.

### VPN paga {#paid-vpn}

A VPN paga transporta o tráfego IP de um cliente por um único nó de retransmissão até a Internet pública. Esse nó é a saída. Seu operador vê todos os destinos e pode vinculá-los ao endereço de rede do cliente e ao pagamento, portanto a VPN oculta o tráfego somente das redes anteriores à saída.

1. O cliente lê os termos públicos em `GET /v1/vpn/profile` e solicita um preço com `POST /v1/vpn/quotes`.
2. O pagador bloqueia o XOR do arrendamento com `OpenVpnLeaseEscrow`.
3. `POST /v1/vpn/sessions` retorna um tíquete para o nó de retransmissão.
4. O cliente assina vouchers pelo que usa.
5. O operador envia `SettleVpnLease` para receber o valor usado e devolver o restante. Se o operador não fizer a liquidação dentro do período de tolerância, de 15 minutos por padrão, qualquer pessoa poderá enviar `RefundExpiredVpnLease` para devolver toda a taxa ao pagador.

O livro-razão mostra quem pagou a qual operador, quando e quanto, além do total de bytes e do tempo de serviço. Para a VPN que protege a sua própria rede de validadores, consulte [Redes privadas virtuais](/pt/guide/security/vpn.md).

### Lista de verificadores de incentivos de retransmissão {#relay-incentive-verifier-roster}

A ingestão de incentivos dos nós de retransmissão recusa por segurança qualquer dado duvidoso. Quando `incentives.enable` é verdadeiro, `incentives.trusted_verifier_ids` deve conter pelo menos um ID de conta canônico. A lista nunca pode ultrapassar 64 entradas, mesmo quando os incentivos estão desabilitados. O ambiente de execução a armazena como um conjunto ordenado determinístico e rejeita uma estrutura inválida da lista durante a inicialização do nó de retransmissão.

Cada `RelayBandwidthProofV1` é decodificada com um limite fixo de frame/alocação e deve consumir o frame completo. A conta verificadora da prova deve estar presente na lista configurada, e `RelayBandwidthProofV1::verify_signature()` deve ser bem-sucedida antes que o nó de retransmissão bloqueie ou altere seu acumulador de desempenho. Portanto, um signatário não confiável ou uma prova adulterada ou com assinatura inválida não contribui com nenhuma medição e não pode produzir um snapshot de incentivos.

## Disponibilidade de dados (DA) {#data-availability-da}

A DA é a camada de evidência de disponibilidade para cargas úteis grandes demais, sensíveis demais quanto à privacidade ou específicas demais de um serviço para serem colocadas diretamente no estado mundial. Ela registra compromissos determinísticos e obrigações de recuperação para que validadores, gateways e clientes possam concordar sobre quais bytes foram prometidos e qual política se aplica.

A DA não substitui o Kura nem o SoraFS:

- O Kura armazena o fluxo de blocos finalizados e os dados de recuperação do consenso.
- O SoraFS armazena e serve bytes endereçados por conteúdo, cargas úteis CAR e manifestos.
- A DA registra compromissos, políticas de prova, aberturas de provas e intenções de pin que permitem agendar, auditar e vincular esses bytes ao estado do livro-razão.

Use a DA quando uma aplicação ou uma pista do Nexus precisar de uma garantia visível no livro-razão de que dados fora da cadeia continuarão recuperáveis. Exemplos comuns incluem compromissos com cargas úteis de pistas em fluxos de liquidação, intenções de pin do SoraFS para conteúdo publicado, pacotes de provas que devem ser retidos para verificação posterior e artefatos de aplicação cujo estado público deve ser um digest em vez da carga útil completa.

### Ciclo de vida {#lifecycle}

| Fase | O que acontece |
| --- | --- |
| Intenção | O produtor assina uma requisição de ingestão para uma pista, uma época e uma sequência. O nó retorna um recibo assinado com o escopo exato de pin que pede ao produtor para aprovar. |
| Compromisso | O produtor assina esse escopo. Um bloco inclui então um registro de compromisso e uma intenção de pin, e todos os validadores verificam ambos. |
| Armazenamento | Os provedores do SoraFS armazenam a carga útil e enviam seus próprios registros de conclusão. |
| Consulta | Os clientes procuram intenções de pin com `FindDaPinIntentByTicket`, `FindDaPinIntentByManifest`, `FindDaPinIntentByAlias` ou `FindDaPinIntentByLaneEpochSequence`. |

A ingestão da DA fica fechada até que a rede defina o parâmetro personalizado `iroha:da_ingest_admission_policy_v1`, que lista as contas que podem publicar em cada pista e as épocas em que podem fazê-lo. Uma conta com `CanSetParameters` o define. Nenhum modelo de rede distribuído faz isso. Um stream do [Taikai](#taikai) é a exceção: ele paga pela própria admissão.

Um fluxo típico de publicação apoiado na DA é:

1. Monte ou receba a carga útil fora da WSV, por exemplo um arquivo CAR do SoraFS ou uma carga útil de pista do Nexus.
2. Envie-a com `iroha app da submit` ou com `POST /v1/da/ingest`. A primeira requisição retorna um recibo com o status `pending_pin_authorization`.
3. Verifique o recibo, assine o escopo de pin retornado e envie a mesma requisição novamente com essa assinatura. `iroha app da submit` executa as duas requisições.
4. Aguarde um bloco que inclua o compromisso e a intenção de pin.
5. Consulte a intenção de pin ou o compromisso resultante antes de promover um alias, uma prova de liquidação ou uma rota de gateway que dependa da carga útil.

### Modelo algorítmico {#algorithmic-model}

A DA transforma uma carga útil em um compromisso assinado, protegido contra repetição e indexado por bloco. Os algoritmos importantes são determinísticos para que os validadores e os gateways possam recalcular os mesmos digests a partir dos mesmos bytes.

1. **Canonizar a carga útil enviada.** O Torii aceita uma requisição de ingestão com o ID da rede, `(lane_id, epoch, sequence)`, os bytes da carga útil, metadados de compressão, tamanho do chunk, perfil de apagamento, política de retenção, conta proprietária e assinatura de quem envia. O nó descomprime cargas úteis gzip, deflate ou Zstandard quando solicitado e depois verifica se o comprimento canônico em bytes é igual a `total_size`. Uma carga útil tem no máximo 64 MiB.
2. **Validar os parâmetros de pista e de chunk.** A pista deve existir no catálogo de pistas do Nexus. `chunk_size` deve ser uma potência de dois de 1 KiB a 2 MiB, e a carga útil pode ter no máximo 1.024 chunks de origem. O perfil de apagamento tem de 1 a 64 fragmentos de dados, de 2 a 64 fragmentos de paridade e no máximo 64 faixas de paridade de linha. Todas as pistas usam o esquema de prova `sorafs_por_blake3`, uma prova de recuperabilidade sobre a árvore de chunks BLAKE3.
3. **Aplicar a política da rede.** O nó aplica o nível básico de replicação e retenção configurado para a classe de blob. Os metadados públicos devem permanecer em texto simples; os metadados exclusivos da governança são criptografados com a chave de metadados de governança configurada no nó antes de serem gravados no manifesto.
4. **Dividir em chunks e criar compromissos.** A carga útil canônica é dividida em chunks com um perfil de tamanho fixo derivado de `chunk_size`. O Torii calcula o digest da carga útil, a raiz da árvore de provas de recuperabilidade e os compromissos por chunk. Os chunks de dados contêm compromissos BLAKE3 sobre seus bytes.
5. **Adicionar compromissos de apagamento.** Os chunks são agrupados em faixas de `data_shards`. As células ausentes da faixa final são preenchidas com zeros para o cálculo da paridade. A paridade RS(16) cria fragmentos de paridade de linha/global; `row_parity_stripes`, opcional, acrescenta paridade de faixa no estilo de colunas em toda a matriz. Os compromissos dos fragmentos de paridade são digests BLAKE3 de símbolos `u16` em little-endian.
6. **Montar o manifesto.** `DaManifestV1` registra a pista, a época, a classe de blob, o codec, o digest da carga útil, a raiz dos chunks, o tamanho do chunk, o perfil de apagamento, a política de retenção, a cotação do aluguel, os compromissos dos chunks, um compromisso IPA opcional, os metadados e o horário de emissão. O tíquete de armazenamento é determinístico: o nó primeiro calcula o hash de um modelo de manifesto com um tíquete vazio e depois grava essa impressão digital de volta como o `storage_ticket` final.
7. **Rejeitar conflitos de repetição.** A chave de repetição é `(lane_id, epoch, sequence, manifest_fingerprint)`. Uma duplicata com a mesma impressão digital é idempotente. Uma sequência obsoleta, ou a mesma sequência com uma impressão digital diferente, é rejeitada.
8. **Emitir artefatos assinados.** O Torii calcula um compromisso PDP e assina um `DaIngestReceipt`. Depois que o produtor assina o escopo de pin, o Torii monta um `DaCommitmentRecord` e uma intenção de pin e coloca ambos na fila para um bloco. O cursor de recibos avança de forma monotônica por `(lane_id, epoch)`.

Os registros de compromisso são o que os blocos contêm. Um registro vincula:

- pista, época e sequência
- ID do blob do chamador e hash do manifesto canônico
- esquema de prova da pista
- raiz dos chunks
- digest PDP/de prova, quando presente
- classe de retenção e tíquete de armazenamento
- assinatura do Torii que confirma o recebimento pela DA

Antes que um bloco incorpore registros da DA, o processo de montagem do bloco valida o pacote:

- `(lane_id, epoch, sequence)` deve ser único dentro do pacote.
- Os hashes de manifestos e os tíquetes de armazenamento devem ser diferentes de zero e únicos dentro do pacote.
- O esquema de prova do compromisso deve corresponder à política de pista configurada.
- Os registros devem estar em ordem canônica.
- As intenções de pin são canonizadas, ordenadas e filtradas por pista, hash do manifesto, tíquete de armazenamento, conta proprietária e regras de colisão de aliases.

O cabeçalho do bloco armazena hashes das políticas de prova, dos compromissos e das intenções de pin da DA. O hash de compromissos cobre uma versão, o número de registros e uma raiz de Merkle. As folhas são hashes de valores `DaCommitmentRecord` em codificação Norito canônica. Os nós internos calculam o hash dos filhos esquerdo e direito com uma etiqueta de domínio diferente, e uma folha ímpar é promovida sem alteração para a camada seguinte.

### Verificação da prova {#proof-verification}

`/v1/da/commitments/prove` pode produzir uma prova para um compromisso de um bloco. A prova contém o compromisso, a altura do bloco, o índice no pacote, o hash do pacote, o comprimento do pacote, a raiz de Merkle e o caminho de nós irmãos. A verificação confere se:

1. O hash do pacote da prova corresponde ao hash de compromissos da DA no cabeçalho do bloco.
2. A altura do bloco da prova corresponde ao cabeçalho do bloco referenciado.
3. O índice está dentro dos limites, e o caminho de nós irmãos tem o formato exigido por esse índice e pelo comprimento do pacote.
4. As políticas de prova correspondem ao hash no cabeçalho do bloco, e a política da pista aceita o compromisso.
5. A combinação sucessiva do caminho de nós irmãos a partir da folha do compromisso reconstrói a raiz fornecida.
6. A versão, o comprimento do pacote e a raiz, juntos, produzem o hash de compromissos da DA contido no cabeçalho do bloco.

Isso prova que um compromisso de disponibilidade específico foi incluído na carga útil de um bloco específico; não prova que todas as réplicas estejam online. A recuperabilidade atual é verificada separadamente por meio de buscas nos provedores do SoraFS e de verificações de provas de recuperabilidade.

### Interação com o consenso {#consensus-interaction}

O consenso tem sua própria regra de disponibilidade de dados para blocos, separada dos registros da DA desta página. Um validador só vota em um bloco depois de ter o corpo completo do bloco, e os nós que assinaram um certificado fornecem esse corpo a qualquer nó que não o tenha recebido. Nenhuma configuração desativa isso. Consulte [Disponibilidade de dados e recuperação da carga útil](/pt/blockchain/consensus.md#data-availability-and-payload-recovery).

### Notas para operadores {#operator-notes}

Para descobrir as rotas, comece pelo documento OpenAPI do nó:

```bash
curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(startswith("/v1/da/"))'
```

Use a [referência de consultas](/pt/reference/queries.md#nexus-data-availability-and-packages) para ver os nomes atuais das consultas da DA e o [modelo de configuração do nó](/pt/reference/peer-config/) para ver os limites de ingestão, amostragem, auditoria e recuperação de `[nexus.da]` no nível da aplicação, além dos limites locais de blocos e de fila do Sumeragi.

## SoraFS {#sorafs}

O SoraFS é a infraestrutura descentralizada de armazenamento endereçado por conteúdo. Ele empacota bytes em chunks determinísticos, arquivos CAR e manifestos Norito que vinculam raízes de conteúdo, perfis de divisão em chunks, políticas de pin e atestações de governança. Os provedores de armazenamento anunciam capacidade e disponibilidade de conteúdo, enquanto os gateways verificam os manifestos e os compromissos dos chunks antes de servir o conteúdo.

Os usos típicos do SoraFS incluem recursos estáticos de aplicações, builds de documentação, pacotes de zonas, referências de modelos ou de artefatos e pacotes de evidências de governança. O modelo de dados do Iroha expõe eventos do gateway do SoraFS e uma consulta [`FindSorafsProviderOwner`](/pt/reference/queries.md#nexus-data-availability-and-packages) para determinar o proprietário de um provedor.

### Perfil da rede de testes Taira {#taira-testnet-profile}

A Taira é a rede de testes pública canônica do SoraFS. Seu perfil de validador incluído no repositório usa a cadeia `fc56984b-2be7-431d-840e-21514d1883f0` e o discriminante de cadeia `369`. O `NetworkId` é derivado do gênesis assinado, portanto uma reinicialização completa da Taira pode alterá-lo enquanto o rótulo da cadeia permanece o mesmo. Nunca o derive do UUID da cadeia. Leia o valor que o endpoint fornece:

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/capabilities \
  | jq '{network_id, network_prefix}'
```

Compare-o com um valor de um perfil de implantação confiável antes de assinar qualquer coisa. As configurações efetivas do SoraFS na Taira são:

- URL base do gateway: `https://taira.sora.org`
- URLs de pin do Torii: de `https://taira-validator-1.sora.org` a `https://taira-validator-4.sora.org`
- capacidades de descoberta: `torii_gateway`, `chunk_range_fetch` e `potr_mldsa`
- origem de conteúdo isolada: `https://{cid}.sorafs.taira.sora.org/{path}`
- política pública de pin: sem permissão e sujeita a taxa, com `require_council_signatures = false`

```toml
[sorafs.storage]
enabled = false
max_capacity_bytes = 2684354560

[sorafs.discovery]
discovery_enabled = true
known_capabilities = ["torii_gateway", "chunk_range_fetch", "potr_mldsa"]

[sorafs.discovery.admission]
enabled = true

[sorafs.discovery.publish]
gateway_base_url = "https://taira.sora.org"
pin_torii_urls = [
  "https://taira-validator-1.sora.org",
  "https://taira-validator-2.sora.org",
  "https://taira-validator-3.sora.org",
  "https://taira-validator-4.sora.org",
]

[sorafs.gateway]
require_manifest_envelope = true
enforce_admission = true
enforce_capabilities = true

[sorafs.gateway.untrusted_hosting]
enabled = true
path_gateway_redirect = true
redirect_html_only = true

[sorafs.gateway.untrusted_hosting.cid_host_suffixes]
live = "sorafs.sora.org"
taira = "sorafs.taira.sora.org"

[sorafs.repair]
enabled = false
claim_ttl_secs = 900
heartbeat_interval_secs = 60
max_attempts = 3
worker_concurrency = 4

[sorafs.gc]
enabled = false
interval_secs = 900
max_deletions_per_run = 500
retention_grace_secs = 86400

[gov.sorafs_pin_policy]
require_council_signatures = false
```

Os três valores de gateway de nível superior e as tabelas `[sorafs.repair]` e `[sorafs.gc]` são padrões herdados; todos os outros valores do trecho são explícitos no perfil da Taira incluído no repositório. Cada requisição atendida deve conter um envelope de manifesto, passar pela admissão do provedor e usar uma capacidade anunciada.

Os validadores da Taira têm o armazenamento, o reparo e a coleta de lixo do SoraFS incorporado desabilitados. A capacidade configurada neles continua fazendo parte da verificação do limite de disco do validador; isso não significa que o validador seja um provedor de armazenamento. Use `GET /v1/sorafs/storage/peers?limit=4` para ler os destinos de gateway e de pin configurados no momento antes de um teste.

A configuração do esquema da Taira aceita as chaves de sufixo de host CID `live` e `taira`. Os manifestos, as verificações de origem e os testes de navegador da rede de testes pública devem usar `sorafs.taira.sora.org`, para que sua origem fique visivelmente vinculada à Taira; não trate a chave `live` aceita como uma recomendação para publicar conteúdo da rede de testes em uma origem com aparência de produção. As outras implantações devem usar sua própria identidade de rede, chaves de governança, endpoints de pin e política de capacidade/reparo.

### Gateways públicos locais de CID e de sites {#public-local-cid-and-site-gateways}

Todo nó do Torii com o SoraFS habilitado monta estas rotas públicas anônimas, mesmo quando a API de aplicações opcional não foi compilada:

| Método e endpoint | Finalidade |
| ---------------------------------- | -------------------------------------------------------------------- |
| `GET /.well-known/sorafs/manifest` | Retorna o manifesto selecionado pelo host canônico da requisição |
| `GET /v1/sorafs/cid/{cid}` | Retorna metadados limitados do manifesto local e entradas de arquivos de um CID |
| `GET /sorafs/cid/{cid}` | Serve o documento raiz de um site local endereçado por conteúdo |
| `GET /sorafs/cid/{cid}/{*path}` | Serve um caminho normalizado, ou um intervalo limitado de bytes, sob esse CID |

Essas rotas nunca aceitam `x-sorafs-stream-token` nem `x-sorafs-token-id`. A presença de qualquer um desses cabeçalhos torna a requisição inválida. Um manifesto canônico já presente no armazenamento local autoritativo do nó é a capacidade de leitura pública; uma ausência no cache não autoriza buscar o conteúdo em um provedor remoto. As rotas protegidas de CAR e de chunks dos provedores continuam sendo interfaces de protocolo separadas e autenticadas.

Antes de ler os bytes, o Torii valida a codificação canônica, as restrições semânticas, o digest e o CID raiz do manifesto local. Em seguida, ele exige a identidade autoritativa do provedor local, a admissão pela governança e as verificações governadas de conformidade e de remoção para o manifesto, o CID e o provedor. A política de limites de taxa de requisições e de bloqueio do gateway usa o endereço efetivo do cliente e só considera endereços encaminhados por proxies confiáveis configurados. A ausência de política ou de estado de conformidade, remoção, identidade ou admissão leva à recusa por segurança.

Uma requisição mantém uma permissão do gateway público do início ao fim; o limite de todo o processo é de 64 leituras simultâneas, e as requisições excedentes retornam `503 Service Unavailable` e `Retry-After: 1`. As respostas de manifesto são limitadas a 16 MiB, as listagens de arquivos têm 50 entradas por padrão e retornam no máximo 500, e um arquivo completo ou um único intervalo de bytes é limitado a 8 MiB. A análise dos parâmetros da consulta depende do build. O build distribuído com `app_api` aceita um `limit` decodificado de 32 bits sem sinal, ignora outras chaves da consulta, faz prevalecer o último `limit` repetido e ajusta o valor ao intervalo `1..=500`. Um build com recursos mínimos, sem `app_api`, aceita somente um par canônico `limit=1..500` e rejeita formas desconhecidas, repetidas, com codificação percentual ou não canônicas. Envie exatamente um par `limit=<1..500>` para obter um comportamento portável entre builds. Os CIDs, os hosts, os caminhos e os cabeçalhos de intervalo continuam canônicos e com um único valor nos dois builds. Conteúdo ativo em HTML, CSS, JavaScript, SVG, XML, PDF ou Wasm só é servido a partir de uma origem isolada configurada e derivada do CID (ou redirecionado para ela), o que impede que uma origem de gateway compartilhada baseada em caminhos execute conteúdo não confiável.

### Contestações de moderação {#moderation-challenges}

A economia das contestações de moderação do SoraFS é estado de consenso. A política ativa indica o ativo de votação da governança e as contas de governança usadas para escrow e slashing. Cada contestação exige exatamente 150 unidades desse ativo; apresentá-la move atomicamente a caução para o escrow. Um caso rejeita um identificador de contestação duplicado, uma segunda contestação da mesma conta ou um digest de evidência reutilizado sem alterar os saldos nem os contadores de contestações. Depois que um caso é aberto, seu snapshot completo da política é a referência para o depósito e a liquidação. Uma revisão posterior da configuração de governança ou da política ativa não pode alterar o ativo, as contas de custódia, a caução, o slashing nem o período de tolerância desse caso.

O prazo para apresentar contestações e o prazo para resolvê-las são distintos. A governança recebe exatamente 24 horas após o encerramento da apresentação para aceitar ou rejeitar uma contestação pendente. As contestações pendentes bloqueiam a revelação dos votos somente até esse prazo de resolução:

- uma contestação aceita interrompe o caso e devolve a caução completa;
- uma contestação rejeitada permite que o caso continue, envia 25% da caução ao destinatário do slashing (com arredondamento para baixo na precisão do ativo de votação) e devolve o restante; e
- uma contestação não resolvida expira após o período de tolerância, deixa o caso prosseguir e devolve a caução completa.

`ExpireSorafsModerationChallenge` não exige permissão e é idempotente para uma contestação que já expirou. A finalização do caso executa a mesma liquidação de expiração como salvaguarda, de modo que a ausência de um serviço de manutenção não pode deixar fundos bloqueados nem manter bloqueadas as revelações. Cada liquidação é atômica: se qualquer parte de reembolso ou de slashing falhar, a liquidação completa é revertida.

Cada contestação pendente contribui para o passivo agregado do seu saldo exato de ativo e conta de escrow. Transferências comuns, queimas, movimentações em lote e outras liberações de custódia do protocolo, inclusive uma rota SCCP sobreposta, devem deixar essa reserva combinada totalmente coberta. Somente a liquidação tipada de reembolso e de slashing da contestação pode consumir seu principal. As contas e as definições de ativos continuam retidas enquanto o estado atual ou histórico da moderação ainda precisar delas para validar ou liquidar a custódia, mesmo após a rotação da política ativa.

### Publicar e verificar a conclusão {#publish-and-verify-completion}

Use o exemplo de implantação com um gateway configurado explicitamente com `sorafs.gateway.require_manifest_envelope = false` para pins pagos e aprovados automaticamente. As verificações de pagamento, admissão, capacidade, conformidade e finalidade continuam valendo.

O padrão `require_manifest_envelope = true` exige um envelope cujo digest exato tenha sido registrado por uma `ApprovePinManifest` bem-sucedida. A aprovação nativa verifica a lista de membros e o quórum do conselho ativo configurado. A verificação local do conteúdo não substitui a aprovação do conselho.

`--manifest-signatures-out=PATH` em `sorafs_manifest_builder` exige um arquivo de semente de execução acessível apenas ao proprietário, passado com `--council-signing-key-file=PATH` (32 bytes Ed25519 brutos). Ele assina o digest final do manifesto canônico, separadamente das assinaturas incorporadas sobre o manifesto não assinado. Guarde os bytes JSON exatos aprovados para as requisições ao gateway. A custódia autenticada por software não exige um HSM; a assinatura gerada, por si só, não estabelece a aprovação.

Compile o publicador a partir do crate do orquestrador e use uma configuração de cliente para a rede pretendida:

```bash
cargo build -p sorafs_orchestrator --features cli-orchestrator --bin sorafs_cli

sorafs_cli deploy \
  --payload=./dist \
  --name=site \
  --client-config=./secrets/publisher.toml \
  --finality-checkpoint=./trust/checkpoint.to \
  --provider-url=https://provider-a.example.org/ \
  --provider-url=https://provider-b.example.org/ \
  --provider-url=https://provider-c.example.org/ \
  --gateway-base-url=https://gateway.example.org/ \
  --out-dir=artifacts/site \
  --summary-out=artifacts/site.deploy.receipt.json
```

O checkpoint é um `SumeragiFinalityCheckpoint` canônico obtido por um canal autenticado de forma independente. Seu `network_id`, derivado do gênesis, deve corresponder à configuração do cliente. Um checkpoint retornado por um endpoint de publicação não confiável não é uma âncora de confiança. O checkpoint deve indicar um bloco que tenha sido confirmado antes da asserção de publicação e não pode ter mais de 256 épocas de validadores. `/v1/sorafs/publish/proof` só retorna a prova à conta que assinou a asserção, portanto o publicador não precisa de permissão de leitura sobre todo o livro-razão. Ele precisa, no entanto, das permissões de pin e do saldo para taxas exigidos pela rede. O checkpoint compacto conserva o gênesis assinado, a lista inicial de membros selecionada, o topo certificado e no máximo duas decisões predecessoras; a verificação confere os certificados Commit incorporados e a `chain` configurada.

`deploy` verifica asserções nativas com desafio para a atribuição e a conclusão, prepara chunks de origem limitados, aguarda todas as conclusões nativas atribuídas e verifica o digest e o comprimento de cada recurso empacotado do gateway. O comando conserva no diretório de saída a prova de atribuição, a prova de conclusão e o checkpoint sucessor verificado. Uma transação enviada, um sucesso HTTP ou uma consulta de manifesto, por si só, não comprovam uma publicação concluída. A publicação tem um prazo de dez minutos por padrão; `--client-deadline-secs` aceita de 60 a 86.400 segundos. O manifesto gerado expira 48 horas depois de criado, a menos que você escolha outra expiração. Um armazenamento offline posterior não renova essa expiração. Os comandos de nível inferior `car pack`, `manifest build` e `manifest submit` produzem artefatos ou enviam o registro, mas não executam essa verificação completa.

Com `--name=site`, o diretório de saída contém `site.car`, `site.plan.json` e `site.manifest.to`. Os arquivos de prova são `publication.assigned.proof.to` e `publication.completed.proof.to`, cada um ao lado do arquivo `.assertion.to` correspondente. Não altere o diretório de origem até o comando terminar, porque `deploy` o lê novamente enquanto prepara os chunks.

O comando offline `sorafs_cli manifest build` exige `--pin-retention-epoch=UNIX_SECS`; `iroha app sorafs toolkit pack` exige `--retention-epoch=UNIX_SECS`. Forneça uma expiração Unix absoluta e positiva, posterior ao registro finalizado planejado mais o SLA completo de ingestão. Esses comandos não leem o relógio, o que preserva a saída determinística.

### Inicialização e recuperação do provedor {#provider-bootstrap-and-recovery}

A admissão inicial é autenticada pelo gênesis assinado por meio de `InitializeSorafsProviderAdmissionV1`, que vincula à rede real o material do provedor independente da rede. As admissões, renovações e revogações posteriores usam a governança nativa do Parlamento. Um anúncio local ou uma configuração do operador não concede admissão. Os provedores também precisam de capacidade governada, reservas com fundos, da política atual de proprietário e de conclusão e de permissão para concluir atribuições.

O daemon padrão aceita custódia autenticada por software. Selecione-a com `sorafs.storage.provider_ingest_runtime.native_completion_credential`, um arquivo de chave privada com caminho absoluto, acessível apenas ao proprietário, que corresponda ao vínculo público configurado e ao proprietário nativo do provedor. Use credenciais separadas para o consenso do validador e para os papéis de transação `proof_outcome`, `repair`, `reserve` e `orderbook`; os vínculos deles aceitam `software_credential`. Os checkpoints no sistema de arquivos oferecem durabilidade em caso de falha do processo e exclusão de gravadores simultâneos. A recuperação continua autenticando a reexecução do livro-razão finalizado; os arquivos de software não oferecem um selo de hardware contra reversão.

Os envios do publicador usam `/v1/sorafs/publish/source` e permanecem preparados fora do índice de serviço até que a ingestão comum verifique o CAR completo e os compromissos. O parâmetro opcional `native_source_origins` permite que os nós atribuídos busquem um chunk verificado por vez por meio de `/v1/sorafs/provider/source`. O reparo usa a configuração separada `sorafs.repair.source` e `/v1/sorafs/repair/source`, que exige um arrendamento de reparo atual e autorizado. Os dois caminhos de origem exigem a admissão atual, a permissão, a atribuição ou o arrendamento nativo exato e a ancestralidade finalizada antes e depois das leituras da carga útil. As origens de produção usam HTTPS; HTTP em texto simples é limitado a endereços numéricos explícitos de loopback para redes locais.

A configuração opcional `[sorafs.repair.recovery]` permite que `iroha3d` solicite substitutas para réplicas originais listadas depois que o livro-razão certifica uma falha ou um escalonamento de reparo. Use uma conta separada com `CanIssueSorafsReplicationOrder`. Com seu diário privado intacto, esse emissor faz no máximo uma tentativa de envio por réplica. Analise manualmente os resultados incertos. Emitir uma ordem não confirma uma ingestão bem-sucedida.

Para a substituição automática, tanto o relatório de reparo quanto seu envio ao livro-razão devem ocorrer em um segundo posterior ao da conclusão da réplica original. Analise manualmente os relatórios anteriores ou do mesmo segundo. O emissor verifica a admissão certificada atual do provedor reserva e de pelo menos um provedor que ainda tenha uma cópia concluída. Durante a recuperação, o receptor verifica novamente a autorização de cada nó que forneceu metadados ou chunks verificados, inclusive os nós alternativos.

Na reinicialização, as cargas úteis ausentes ou corrompidas conservam os metadados autenticados do manifesto e permanecem indisponíveis para recuperação e provas. O reparo nativo só encerra a quarentena depois de reconstruir a carga útil e verificar os compromissos dela. A coleta de lixo segue a autoridade de retenção finalizada; o acesso recente registrado de forma volátil não concede retenção. Um gateway que aceita tokens de stream deve registrar todas as requisições que admite. Para isso, ele também exige os provedores configurados de cota atômica, sequenciador e reputação do ambiente de execução. Os signatários nativos de software, por si sós, não atendem a esses requisitos.

### Empacotar, compilar e enviar {#pack-build-and-submit}

O exemplo a seguir, que altera o estado, usa um endpoint de pin, um mínimo de replicação e uma política de governança da Taira. Defina `TAIRA_NETWORK_ID` com a identidade que você verificou em [Perfil da rede de testes Taira](#taira-testnet-profile). Use uma conta da rede de testes com fundos e um arquivo de chave descartável acessível apenas ao proprietário. A Taira admite pins sem permissão e sem assinaturas do conselho, mas ainda cobra a taxa governada.

```bash
sorafs_cli car pack \
  --input=./dist \
  --car-out=artifacts/site.car \
  --plan-out=artifacts/site.chunk-plan.json \
  --summary-out=artifacts/site.car-summary.json

: "${TAIRA_AUTHORITY:?set a funded Taira I105 account}"
: "${TAIRA_NETWORK_ID:?set the verified Taira network ID}"
export TAIRA_PIN_TORII_URL=https://taira-validator-1.sora.org
export TAIRA_PRIVATE_KEY_FILE="${TAIRA_PRIVATE_KEY_FILE:-./secrets/taira-authority.ed25519}"
export TAIRA_RETENTION_EPOCH=$(( $(date -u +%s) + 172800 ))

sorafs_cli manifest build \
  --summary=artifacts/site.car-summary.json \
  --manifest-out=artifacts/site.manifest.to \
  --manifest-json-out=artifacts/site.manifest.json \
  --pin-min-replicas=1 \
  --pin-storage-class=warm \
  --pin-retention-epoch="$TAIRA_RETENTION_EPOCH"

sorafs_cli manifest submit \
  --manifest=artifacts/site.manifest.to \
  --chunk-plan=artifacts/site.chunk-plan.json \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --network-id="$TAIRA_NETWORK_ID" \
  --authority="$TAIRA_AUTHORITY" \
  --private-key-file="$TAIRA_PRIVATE_KEY_FILE" \
  --summary-out=artifacts/site.manifest.submit.json \
  --response-out=artifacts/site.manifest.submit.body
```

A época de retenção deve ficar além da janela de ingestão de 24 horas; caso contrário, o livro-razão recusa o pin. O exemplo mantém o conteúdo por dois dias.

`manifest submit` exige `/v1/sorafs/pin/register`. Se o nó de destino não oferecer essa rota, o comando falhará.

### Verificar e buscar {#verify-and-fetch}

O Torii resolve `/routing/v1/providers/{cid}` e `/routing/v1/peers/{peer_id}` online usando o estado certificado do livro-razão e os anúncios atuais dos provedores. As respostas contêm `Cache-Control: no-store`. Solicite uma rota nova a cada vez.

A tupla protegida de busca é específica de cada provedor. Obtenha o ID do provedor e a URL base anunciada no catálogo de provedores da Taira e obtenha a chave do gateway e o token de stream pelo fluxo de admissão desse provedor. Esses valores não são configurações de armazenamento do validador. Os validadores da Taira incluídos no repositório têm o armazenamento incorporado desabilitado, portanto não use uma URL de pin de um validador no lugar da URL de um provedor.

```bash
sorafs_cli proof verify \
  --manifest=artifacts/site/site.manifest.to \
  --car=artifacts/site/site.car \
  --payload=./dist \
  --chunk-plan=artifacts/site/site.plan.json \
  --summary-out=artifacts/site.verify.json

sorafs_cli fetch \
  --plan=artifacts/site/site.plan.json \
  --manifest-id=<manifest-digest-hex> \
  --provider name=primary,provider-id=<provider-id-hex>,gateway-key=<gateway-public-key-hex>,base-url=https://gateway.example.org/,stream-token="$(cat provider.token)" \
  --output=artifacts/site.fetch.tar \
  --json-out=artifacts/site.fetch.json
```

`proof verify` precisa de `--payload` com o diretório de origem original quando o arquivo empacotado contém mais de um arquivo.

### Verificações de prova de recuperabilidade {#proof-of-retrievability-checks}

Os operadores podem inspecionar, exportar e relatar os resultados das provas de recuperabilidade. Os desafios são agendados pelo pipeline de provas da rede; a CLI apresenta os resultados deles.

```bash
sorafs_cli por status \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --manifest=<manifest-digest-hex> \
  --status=failed \
  --limit=20

sorafs_cli por report \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --week=<YYYY-Www> \
  --format=json
```

## SoraDNS {#soradns}

O SoraDNS é a camada determinística de nomenclatura para serviços e conteúdo da SORA. Ele normaliza nomes, ancora no Iroha as atualizações do diretório de resolvedores e distribui pacotes assinados de zonas ou de resolvedores pelo SoraFS. Os resolvedores e os gateways verificam os documentos de atestação de resolvedor antes de confiar nos metadados de descoberta.

Para o acesso por navegador, o SoraDNS deriva os hosts do gateway de um FQDN registrado. O host personalizado registrado continua sendo a origem canônica da aplicação, enquanto os perfis de gateway implantados expõem para essa origem rotas de navegador e rotas alternativas do Torii.

### Formas de host {#host-forms}

| Forma | Exemplo | Finalidade |
| ---------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| Origem personalizada | `https://<fqdn>/<path>` | URL canônica da aplicação, registrada em manifestos e notas de versão |
| Gateway de navegador da Taira | `https://<fqdn>.mon.taira.sora.net/<path>` | Gateway público de navegador para um alias ativo |
| Caminho alternativo do Torii | `https://taira.sora.org/soradns/<fqdn>/<path>` | Rota de depuração e rota alternativa do Torii para um alias ativo |
| Gateway de hash canônico | `<base32(blake3(name))>.gw.sora.id` | Identidade determinística do gateway e verificação do GAR |

A alternativa `/soradns/<alias>/...` não é a URL pública preferencial. As ferramentas, os manifestos de aplicações e a configuração do frontend devem preferir o próprio host personalizado. Se um alias não estiver ativo na Taira, o gateway de navegador ou o caminho alternativo poderá retornar `404` ou falhar no TLS antes que o roteamento da aplicação comece.

### Derivar hosts de gateway {#derive-gateway-hosts}

```ts
import {
  deriveSoradnsGatewayHosts,
  hostPatternsCoverDerivedHosts,
} from '@iroha/iroha-js'

const derived = deriveSoradnsGatewayHosts('docs.sora')
console.log(derived.canonicalHost)
console.log(derived.prettyHost)

const taira = deriveSoradnsGatewayHosts('solswap-indexer.sora', {
  prettySuffix: 'mon.taira.sora.net',
})
console.log(taira.prettyHost)

const patterns = [
  derived.canonicalHost,
  derived.canonicalWildcard,
  derived.prettyHost,
]
console.log(hostPatternsCoverDerivedHosts(patterns, derived))
```

As cargas úteis do GAR devem abranger o host de hash canônico, o curinga canônico e o host amigável selecionado.

### Buscar um snapshot do diretório de resolvedores {#fetch-a-resolver-directory-snapshot}

```bash
curl -i "$TORII_URL/v1/soradns/directory/latest"

soradns-resolver directory fetch \
  --record-url "$TORII_URL/v1/soradns/directory/latest" \
  --directory-url https://gateway.example.org/soradns/directory.json \
  --builder-public-key <directory-builder-public-key> \
  --expected-root <directory-merkle-root> \
  --output ./state/soradns-directory

soradns-resolver rad verify \
  ./state/soradns-directory/rad/<resolver-id>.norito
```

A chave do construtor e a raiz esperada são as suas âncoras de confiança. Obtenha-as de uma decisão de governança publicada, não do nó que você está verificando.

Os gateways devem rejeitar resolvedores cujo documento de atestação esteja ausente, expirado, sem assinatura ou não ancorado na raiz de Merkle mais recente do diretório. Em uma rede em que ainda não foi publicado nenhum diretório de resolvedores, `/v1/soradns/directory/latest` pode retornar `404` mesmo que a rota esteja habilitada.

Com o executor incorporado, as instruções que publicam um diretório, gerenciam signatários de versões e revogam resolvedores são executadas somente no gênesis. Uma rede que precise alterar seu diretório depois deve instalar um executor que as admita.

### Delegação de DNS público {#public-dns-delegation}

A derivação de hosts do SoraDNS não substitui a delegação normal do DNS da Internet. Se um nome DNS público precisar apontar para um gateway do SoraDNS:

- para subdomínios, publique um CNAME para o host amigável selecionado
- para nomes no ápice da zona, use registros ALIAS/ANAME ou A/AAAA para os IPs anycast do gateway
- mantenha o host de hash canônico sob o domínio do gateway do SoraDNS para as verificações do GAR

## Hospedagem de conteúdo {#content-hosting}

A hospedagem de conteúdo armazena um pequeno pacote estático no livro-razão, e o Torii serve seus arquivos. Use-a para uma página pequena ou um conjunto pequeno de documentos que todos os nós devam manter. Use o [SoraFS](#sorafs) para qualquer coisa maior. Um pacote é um arquivo tar de no máximo 1 MiB e 128 arquivos por padrão, e seu ID é o hash BLAKE2b desse arquivo tar.

```bash
iroha app content pack --root ./dist --bundle-out site.tar --manifest-out site.json
iroha app content publish --root ./dist
curl -fsS "$TORII_URL/v1/content/<bundle-id>/index.html"
```

As respostas trazem um `ETag` e aceitam intervalos de bytes. O manifesto define as regras de cache e quem pode ler: todos, os titulares de um papel ou a conta associada a um único UAID.

Com o executor incorporado, `PublishContentBundle` só é executada no gênesis até que a governança ative a adição `iroha.permission.content_publish.v1`. Depois disso, uma conta também precisa de uma concessão direta de `CanPublishContentBundle`. Consulte [Governança e atualizações do ambiente de execução](/pt/blockchain/governance.md).

## Kaigi {#kaigi}

O Kaigi mantém o lado da chamada que fica no livro-razão: quem a organiza, quem pode entrar, quem é membro e quanto serviço foi usado. O livro-razão, os validadores e o Torii não transportam áudio nem vídeo, portanto a aplicação traz seu próprio transporte de mídia. A rota de mídia criptografada por um nó de retransmissão da SoraNet está fechada pelo mesmo motivo que a [SoraNet](#soranet).

```bash
iroha app kaigi create --domain <domain-id> --call-name daily-sync \
  --host <host-account>
iroha app kaigi invite --help
iroha app kaigi join --help
iroha app kaigi end --help
```

Uma chamada usa uma de duas políticas de sala. Uma sala autenticada, o padrão, exige um convite do organizador para cada membro. Em uma sala pública, um participante entra com sua própria assinatura. Uma chamada tem no máximo 4.096 membros ao mesmo tempo e dura no máximo 24 horas.

Uma chamada também tem um modo de privacidade. `Transparent` não precisa de prova. `ZkRosterV1` exige uma prova de conhecimento zero para cada ação. Nenhum dos modos oculta quem assinou uma transação nem quando.

Os membros podem pagar por uma chamada depois que a governança ativa a adição `iroha.kaigi.sessions.v1`:

1. O organizador define um preço por minuto e uma janela de resgate com `SetKaigiTariffV1`. O preço não pode mudar durante a chamada.
2. Um membro deposita fundos com `FundKaigiUsageV1`. O depósito é o máximo que o membro pode perder.
3. Durante a chamada, o membro assina vouchers pelo serviço que recebeu.
4. O organizador envia o voucher mais recente com `ClaimKaigiUsageV1`.
5. O restante volta para o membro com `RefundKaigiUsageV1`.

Sem essa adição, um organizador pode registrar o uso com `RecordKaigiUsage`, mas nenhum fundo é movimentado. Para criar um cliente, consulte [Integrar a autorização do Kaigi em uma aplicação JavaScript](/pt/guide/tutorials/kaigi.md).

## Taikai {#taikai}

O Taikai publica uma transmissão ao vivo como segmentos de mídia assinados que os espectadores podem verificar. Qualquer pessoa pode abrir um stream. O publicador paga por ele com uma transação comum que paga taxa, e o hash dessa transação identifica o stream.

1. `iroha app taikai open-stream` envia a transação de abertura.
2. Um codificador grava em um diretório fragmentos CMAF, que são trechos curtos de vídeo ou áudio.
3. `iroha app taikai ingest watch` empacota cada fragmento em um arquivo CAR e em um envelope assinado e depois o envia por `/v1/da/ingest`.
4. Um espectador verifica a assinatura do publicador, o manifesto e o arquivo empacotado antes de reproduzir um segmento.

```bash
iroha app taikai open-stream --event-id global-keynote --stream-id stage-a

iroha app taikai ingest watch \
  --source-dir ./fragments \
  --event-id global-keynote \
  --stream-id stage-a \
  --rendition-id 1080p \
  --track-kind video \
  --codec av1-main \
  --bitrate-kbps 8000 \
  --resolution 1920x1080 \
  --stream-transaction-hash <opening-transaction-hash> \
  --publish-da \
  --operator-public-key <node-receipt-public-key>
```

`iroha app taikai bundle` empacota um único segmento. Um recibo `published` confirma que o nó receptor armazenou o segmento. Ele não prova que outros provedores tenham uma cópia. A [especificação do envelope de segmento](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/taikai_segment_envelope.md) define os formatos.

## FHE e UAID {#fhe-and-uaid}

Um ID de conta universal (UAID) vincula uma conta às suas declarações de identificador e aos seus direitos em cada espaço de dados. A criptografia totalmente homomórfica (FHE) permite que um serviço faça cálculos sobre valores criptografados. Esta versão implementa UAIDs. Ela não oferece FHE: o perfil de criptografia BFV disponível é inseguro, portanto todas as redes, exceto a rede de testes Taira, recusam estados, políticas e trabalhos de FHE. A Taira só os aceita com uma chave de teste que é pública. Use FHE na Taira somente com dados sintéticos, porque qualquer pessoa pode descriptografá-los.

### IDs de conta universais {#universal-account-ids}

Uma conta pode declarar um número de telefone ou endereço de e-mail sem gravar o valor no livro-razão. O proprietário da política envia o valor normalizado a um nó, o nó deriva um `OpaqueAccountId` e assina um recibo, e `ClaimIdentifier` vincula esse recibo ao UAID da conta-alvo. O proprietário e o nó veem o valor. Consulte [RAM-LFE](/pt/blockchain/ram-lfe.md) para ver as etapas e o modelo de confiança.

O UAID é a âncora de identidade e capacidades desse fluxo. No modelo de dados, `UniversalAccountId` é baseado em hash e exibido como `uaid:<hash>`, com 64 dígitos hexadecimais minúsculos. Os analisadores aceitam somente essa forma. `Account` e `NewAccount` incluem os campos opcionais `uaid` e `opaque_ids`. O registro no ambiente de execução impõe um índice um para um entre UAID e conta, rejeita identificadores opacos duplicados ou em colisão e rejeita identificadores opacos sem um UAID. Sempre que o vínculo de uma conta com um UAID muda, o ambiente de execução recria no Diretório de Espaços os vínculos de espaços de dados desse UAID.

Os manifestos do Diretório de Espaços associam capacidades a um UAID. Um `AssetPermissionManifest` indica o UAID, o espaço de dados, a época de ativação e a época de expiração opcional, além de entradas ordenadas de permissão/negação com escopo por espaço de dados, programa, método, ativo e papel na AMX. Na avaliação, a negação prevalece: a primeira negação correspondente rejeita a requisição; caso contrário, a permissão correspondente mais recente é verificada em relação ao limite de valor, se houver. Publique, expire e revogue esses manifestos com `iroha app space-directory manifest`. O signatário precisa de uma destas permissões:

| Permissão | Escopo |
| --- | --- |
| `CanPublishSpaceDirectoryManifest` | Todos os manifestos de um espaço de dados |
| `CanPublishSpaceDirectoryManifestForUaid` | Um UAID em um espaço de dados |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | Contas vinculadas a um domínio de alias em um espaço de dados |

### Estado criptografado de serviços {#encrypted-service-state}

O estado de serviço do Soracloud aceita valores em texto simples e valores que o cliente criptografou antes do envio. Os esquemas abaixo descrevem cargas de trabalho de FHE. Você pode montá-los e validá-los localmente e usá-los na Taira dentro dos limites acima:

| Esquema | O que controla |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `SoraStateBindingV1` com `FheCiphertext` | Declara que os valores sob um prefixo de chave de estado são textos cifrados FHE. |
| `FheParamSetV1` | Indica o esquema, o backend, a cadeia de módulos, o grau do polinômio, o número de slots, a meta de segurança, o ciclo de vida e o digest dos parâmetros. |
| `FheExecutionPolicyV1` | Limita o tamanho do texto cifrado, o tamanho do texto simples, o número de entradas/saídas, a profundidade de multiplicação, as rotações, os bootstraps e o modo de arredondamento. |
| `FheGovernanceBundleV1` | Associa um conjunto de parâmetros a uma política de execução para a validação na admissão. |
| `FheJobSpecV1` | Descreve trabalho determinístico `Add`, `Multiply`, `RotateLeft` ou `Bootstrap` sobre chaves de estado e compromissos de textos cifrados. |
| `CiphertextQuerySpecV1` | Consulta estado que só contém textos cifrados por serviço, vínculo, prefixo de chave, limite de resultados, nível de metadados e prova de inclusão opcional. |
| `DecryptionRequestV1` | Solicita a divulgação de um compromisso de texto cifrado sob uma política de autoridade de descriptografia. |

`FheJobSpecV1::validate_for_execution` verifica se o trabalho, a política de execução e o conjunto de parâmetros são compatíveis antes da admissão. Ela também impõe regras específicas de cada operação: a adição e a multiplicação precisam de pelo menos duas entradas, a rotação e o bootstrap precisam de exatamente uma entrada, e a profundidade solicitada, o número de rotações, o número de bootstraps, o número de entradas, os bytes da carga útil e o tamanho determinístico da saída devem ficar dentro dos limites da política. Os resultados de consultas a textos cifrados não devem retornar linhas em texto simples.

O UAID não é o texto cifrado nem a própria política de FHE. Ele é a âncora estável de capacidades da conta usada para encontrar a conta, as declarações de identificadores opacos e os vínculos do Diretório de Espaços que autorizam um fluxo de serviço ou de espaço de dados. Os esquemas de FHE governam separadamente a admissão e a execução de cargas úteis criptografadas por meio de conjuntos de parâmetros, políticas de execução, compromissos de textos cifrados e políticas de autoridade de descriptografia.

As interfaces relevantes do Torii incluem:

- `/v1/identifier-policies`
- `/v1/identifiers/resolve`
- `/v1/accounts/{account_id}/identifiers/claim-receipt`
- `/v1/identifiers/receipts/{receipt_hash}`
- `/v1/accounts/{uaid}/portfolio`
- `/v1/space-directory/uaids/{uaid}`
- `/v1/space-directory/uaids/{uaid}/manifests`
- `/v1/soracloud/fhe/job/run`
- `/v1/soracloud/ciphertext/query`
- `/v1/soracloud/decrypt/request`

O limite dos metadados públicos é explícito nos esquemas: podem estar visíveis os vínculos de UAID, os registros de identificadores opacos, o ciclo de vida dos manifestos, os digests das chaves de estado, os tamanhos e os compromissos dos textos cifrados, os nomes das políticas, as versões dos conjuntos de parâmetros, as operações dos trabalhos, as chaves de estado de saída e os metadados das solicitações de divulgação. Os identificadores em texto simples, o estado descriptografado, as entradas e saídas dos modelos e as chaves secretas de FHE ficam fora desses registros públicos de consulta.

## Lista de verificação operacional {#operational-checklist}

- Confirme as famílias de serviços geradas com `/openapi.json` no nó de destino do Torii e teste diretamente as rotas públicas locais de CID e well-known do SoraFS.
- Trate os manifestos de implantação do Soracloud, os manifestos do SoraFS, os registros do diretório de resolvedores do SoraDNS, os registros do diretório de nós de retransmissão da SoraNet e as intenções de pin ou os compromissos de disponibilidade da DA como artefatos sensíveis à governança.
- Use o mesmo perfil da SORA Nexus de forma consistente em todos os validadores de uma rede.
- Mantenha os volumes raiz e de dados do Inrou nos manifestos em vez de depender de caminhos improvisados locais do nó.
- Use a verificação de provas do SoraFS antes de promover aliases de conteúdo.
- Monitore o estado dos corpos e a recuperação de cargas úteis ausentes no Sumeragi, as recusas do gateway do SoraFS, a atualidade dos RAD do SoraDNS e a integridade da distribuição gradual no Soracloud.
- Para usar a rede de testes pública, use o perfil da Taira e comece por [Conectar-se aos espaços de dados da SORA Nexus](/pt/get-started/sora-nexus-dataspaces.md).

Consulte também:

- [Endpoints do Torii](/pt/reference/torii-endpoints.md)
- [Filtros de eventos de dados](/pt/blockchain/filters.md#data-event-filters)
- [Referência de consultas](/pt/reference/queries.md#nexus-data-availability-and-packages)
- [Configuração canônica do validador da Taira no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/configs/soranexus/taira/config.toml)
