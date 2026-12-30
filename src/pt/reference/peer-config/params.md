---
translation_locale: pt
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Parâmetros de configuração {#configuration-parameters}

Esta página lista as configurações de um nó `iroha3d`. A maioria dos nós define apenas seus endereços e chaves, porque todas as outras configurações têm um valor padrão. Para aprender a escrever e combinar os arquivos, leia antes [Configurar o Iroha](./index.md).

- Um nome como `torii.address` significa a chave `address` na tabela `[torii]`.
- **Env** indica uma variável de ambiente. Um nó que você inicia com `--config` a ignora.
- O nó rejeita um arquivo que contenha uma chave desconhecida.
- Estas configurações são locais de um nó. As regras que todos os validadores devem compartilhar, como a cadência dos blocos, vêm do [bloco gênesis](/pt/reference/genesis.md).

Algumas seções de serviços têm muito mais chaves do que esta página mostra. O [código-fonte da configuração](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) define todas elas.

[[toc]]

## Nível raiz {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Nome da cadeia. Todos os nós de uma rede usam o mesmo valor, que deve corresponder ao do bloco gênesis assinado.

Defina `chain` com o `ChainId` escolhido pelo operador. Use de 1 a 128 caracteres ASCII, diferenciando maiúsculas e minúsculas. Comece e termine com uma letra ou um dígito. Entre eles, também é possível usar `.`, `_`, `:`, `-`.

As transações não contêm esse valor. Elas contêm o [ID da rede](#param-genesis-expected-hash), que é o hash do bloco gênesis; por isso, uma transação assinada para uma rede não é válida em outra.

<param-table type=string env=CHAIN />

::: code-group

```toml [Config File]
chain = "00000000-0000-0000-0000-000000000000"
```

```shell [Environment]
CHAIN="00000000-0000-0000-0000-000000000000"
```

:::

### `public_key` <Badge text="required" /> {#param-public-key}

Chave pública do nó. Deve ser uma chave ML-DSA-65 ou BLS-normal, e todos os validadores de uma rede usam o mesmo algoritmo.

<param-table type="public-key" env="PUBLIC_KEY" />

::: code-group

```toml [Config File]
public_key = "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2"
```

```shell [Environment]
PUBLIC_KEY="ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2"
```

:::

### `private_key` {#param-private-key}

Chave privada do nó. Deve corresponder a `public_key`.

Defina exatamente uma das opções: `private_key` ou [`private_key_file`](#param-private-key-file). Um arquivo de chave mantém o segredo fora da configuração.

<param-table env="PRIVATE_KEY">
<template #type>

String, multihash de chave privada

</template>
</param-table>

::: code-group

```toml [Config File]
private_key = "8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

```shell [Environment]
PRIVATE_KEY="8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

:::

### `private_key_file` {#param-private-key-file}

Arquivo que contém a chave privada do nó e nada mais. Convém que somente o proprietário do processo do nó possa lê-lo.

Quando [`data_dir`](#param-data-dir) está definido e nenhuma chave está configurada, o nó usa `<data_dir>/secrets/validator.key`.

<param-table type="file-path" env="PRIVATE_KEY_FILE" />

::: code-group

```toml [Config File]
private_key_file = "./secrets/validator.key"
```

```shell [Environment]
PRIVATE_KEY_FILE="./secrets/validator.key"
```

:::

### `data_dir` {#param-data-dir}

Diretório do nó. Os caminhos de estado que o arquivo não define ficam em `<data_dir>/state/`, e os arquivos de chave, em `<data_dir>/secrets/`. Um caminho relativo parte do diretório do arquivo que o define.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

Número que seleciona o prefixo dos [endereços de conta](/pt/reference/i105.md). Use `753` para a Minamoto, `369` para a Taira ou outro valor para sua própria rede. Todos os nós e clientes de uma rede devem usar o mesmo valor.

<param-table type="number" default-value="753" env="CHAIN_DISCRIMINANT" />

::: code-group

```toml [Config File]
chain_discriminant = 369
```

```shell [Environment]
CHAIN_DISCRIMINANT=369
```

:::

### `trusted_peers` {#param-trusted-peers}

Lista de nós confiáveis predefinidos.

Todos eles devem usar o mesmo algoritmo de consenso que este nó: ML-DSA-65 ou BLS-normal. Para cada validador, forneça também uma entrada [`trusted_peers_pop`](#param-trusted-peers-pop) correspondente.

<param-table env="TRUSTED_PEERS">
<template #type>

Array de strings de nós. Use `PUBLIC_KEY@ADDRESS` quando o endereço P2P for conhecido; `PUBLIC_KEY` sozinho também é aceito e permite que o endereço do nó seja descoberto por gossip.

</template>
</param-table>

::: code-group

```toml [Config File]
trusted_peers = [
    "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2@127.0.0.1:1337",
    "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77@127.0.0.1:1338",
]
```

```shell [Environment]
# as JSON
TRUSTED_PEERS='[
  "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2@127.0.0.1:1337",
  "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77@127.0.0.1:1338"
]'
```

:::

### `trusted_peers_pop` {#param-trusted-peers-pop}

Entradas de prova de posse dos nós confiáveis que são validadores. A prova mostra que um validador detém a chave privada de sua chave pública. Um nó confiável sem uma entrada é um observador: ele acompanha a cadeia, mas não vota.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

Array de objetos com os campos `public_key` e `pop_hex`

</template>
</param-table>

::: code-group

```toml [Config File]
trusted_peers_pop = [
  { public_key = "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2", pop_hex = "8515da750f81182aaba5c22fc9f03a01e81ed85e4495a2ca6b29a71c0c8549537e31e79cddf6ff285b9e22d0d9dc17ce0f46e7d0cf78b2ef9feab50c849a1ea8e1e4f07e966f6113faa8a999317545d9f111b8e08a7273913710b43a20b19c08" },
  { public_key = "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77", pop_hex = "a14eb180f0d78c55d2c034e91ccf691378e9c3ceed8e0b81d3e4b7c215c0dbb633bb9f1c5063911c31af4610016c164015f0f93db3c7df6a2ad0c39338fe7695b976a59fd13797615f229fbd77276a8bb2842e4e44fadcafdb7b37f4a143b913" },
]
```

```shell [Environment]
# as JSON
TRUSTED_PEERS_POP='[
  {"public_key":"ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2","pop_hex":"0x8515da750f81182aaba5c22fc9f03a01e81ed85e4495a2ca6b29a71c0c8549537e31e79cddf6ff285b9e22d0d9dc17ce0f46e7d0cf78b2ef9feab50c849a1ea8e1e4f07e966f6113faa8a999317545d9f111b8e08a7273913710b43a20b19c08"},
  {"public_key":"ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77","pop_hex":"0xa14eb180f0d78c55d2c034e91ccf691378e9c3ceed8e0b81d3e4b7c215c0dbb633bb9f1c5063911c31af4610016c164015f0f93db3c7df6a2ad0c39338fe7695b976a59fd13797615f229fbd77276a8bb2842e4e44fadcafdb7b37f4a143b913"}
]'
```

:::

### Outras configurações da raiz {#root-other}

| Configuração | Padrão | Finalidade |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | derivada da chave do nó | Chave Ed25519 que identifica o nó no handshake de transporte da SoraNet |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | derivada da chave do nó | Metade privada dessa chave; defina no máximo uma das duas |
| `telemetry_profile` | `operator` | Consulte [Telemetria](#telemetry) |
| `lifecycle.exit_on_stdin_close` | `false` | Para o nó quando sua entrada padrão é fechada. Somente para um programa que supervisiona o nó |

## Gênesis {#genesis}

Novas inicializações e reinicializações exigem exatamente uma fonte da raiz de confiança da gênese: `genesis.expected_hash` ou `genesis.expected_hash_file`. As configurações geradas para os pares usam a segunda opção, apontando para `genesis.expected_hash` ao lado do bloco assinado. Preserve esse vínculo ao copiar um perfil gerado.

### `genesis.file` {#param-genesis-file}

Caminho do arquivo da carga útil do bloco gênesis assinado, gerada por `kagami genesis sign`. Os perfis gerados costumam gravá-la como um arquivo Norito `.nrt`.

<param-table type="file-path" env="GENESIS" />

::: code-group

```toml [Config File]
[genesis]
file = "./genesis.signed.nrt"
```

```shell [Environment]
GENESIS="./genesis.signed.nrt"
```

:::

### `genesis.public_key` <Badge text="required" /> {#param-genesis-public-key}

Chave pública do par de chaves do gênesis.

<param-table type="public-key" env="GENESIS_PUBLIC_KEY" />

::: code-group

```toml [Config File]
[genesis]
public_key = "ed01208BA62848CF767D72E7F7F4B9D2D7BA07FEE33760F79ABE5597A51520E292A0CB"
```

```shell [Environment]
GENESIS_PUBLIC_KEY="ed01208BA62848CF767D72E7F7F4B9D2D7BA07FEE33760F79ABE5597A51520E292A0CB"
```

:::

### `genesis.expected_hash_file` {#param-genesis-expected-hash-file}

Arquivo que contém o ID da rede, que é o hash do bloco gênesis assinado. O Kagami o grava quando assina o gênesis. O nó se recusa a iniciar se seu bloco gênesis ou sua cadeia armazenada tiver um hash diferente.

O nó precisa desta configuração ou de [`genesis.expected_hash`](#param-genesis-expected-hash) em cada inicialização.

<param-table type="file-path" env="GENESIS_EXPECTED_HASH_FILE" />

::: code-group

```toml [Config File]
[genesis]
expected_hash_file = "./genesis.expected_hash"
```

```shell [Environment]
GENESIS_EXPECTED_HASH_FILE="./genesis.expected_hash"
```

:::

### `genesis.expected_hash` {#param-genesis-expected-hash}

O próprio ID da rede, para um arquivo que não deve fazer referência a outro. Copie o valor completo que o Kagami grava, com o prefixo `hash:` e a soma de verificação.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

Caminho opcional do manifesto de gênesis não assinado. O nó o compara com o bloco gênesis assinado na inicialização.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## Rede {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Endereço para a comunicação p2p usada no consenso (sumeragi) e na sincronização de blocos (block_sync).

<param-table type="socket-addr" env="P2P_ADDRESS" />

::: code-group

```toml [Config File]
[network]
address = "0.0.0.0:1337"
```

```shell [Environment]
P2P_ADDRESS=0.0.0.0:1337
```

:::

### `network.public_address` <Badge text="required" /> {#param-network-public-address}

Endereço peer-to-peer (externo, como visto por outros nós).

É disseminado por gossip aos nós conectados, para que eles possam disseminá-lo a outros nós.

<param-table type="socket-addr" env="P2P_PUBLIC_ADDRESS" />

::: code-group

```toml [Config File]
[network]
public_address = "203.0.113.7:1337"
```

```shell [Environment]
P2P_PUBLIC_ADDRESS=203.0.113.7:1337
```

:::

### `network.block_gossip_size` {#param-network-block-gossip-size}

O maior número de nós que recebem uma mensagem de sincronização de blocos.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

O intervalo de tempo entre mensagens de sincronização de blocos. O menor intervalo é de 100 milissegundos, e `network.block_gossip_max_period_ms` define o maior (30 segundos por padrão).

Um gossip mais frequente reduz o tempo de sincronização, mas pode sobrecarregar a rede.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Número máximo de transações em uma mensagem de lote de gossip, até 512.

Um tamanho menor aumenta o tempo de sincronização, mas é útil quando há alta perda de pacotes.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Período para reenviar transações pendentes aos nós. Uma transação nova é encaminhada imediatamente e não espera por esse período.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Período após o qual a conexão com um nó é encerrada se o nó estiver ocioso.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### Limites de conexão e acesso {#network-limits}

| Configuração | Padrão | Finalidade |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | sem limite | Conexões simultâneas de entrada de outros nós |
| `network.max_total_connections` | limite incorporado | Total de conexões simultâneas com outros nós |
| `network.preauth_timeout_ms` | `30_000` | Tempo para uma nova conexão provar sua identidade |
| `network.preauth_max_connections_per_ip` | `8` | Conexões de um endereço IP que ainda não provaram sua identidade |
| `network.dial_timeout_ms` | `5_000` | Limite de tempo para uma tentativa de conexão de saída |
| `network.allowlist_only` | `false` | Aceita somente nós cuja chave esteja em `network.allow_keys` |
| `network.allow_keys`, `network.deny_keys` | vazio | Chaves públicas de nós a aceitar ou recusar |
| `network.allow_cidrs`, `network.deny_cidrs` | vazio | Intervalos de endereços IP a aceitar ou recusar |
| `network.max_frame_bytes` | cerca de 32 MiB | Maior mensagem criptografada. Env: `P2P_MAX_FRAME_BYTES` |

### Transporte e retransmissão {#network-transport}

| Configuração | Padrão | Finalidade |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | Mantenha `false`. Os nós se conectam com TLS sobre TCP, e o nó se recusa a iniciar com `true`. Env: `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | Envia pacotes TCP pequenos sem atraso. Env: `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | nenhum | Proxy para conexões de saída com outros nós |
| `network.relay_mode` | `disabled` | Encaminhamento para nós que não conseguem se conectar entre si: `disabled`, `hub`, `spoke` ou `assist` |
| `network.relay_hub_addresses` | vazio | Hubs de retransmissão aos quais um nó `spoke` ou `assist` se conecta |
| `network.soranet_vpn.enabled` | `false` | Serviço de VPN da SoraNet. Consulte [SoraNet](/pt/blockchain/sora-nexus-services.md#soranet) |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Endereço no qual o servidor Torii deve escutar e para o qual os clientes fazem suas requisições.

<param-table type=socket-addr env=API_ADDRESS />

::: code-group

```toml [Config File]
[torii]
address = "0.0.0.0:8080"
```

```shell [Environment]
API_ADDRESS=0.0.0.0:8080
```

:::

### `torii.max_content_len` {#param-torii-max-content-len}

O número máximo de bytes em um corpo de requisição bruto aceito pelos [endpoints do Torii](/pt/reference/torii-endpoints.md).

Este limite é usado para evitar ataques de DOS.

<param-table>
<template #type>

Número (de bytes)

</template>
<template #default-value>

`64_000_000` (64 milhões de bytes)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

O tempo que uma consulta pode permanecer no armazenamento sem ser acessada.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

O limite máximo do número de consultas ativas.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

O limite máximo do número de consultas ativas de um único usuário.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### Limites de requisições {#torii-limits}

Os limites de taxa marcados como "muito alto" não atrasam o uso normal. Defina valores menores para um nó público.

| Configuração | Padrão | Finalidade |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | Conexões TCP simultâneas |
| `torii.transport.http.max_connections_per_ip` | `64` | Conexões TCP de um endereço IP |
| `torii.transport.http.max_streams_per_client` | `32` | Streams de eventos e sessões WebSocket para um cliente |
| `torii.transport.trusted_proxy_cidrs` | vazio | Proxies reversos cujo cabeçalho `X-Forwarded-For` fornece o endereço do cliente |
| `torii.preauth_rate_per_ip_per_sec` | muito alto | Requisições por segundo de um endereço IP |
| `torii.query_rate_per_authority_per_sec` | muito alto | Consultas por segundo de uma conta |
| `torii.tx_rate_per_authority_per_sec` | muito alto | Transações por segundo de uma conta |
| `torii.query_max_inflight` | `256` | Consultas executadas ao mesmo tempo |
| `torii.query_heavy_max_inflight` | `64` | Consultas de alto custo executadas ao mesmo tempo |
| `torii.app_api_default_list_limit` | `100` | Linhas em uma resposta de lista quando o cliente não define um limite |
| `torii.app_api_max_list_limit` | `500` | Máximo de linhas que um cliente pode solicitar |
| `torii.events_buffer_capacity` | `10_000` | Eventos mantidos para clientes de stream lentos |
| `torii.ws_message_timeout_ms` | `10_000` | Limite de tempo para uma mensagem WebSocket |

### Autenticação {#torii-auth}

Para os cabeçalhos das requisições, consulte [Resumo da autenticação](/pt/reference/torii-endpoints.md#authentication-at-a-glance).

| Configuração | Padrão | Finalidade |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | Aceita requisições de operador assinadas |
| `torii.operator_signatures.allow_node_key` | `true` | Aceita requisições assinadas com a chave do nó |
| `torii.operator_signatures.allowed_public_keys` | vazio | Outras chaves públicas de operador |
| `torii.operator_auth.enabled` | `false` | Exige também uma sessão de operador, que começa com uma chave de acesso (WebAuthn). Uma sessão não substitui a assinatura da requisição |
| `torii.operator_auth.tokens` | vazio | Tokens que podem registrar a primeira chave de acesso |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | nenhum | Domínio e endereços web para chaves de acesso |
| `torii.app_auth_max_clock_skew_secs` | `60` | Diferença de relógio permitida para requisições assinadas por conta |
| `torii.app_auth_nonce_ttl_secs` | `300` | Por quanto tempo o nó se lembra do nonce de uma requisição. Deve ser mais que o dobro da diferença de relógio |
| `torii.require_api_token` | `false` | Exige um token de API para as rotas de aplicação |
| `torii.api_tokens` | nenhum | Tokens de API aceitos |

### Serviços {#torii-services}

| Configuração | Padrão | Finalidade |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Arquivos que o Torii mantém, como anexos e filas de webhooks |
| `torii.transport.https.address` | nenhum | Listener HTTPS adicional. Defina também `certificate_chain` e `private_key` na mesma tabela |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, vazio | Páginas web de outros domínios que podem chamar o Torii |
| `torii.mcp.enabled` | `true` | Rota `/v1/mcp` para agentes de IA |
| `torii.mcp.profile` | `read_only` | Ferramentas que os agentes podem usar: `read_only`, `writer` ou `operator` |
| `torii.connect.enabled` | `true` | Sessões de carteira do IrohaConnect. Env: `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Rotas de webhooks. Env: `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | Notificações push para dispositivos móveis |
| `torii.iso_bridge.enabled` | `false` | Mensagens de pagamento ISO 20022. Env: `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | Verificações de provas em segundo plano para anexos. Env: `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Clientes que podem usar corpos Norito. Consulte [Norito](/pt/reference/norito.md) |
| `torii.account_onboarding` | nenhum | Tabela que permite ao nó pagar pela criação de contas |
| `torii.faucet` | nenhum | Tabela que envia ativos de teste para contas novas |

## Logger {#logger}

### `logger.level` {#param-logger-level}

Nível de detalhe _geral_ dos logs (consulte [`logger.filter`](#param-logger-filter) para uma configuração refinada).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

String, valores possíveis:

- `TRACE`: todos os eventos, incluindo operações de baixo nível.
- `DEBUG`: mensagens de depuração, úteis para diagnósticos.
- `INFO`: mensagens informativas gerais.
- `WARN`: avisos que indicam possíveis problemas.
- `ERROR`: erros que interrompem o funcionamento normal, mas permitem que a operação continue.

Escolha o nível mais adequado ao seu caso de uso. Consulte o [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) para obter mais detalhes sobre como usar os diferentes níveis de log.

</template>
</param-table>

::: code-group

```toml [Config File]
[logger]
level = "INFO"
```

```shell [Environment]
LOG_LEVEL=INFO
```

:::

### `logger.filter` {#param-logger-filter}

Filtros de log refinados, que complementam [`logger.level`](#param-logger-level). Permitem personalizar o nível de detalhe dos logs por _alvo_.

<param-table type=string env=LOG_FILTER>
<template #type>

String que consiste em uma ou mais diretivas separadas por vírgulas. Cada diretiva pode ter um _nível_ máximo de detalhe correspondente, que habilita (isto é, _seleciona_) os spans e eventos que correspondem a ele. O Iroha considera os níveis menos exclusivos (como `trace` ou `info`) mais detalhados do que os níveis mais exclusivos (como `error` ou `warn`).

Em linhas gerais, a sintaxe das diretivas consiste em várias partes:

```
target[span{field=value}]=level
```

Para obter mais detalhes, consulte a [documentação de `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html).

</template>

</param-table>

::: code-group

```toml [Config File]
[logger]
filter = "iroha_core=debug,iroha_p2p=debug"
```

```shell [Environment]
LOG_FILTER=iroha_core=debug,iroha_p2p=debug
```

:::

::: info Combinação com [`logger.level`](#param-logger-level)

`logger.filter` funciona _em conjunto_ com [`logger.level`](#param-logger-level), e nenhum dos dois substitui o outro.

Por exemplo, se `logger.level` estiver definido como `INFO` e `logger.filter` como `iroha_core=debug`, o conjunto de filtros resultante será `info,iroha_core=debug` (ou seja, `info` para todos os módulos e `debug` para `iroha_core`).

:::

### `logger.format` {#param-logger-format}

Formato dos logs.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

String, valores possíveis:

- `full`: o formatador padrão. Emite logs legíveis, em uma única linha, para cada evento que ocorre, com o contexto do span atual exibido antes da representação formatada do evento.
- `compact`: uma variante do formatador padrão, otimizada para linhas curtas. Os campos do contexto do span atual são acrescentados aos campos do evento formatado, e os nomes dos spans não são mostrados; o nível de detalhe é abreviado para um único caractere.
- `pretty`: emite logs em várias linhas, com formatação muito elaborada e otimizada para a leitura por pessoas. Destina-se principalmente ao desenvolvimento e à depuração locais ou a aplicações de linha de comando, nas quais a análise automatizada e o armazenamento compacto dos logs são menos prioritários do que a legibilidade e a aparência.
- `json`: gera logs JSON delimitados por quebras de linha. Destina-se ao uso em produção com sistemas nos quais ferramentas de análise e visualização consomem logs estruturados como JSON. A saída JSON não é otimizada para a leitura por pessoas.

Para obter mais detalhes e exemplos de saída, consulte a [documentação de `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html).

</template>
</param-table>

::: code-group

```toml [Config File]
[logger]
format = "json"
```

```shell [Environment]
LOG_FORMAT=json
```

:::

### `logger.terminal_colors` {#param-logger-terminal-colors}

Usa cores ANSI na saída do terminal. O `iroha3d` sempre substitui este valor pelo da opção [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors), portanto defina a opção.

## Kura {#kura}

_Kura_ é o mecanismo de armazenamento persistente do Iroha (_armazém_, em japonês).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

No máximo os últimos N blocos serão armazenados na memória.

Os blocos mais antigos serão descartados da memória e carregados do disco se forem necessários.

<param-table type=number default-value=1024 env=KURA_BLOCKS_IN_MEMORY />

::: code-group

```toml [Config File]
[kura]
blocks_in_memory = 1024
```

```shell [Environment]
KURA_BLOCKS_IN_MEMORY=1024
```

:::

### `kura.init_mode` {#param-kura-init-mode}

Modo de inicialização do Kura. `strict` é o modo normal e padrão: ele valida o histórico canônico, os artefatos de recuperação, os índices auxiliares e a contabilização do armazenamento antes que o nó fique ativo.

`fast` é um modo de emergência com serviço degradado, que restaura a visibilidade operacional quando uma auditoria completa na inicialização traria risco de indisponibilidade. Ele exige um armazenamento previamente inicializado por `strict` e uma geração atual do snapshot que contenha exatamente cinco artefatos: `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` e `snapshot.merkle.json`. Uma assinatura de operador com separação de domínio vincula o digest anunciado da carga útil e o manifesto limitado; o manifesto vincula o comprimento da carga útil, a identidade da cadeia e da rede, a altura e o hash terminais, o hash da política do SCCP e a presença de linhagem de inicialização. O modo Fast rejeita a linhagem de inicialização e exige do Kura durável o mesmo limite exato de marcador, contagem e topo. Os nós da primeira versão aceitam exatamente esses cinco artefatos e rejeitam qualquer outra quantidade de artefatos ou conjunto de nomes de arquivo.

Fast inventaria esses cinco nomes e vincula os arquivos de carga útil e Merkle por seus metadados, mas não lê, calcula hashes, analisa nem decodifica seu conteúdo. Ele constrói um estado mínimo de World e SORA Nexus a partir do manifesto assinado, mapeia o prefixo exato de hashes do Kura em modo somente leitura e deixa sem abrir o World do snapshot, o vetor de hashes de blocos, o histórico de transações, os índices derivados e os diários duráveis de recuperação. Permanecem adiadas as auditorias Merkle, canônicas e semânticas do snapshot, a reconciliação histórica de blocos/finalização/SCCP, a recuperação da altura ativa de Sumeragi, os diários de mesclagem e consulta, as fontes de manifestos e conformidade das faixas de execução, os arquivos SoraFS respaldados pelo Kura, a contabilização recursiva do armazenamento e os reconciliadores opcionais de serviços. A admissão local de transações, as propostas, a votação, as escritas canônicas e os produtores auxiliares permanecem desativados. O próprio Kura rejeita a inicialização de escritores e as alterações duráveis; as filas de persistência do pipeline e do FASTPQ rejeitam trabalho imediatamente, em vez de retê-lo ou codificá-lo. As APIs de leitura do Kura também desativam reparos e sincronizações de durabilidade: dados auxiliares temporários não são promovidos, artefatos ausentes das faixas de execução não são publicados e barreiras de progresso não são sincronizadas por fsync. Sumeragi e o gossip de transações não são iniciados. Torii expõe apenas operações de saúde, vivacidade, prontidão, pares e configuração; versão da API, status, métricas e todas as rotas normais de estado/histórico permanecem indisponíveis. A prontidão continua indisponível até uma reinicialização em Strict.

Use `fast` somente durante um incidente. Quando o serviço estiver estável, pare o nó, restaure `strict` e reinicie, para que todas as verificações adiadas e reconstruções de índices sejam executadas antes que o nó volte a produzir blocos. O modo Fast não exige o log de mesclagem adiado e não cria, repara, trunca nem importa armazenamento canônico; os sufixos não publicados e as etapas pendentes de recuperação auxiliar são ignorados sem serem lidos nem alterados e ficam para a recuperação no modo Strict. A linhagem importada de snapshot que contém somente hashes permanece indisponível. Um snapshot atual ausente ou inválido causa uma falha imediata; o modo Fast nunca recorre a um estado mundial vazio nem a uma reconstrução por reexecução do histórico.

<param-table default-value=strict>
<template #type>

String, valores possíveis:

- `strict`: validação completa e produção normal de blocos
- `fast`: inicialização de emergência limitada; o nó não produz blocos até uma reinicialização no modo Strict

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

Especifica o diretório[^paths] em que os blocos são armazenados.

Consulte também: [`snapshot.store_dir`](#param-snapshot-store-dir).

<param-table env=KURA_STORE_DIR type=file-path default-value=./storage />

::: code-group

```toml [Config File]
[kura]
store_dir = "/path/to/storage"
```

```shell [Environment]
KURA_STORE_DIR=/path/to/storage
```

:::

### Uso de disco e durabilidade {#kura-durability}

| Configuração | Padrão | Finalidade |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | Espaço máximo em disco para o armazenamento de blocos; `0` significa sem limite. Env: `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` descarrega as escritas no disco em intervalos; `always` descarrega após cada escrita. Env: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | Intervalo para `batched`. Env: `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Flag que habilita a exibição de novos blocos no console.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

Booleano

</template>
</param-table>

::: code-group

```toml [Config File]
[kura.debug]
output_new_blocks = true
```

```shell [Environment]
KURA_DEBUG_OUTPUT_NEW_BLOCKS=true
```

:::

## Fila {#queue}

### `queue.capacity` {#param-queue-capacity}

O limite máximo do número de transações que aguardam na fila.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

O limite máximo do número de transações de um único usuário que aguardam na fila.

Use esta opção para aplicar limitação de volume.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

A transação será descartada após este tempo se ainda estiver na fila.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### Outros limites da fila {#queue-other}

| Configuração | Padrão | Finalidade |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | Memória estimada para transações na fila |
| `queue.expired_cull_interval_ms` | `1_000` | Tempo entre verificações de transações expiradas |
| `queue.anonymous_ballots.pending_limit` | `1_024` | Votos anônimos do Parlamento já verificados que aguardam um bloco. Eles não usam `queue.capacity` |

## Sumeragi {#sumeragi}

O Sumeragi é o mecanismo de [consenso](/pt/blockchain/consensus.md). O modo de consenso, a cadência dos blocos, o comitê e o quórum vêm do gênesis e do livro-razão. As configurações aqui controlam apenas o nó local.

### `sumeragi.role` {#param-sumeragi-role}

O que o nó faz no consenso.

<param-table default-value=validator>
<template #type>

String, valores possíveis:

- `validator`: participa da construção de blocos e da votação
- `observer`: recebe blocos e não vota

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### Segurança das chaves {#sumeragi-key-safety}

Um validador nunca deve assinar dois votos diferentes para a mesma etapa. Estes arquivos impedem isso depois de uma reinicialização. Não os restaure a partir de um backup.

| Configuração | Padrão | Finalidade |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | ao lado de `kura.store_dir`, com o nome `<name>-sumeragi-records` | Registro do que cada chave de consenso assinou. Deve ficar fora de `kura.store_dir` |
| `sumeragi.installation_log` | ao lado de `kura.store_dir`, com o nome `<name>-sumeragi-installation.log` | Registro das chaves instaladas neste nó. Deve ficar fora de `records_dir` |
| `sumeragi.retired_keys` | vazio | Chaves de consenso antigas após uma rotação. Mantenha-as na lista permanentemente |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | Algoritmos aceitos para chaves de consenso |
| `sumeragi.keys.activation_lead_blocks` | `1` | Mínimo de blocos entre a publicação de uma nova chave e seu uso |
| `sumeragi.keys.overlap_grace_blocks` | `8` | Blocos durante os quais a chave antiga e a nova são válidas |

### Ajustes de tempo {#sumeragi-timing}

O nó escolhe estes valores a partir do tamanho do comitê. Defina algum somente depois de medir um problema. O nó verifica o conjunto completo na inicialização.

| Configuração | Até 9 membros | 10 ou mais membros | Finalidade |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | Primeiro limite de tempo de uma visão |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | Maior limite de tempo de uma visão |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | Tempo até um nó reenviar seus votos |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | Tempo entre mensagens de status quando ocioso |
| `sumeragi.build_timeout_ms` | `200` | `200` | Tempo para um líder construir um bloco |
| `sumeragi.fetch_retry_ms` | `250` | `500` | Tempo até o corpo ausente de um bloco ser solicitado novamente |
| `sumeragi.sync_batch` | `64` | `64` | Entradas em uma requisição de sincronização |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | Tempo até uma requisição de sincronização ser repetida |
| `sumeragi.max_observers` | `64` | `64` | Observadores que o nó acompanha |

## SORA Nexus {#nexus}

`[nexus]` descreve as pistas e os espaços de dados da rede. O gênesis assinado fixa a maior parte desta seção, portanto nós com valores diferentes se recusam a iniciar. Altere-a somente pelo arquivo que todos os nós compartilham. Consulte [Pistas e espaços de dados](/pt/blockchain/lanes-and-dataspaces.md).

| Configuração | Padrão | Finalidade |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, vazio | Pistas no início da rede |
| `nexus.dataspace_catalog` | vazio | Espaços de dados além de `universal` |
| `nexus.routing_policy` | incorporada | Regras que enviam uma transação a uma pista |
| `nexus.autoscale.enabled` | `false` | Adiciona e remove pistas conforme a carga muda |
| `nexus.registry.manifest_directory` | nenhum | Diretório dos arquivos de manifesto das pistas |
| `nexus.compliance.enabled` | `false` | Verifica as transações das pistas em relação a uma política |
| `nexus.storage.local_budget_bytes` | nenhum | Espaço total em disco para blocos, snapshots de estado e dados do SoraFS |

## Liquidação privada atômica do SORA Nexus {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` limita o armazenamento e as requisições que um nó usa para a [liquidação privada](/pt/get-started/atomic-private-settlement.md). Estas configurações não habilitam o recurso e não mudam o que a cadeia aceita. Quem decide isso é a política na cadeia.

| Configuração | Padrão | Finalidade |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | Registros de liquidação criptografados mantidos neste nó |
| `sidecar_max_total_bytes` | 3 GiB | Tamanho total desses registros |
| `sidecar_max_unbound_records_per_sponsor` | `32` | Registros que um patrocinador pode manter antes que os validadores os certifiquem |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | Tamanho dos registros que um patrocinador pode manter antes que os validadores os certifiquem |
| `max_inflight_requests` | `32` | Requisições de um mesmo tipo executadas ao mesmo tempo |
| `max_inflight_requests_per_account` | `8` | Requisições de uma conta executadas ao mesmo tempo |

## Snapshot {#snapshot}

Este módulo é responsável por ler e gravar snapshots da [visão do estado mundial](/pt/blockchain/world#world-state-view-wsv).

Os snapshots armazenam um checkpoint serializado da visão do estado mundial, para que um nó possa reiniciar sem reexecutar todos os blocos a partir do Kura. O Kura continua sendo o histórico durável de blocos e a fonte da verdade para a reexecução; os snapshots são um caminho de aceleração. Na inicialização, o Iroha compara os metadados do snapshot com a cadeia configurada e com os blocos armazenados antes de decidir se carrega um snapshot ou se recorre à reexecução.

::: tip Apagar os snapshots

Se houver algum problema com o sistema de snapshots e você quiser recomeçar do zero (em relação aos snapshots), pode remover o diretório especificado por [`snapshot.store_dir`](#param-snapshot-store-dir).

:::

### `snapshot.mode` {#param-snapshot-mode}

O modo em que o sistema de snapshots funciona.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

String, valores possíveis:

- `read_write`: o Iroha cria snapshots no período especificado por [`snapshot.create_every_ms`](#param-snapshot-create-every-ms). Na inicialização, o Iroha lê um snapshot existente (se houver) e verifica se ele está atualizado em relação ao armazenamento de blocos.
- `readonly`: semelhante a `read_write`, mas o Iroha não cria snapshots.
- `disabled`: o Iroha não cria novos snapshots nem lê um existente na inicialização.

</template>
</param-table>

::: code-group

```toml [Config File]
[snapshot]
mode = "readonly"
```

```shell [Environment]
SNAPSHOT_MODE=readonly
```

:::

### `snapshot.create_every_ms` {#param-snapshot-create-every-ms}

Frequência dos snapshots.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

Diretório em que os snapshots são armazenados. Se você alterar `kura.store_dir` e omitir esta configuração, o nó usará o diretório `snapshot` dentro dele.

Consulte também: [`kura.store_dir`](#param-kura-store-dir)

<param-table type=file-path default-value=./storage/snapshot env=SNAPSHOT_STORE_DIR />

::: code-group

```toml [Config File]
[snapshot]
store_dir = "/path/to/storage"
```

```shell [Environment]
SNAPSHOT_STORE_DIR="/path/to/storage"
```

:::

### Assinatura e tamanho {#snapshot-signing}

| Configuração | Padrão | Finalidade |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | chave do nó | Chave que assina os novos snapshots |
| `snapshot.verification_public_key` | chave do nó | Chave que verifica um snapshot antes que o nó o carregue |
| `snapshot.max_payload_bytes` | 1 GiB | Maior snapshot que o nó carrega |

## Telemetria {#telemetry}

`telemetry_profile` controla quais medições o nó faz e quais rotas as fornecem. A seção `[telemetry]` é separada e opcional. Ela envia diagnósticos do nó a um coletor de telemetria externo.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

String, valores possíveis:

- `disabled`: sem telemetria
- `operator`: rotas de métricas e de status
- `extended`: `operator` com medições adicionais, mais lentas e mais detalhadas
- `developer`: `operator` com saídas adicionais para desenvolvedores
- `full`: tudo a que o build oferece suporte

</template>
</param-table>

::: code-group

```toml [Config File]
# "extended" also serves /metrics. The default, "operator", does not.
telemetry_profile = "extended"
```

```shell [Environment]
TELEMETRY_PROFILE=extended
```

:::

### `telemetry.url` {#param-telemetry-url}

A URL WebSocket do coletor de telemetria. Deve começar com `ws://` ou `wss://`.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

O período mínimo de espera antes de uma reconexão.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

O expoente máximo de 2 usado para aumentar o atraso entre as reconexões.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

O caminho do arquivo em que a telemetria de desenvolvimento é gravada

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### Alertas e integridade {#telemetry-other}

| Configuração | Padrão | Finalidade |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | nenhum | Envia alertas para um chat do Telegram. Defina as duas |
| `telemetry.telegram_min_level` | nenhum | Menor nível que gera um alerta, como `WARN` |
| `telemetry_integrity.enabled` | `true` | Encadeia os registros exportados por meio de hashes, para que a falta de um registro seja visível |
| `telemetry_integrity.state_dir` | nenhum | Diretório que preserva a cadeia de hashes após uma reinicialização |

## Armazenamento e execução {#storage-and-execution}

| Configuração | Padrão | Finalidade |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | Move para o disco o estado que não é usado com frequência |
| `tiered_state.cold_store_root` | nenhum | Diretório para esse estado |
| `pipeline.workers` | `0` | Threads que preparam transações; `0` deixa a escolha para o nó |
| `pipeline.parallel_apply` | `true` | Aplica em paralelo as transações sem conflitos |
| `concurrency.scheduler_max_threads` | `0` | Máximo de threads do agendador; `0` usa todos os processadores. Env: `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | Usa aceleração por hardware quando disponível. Os resultados são os mesmos sem ela |
| `accel.max_gpus` | nenhum | Máximo de GPUs que o nó usa; `0` não usa nenhuma |
| `norito.max_archive_len` | 1 GiB | Maior arquivo Norito que o nó lê. Env: `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | Instruções do processador para algoritmos SM: `auto`, `force-enable` ou `force-disable`. Env: `CRYPTO_SM_INTRINSICS` |

Os algoritmos com que as contas podem assinar vêm do gênesis, não de `[crypto]`.

## Tempo da rede {#nts}

`[nts]` compara os relógios dos nós. Essa seção não altera o consenso nem os carimbos de data e hora dos blocos.

| Configuração | Padrão | Finalidade |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | Tempo entre amostras de relógio |
| `nts.max_offset_ms` | `1_000` | Diferença de relógio a partir da qual o nó informa um problema. Env: `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` registra um problema no log; `reject` também recusa transações que dependem do tempo da rede. Env: `NTS_ENFORCEMENT_MODE` |

## Seções de serviços {#services}

Cada uma destas seções configura um serviço opcional. Siga o link para ver as configurações de que o serviço precisa.

| Seção | Padrão | Finalidade | Mais informações |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | Desativada | Armazenamento de arquivos, fixação e gateway | [SoraFS](/pt/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | Sem configuração para ativar ou desativar; segue o livro-razão | Aplicações hospedadas e máquinas virtuais do Inrou | [Soracloud](/pt/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | Ativada | Chaves e arquivos de sessão para o streaming Norito | [Norito Streaming](/pt/reference/norito.md#norito-streaming) |
| `[gov]` | Fixada pelo gênesis | Ativos de votação, cauções, tamanhos dos comitês e períodos de votação | [Governança](/pt/blockchain/governance.md) |
| `[oracle]` | Fixada pelo gênesis | Recompensas, penalidades e contagens de aprovação dos oráculos | [Código-fonte da configuração](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | Definido por `confidential.enabled` | Ativos privados e verificações de provas | [Transações anônimas](/pt/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | Desativada sem endpoints | Serviços externos de avaliação de risco | [Monitoramento de fraudes](/pt/guide/security/fraud-monitoring.md) |
| `[sccp]` | Ativada | Serviço de manutenção para clientes entre cadeias | [Código-fonte da configuração](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` está desativada | Chamadas de computação e rotas de conteúdo | [Código-fonte da configuração](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
