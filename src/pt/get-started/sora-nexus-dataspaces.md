---
translation_locale: pt
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Desenvolver na SORA Nexus com Taira e Minamoto {#build-on-sora-3-taira-and-minamoto}

A SORA Nexus funciona sobre o Iroha 3. Desenvolva e teste sua aplicação primeiro na Taira. Use a mesma configuração de cliente na Minamoto somente quando tiver chaves separadas para a rede principal, XOR real para as taxas e autorização para operar em produção.

Este guia mostra como configurar um cliente Iroha para as duas redes públicas da SORA Nexus.

- rede de testes Taira em `https://taira.sora.org`
- rede principal Minamoto em `https://minamoto.sora.org`

Use a Taira para testes de integração, escritas de teste financiadas pelo faucet e ensaios de implantação. Use a Minamoto somente para atividades de rede principal prontas para produção. As duas redes cobram taxas em XOR:

- A Taira usa XOR da rede de testes, obtido no faucet público.
- A Minamoto usa XOR real. Não há faucet na Minamoto.

## Caminho para desenvolvedores {#builder-path}

| Etapa | Rede de testes Taira | Rede principal Minamoto |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| Começar a ler o estado da rede | Consulte `/status` sem chaves | Consulte `/status` sem chaves |
|Escolha um espaço de dados|Use o `universal` público, salvo se a aplicação precisar de seu próprio espaço de dados governado|Use o mesmo espaço de dados somente após a aprovação da rede principal|
| Obter o ativo das taxas | Use o faucet público da Taira | Receba XOR de uma conta da Minamoto com fundos ou de um fluxo de tesouraria aprovado |
| Testar escritas | Use XOR de teste obtido no faucet | Não use ferramentas de teste; as escritas gastam XOR real |
| Promover | Mantenha a lógica de novas tentativas, o monitoramento e o tratamento de signatários | Use chaves, fundos e controles de lançamento separados |

O fluxo na prática é:

1. Desenvolva o cliente usando o Taira e o espaço de dados público `universal`.
2. Adicione um signatário e forneça fundos a ele pelo faucet da Taira.
3. Exercite a lógica da sua aplicação na Taira até que as falhas sejam rotineiras e observáveis.
4. Crie um signatário separado para a Minamoto, forneça XOR real a ele e leve para a rede principal somente as mesmas operações já comprovadas.

## Continuar com o livro de receitas {#continue-with-the-cookbook}

Use este guia para escolher uma rede, configurar um signatário e obter fundos para as taxas. Depois, continue com a receita correspondente ao comportamento de aplicação que você quer criar:

| Objetivo | Receita |
| --- | --- |
| Verificar a Taira e configurar um cliente | [Conectar-se à Taira](/pt/cookbook/connect-to-taira.md) |
| Enviar uma primeira escrita e verificar o resultado | [Enviar e verificar transações](/pt/cookbook/submit-and-verify-transactions.md) |
| Registrar, cunhar e movimentar valor | [Ativos fungíveis](/pt/cookbook/fungible-assets.md) |
| Ler o estado filtrado da aplicação | [Consultar o estado do livro-razão](/pt/cookbook/query-ledger-state.md) |
| Reagir a mudanças confirmadas | [Receber eventos em tempo real](/pt/cookbook/stream-events.md) |

O livro de receitas mantém cada fluxo de trabalho bem delimitado e remete a esta página quando precisa de fundos na Taira ou do contexto de rede da SORA Nexus.

## 1. Entender o que você está configurando {#_1-understand-what-you-are-setting-up}

No SORA Nexus, um espaço de dados é o ambiente para o estado, a autoridade, a governança, a política de privacidade e acesso e os aplicativos de uma instituição ou de uma aplicação. Uma faixa roteia, dissemina e certifica lotes de transações para um espaço de dados. O catálogo de espaços de dados define os espaços de dados. O catálogo de faixas define as faixas separadamente: cada faixa pertence a um espaço de dados (seu `LaneConfig.dataspace_id`), e um espaço de dados pode ter várias faixas. `LaneId` e `DataSpaceId` são identificadores distintos. A cadeia global sequencia diretamente a faixa `0`; as demais faixas públicas ativas certificam lotes ordenados que a cadeia global mescla e executa sobre o estado compartilhado. Uma raiz de espaço de dados assinada de forma independente, com sua própria gênese assinada, seu próprio State, sua instância de consenso e sua finalidade local, é uma fronteira de execução separada; uma entrada de catálogo ou uma faixa, por si sós, não criam uma. Consulte o [glossário](/pt/reference/glossary.md#data-space).

Um cliente não cria um novo espaço de dados público apenas alterando `client.toml`. A configuração do cliente faz duas coisas:

1. direciona o cliente para o endpoint correto do Torii
2. fixa o ID da rede e a conta que assina

Um ID de conta não está vinculado a um domínio nem a um espaço de dados, e `client.toml` não tem configuração para nenhum dos dois. Você escolhe o espaço de dados nos nomes que usa. Para a maioria das aplicações, comece com o espaço de dados público `universal`. Um nome de domínio tem a forma `domain.dataspace`, por exemplo:

```text
wonderland.universal
```

Se você precisar de um novo espaço de dados para a sua organização, planeje e aplique uma definição de espaço de dados. Consulte [Provisionar um novo espaço de dados](#_8-provision-a-new-dataspace) abaixo.

## 2. Verificar o endpoint público do Torii {#_2-check-the-public-torii-endpoint}

Verifique se o endpoint de destino está ativo antes de configurar um signatário.

Para a Taira:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Para a Minamoto:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Inspecione a visão dos espaços de dados e das faixas de execução exposta pelo nó:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

Use o mesmo comando com `https://minamoto.sora.org/status` para a rede principal.

## MCP da Taira para agentes {#taira-mcp-for-agents}

A Taira também expõe uma ponte nativa do Torii para o Model Context Protocol (MCP), destinada a ambientes de execução de agentes. Use-a quando um agente precisar de leituras em tempo real da rede de testes, diagnósticos por script ou ensaios de escrita rigorosamente revisados sem criar antes um cliente do Torii próprio.

| Configuração | Valor |
| --- | --- |
| Endpoint MCP | `https://taira.sora.org/v1/mcp` |
| Raiz da rede | `https://taira.sora.org` |
| Uso previsto | Leituras na rede de testes Taira e ensaios de escrita financiados pelo faucet |
| Versão do protocolo | `2026-07-28`, sem estado; o endpoint aceita apenas `POST` |
| Equivalente de produção | A Minamoto usa `https://minamoto.sora.org/v1/mcp`. Mantenha-o como uma entrada separada e somente leitura até que seus controles de lançamento aprovem escritas |

Verifique a ponte antes de adicionar material de assinatura:

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

Um `404` significa que a implantação não habilita o MCP.

Configure a URL como um servidor MCP local do usuário no ambiente de execução do agente. Não faça commit da configuração MCP do agente, de tokens de API, de cabeçalhos de autenticação encaminhados nem dos valores de `authority` ou `private_key` neste repositório de documentação nem em um repositório de aplicação.

Regras de prompt para agentes que funcionam bem com a Taira:

- Liste as ferramentas do servidor MCP antes de chamá-las e liste-as novamente antes de cada novo fluxo de trabalho. O servidor não notifica mudanças nas ferramentas.
- Prefira as ferramentas selecionadas `iroha.*` às ferramentas brutas `torii.*`.
- Comece em modo somente leitura: inspecione o status, as contas, os ativos, os aliases, os blocos, o estado da governança e o status das transações antes de propor escritas.
- Exija uma instrução humana explícita antes de fazer mudanças na rede de testes ativa. Para envelopes de transação já assinados, use `iroha.transactions.submit_and_wait`, para que o agente aguarde o resultado em vez de apenas enviar.
- Resuma os hashes das transações, o status final e os erros de validação do servidor na resposta do agente.

### Fluxo de trabalho de desenvolvimento com agentes {#development-workflow-with-agents}

Use agentes como auxiliares de desenvolvimento para clientes do Iroha, construtores de transações, scripts de diagnóstico e runbooks da rede de testes. Mantenha restrita a autoridade do agente: ele pode inspecionar código, ler o estado da Taira, propor mudanças e executar testes locais, mas não deve alterar uma rede ativa até que uma pessoa aprove a operação exata.

Um fluxo de trabalho prático é:

1. Peça ao agente que inspecione a documentação relevante, o código do SDK, o comando da CLI ou o esquema da ferramenta MCP antes de escrever código.
2. Faça com que o agente escreva primeiro o menor caminho de cliente: verificação de status, consulta de conta, resolução de alias ou consulta de saldo.
3. Adicione código de montagem de transações somente depois que as chamadas somente leitura funcionarem na Taira.
4. Mantenha opcionais os testes na rede ativa, por exemplo condicionados a `TAIRA_LIVE=1`, para que uma execução normal de testes unitários nunca gaste fundos da rede de testes nem dependa da disponibilidade da rede.
5. Exija que o agente informe a raiz da rede, a cadeia, a conta de autoridade, o resumo das instruções, o ativo da taxa e a mudança de estado esperada antes de enviar qualquer transação.
6. Revise o tratamento de segredos, o comportamento de novas tentativas, a idempotência e o tratamento de rejeições no código gerado antes de promovê-lo à CI ou a fluxos de trabalho da rede principal.

As ferramentas MCP somente leitura úteis para o desenvolvimento incluem consultas dos ativos de uma conta, resolução de aliases, consulta de blocos, consulta de transações, listas de transações e verificações de status do pipeline. Use-as para ganhar confiança antes de enviar qualquer carga útil assinada.

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### Fluxo de trabalho de transações por meio de agentes {#transaction-workflow-through-agents}

A ponte MCP pode enviar uma transação Iroha assinada, mas isso não elimina os requisitos normais de uma transação. Ela ainda precisa de autoridade, permissões, opção de pagamento da taxa, ID de rede e assinatura corretos.

Para transações Iroha brutas, primeiro monte e assine o envelope da transação com um SDK ou uma CLI e depois forneça ao agente apenas os bytes canônicos da transação assinada, codificados como `body_base64`. O agente pode enviar o envelope com `iroha.transactions.submit_and_wait` ou enviá-lo com `iroha.transactions.submit` e consultar o resultado periodicamente com `iroha.transactions.wait`.

Não cole chaves privadas em um prompt de agente. Se um agente precisar montar uma transação, indique a ele um código local que carregue os segredos do ambiente de execução do usuário, do chaveiro do sistema, de um dispositivo de assinatura de hardware ou de um arquivo de configuração da rede de testes ignorado pelo controle de versão. O agente nunca deve gravar o material de chaves em Markdown, dados de teste, logs ou commits.

Antes de enviar uma transação, faça com que o agente produza um plano curto da transação:

- `network`: raiz e ID de rede da rede de testes Taira
- `authority`: conta que assina e paga as taxas
- `instructions`: resumo de registros, cunhagens, queimas, transferências, metadados, permissões ou chamadas de contrato
- `fee asset`: ativo que será cobrado na Taira
- `preflight reads`: verificações já feitas de conta, saldo de ativo, permissões, alias ou bloco
- `expected result`: o estado que deve estar visível após a confirmação
- `idempotency`: o que acontece se a mesma requisição for repetida

Após o envio, faça com que o agente aguarde um status terminal e depois verifique a mudança de estado com uma consulta de leitura. Um relatório de conclusão útil inclui:

- hash da transação
- status terminal: `Applied`, `Rejected` ou `Expired`
- detalhes do bloco ou do explorador, quando disponíveis
- resultados das leituras de verificação
- mensagem de rejeição e se a falha parece ser de permissões, taxas, validação, estado desatualizado ou disponibilidade do endpoint

Exemplo de prompt com salvaguardas:

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

Quando o envelope assinado já está preparado:

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Trate o MCP da Taira como uma superfície de controle de uma rede de testes pública. As chaves da Taira, o XOR da rede de testes, as contas do faucet e os signatários de teste são descartáveis e devem ficar separados das chaves da Minamoto e dos fluxos de trabalho de lançamento em produção.

## Exemplos simples que você pode experimentar agora {#toy-examples-you-can-try-now}

Estes exemplos são somente leitura, salvo indicação em contrário. Eles funcionam antes que você gere chaves e podem ser executados com segurança nas duas redes públicas.

Compare a integridade da rede de testes Taira e da rede principal Minamoto:

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

Liste todas as faixas de execução do Taira com seu espaço de dados e sua visibilidade:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Execute o mesmo comando na Minamoto quando precisar da visão da rede principal:

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

Crie uma pequena sonda de status em Node.js para um painel, um bot ou uma verificação de implantação:

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

O primeiro experimento de escrita deve ser um resgate no faucet da Taira. Ele usa XOR da rede de testes e nunca deve ser direcionado à Minamoto.

## 3. Criar uma configuração de cliente da Taira {#_3-create-a-taira-client-config}

A forma mais rápida é uma carteira do Musubi. Ela cria uma chave, lê o ID de rede da Taira e armazena fora do seu projeto uma configuração de cliente pronta:

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

Passe a configuração armazenada ao cliente `iroha`:

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

Se você quiser um arquivo de configuração gerenciado por você mesmo, gere um par de chaves:

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

Crie `taira.client.toml` ao lado do diretório de chaves:

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| Configuração | Significado |
| --- | --- |
| `chain` | o ID da cadeia da Taira |
| `network_id` | o hash do bloco gênesis da Taira; toda assinatura fica vinculada a ele |
| `[account].profile` | seleciona o formato de endereço da Taira; nem o ID da cadeia nem o nome do host o selecionam |
| `public_key` | o conteúdo de `public.key` |

Uma reinicialização completa da Taira muda o ID da rede. Compare o seu valor com o que a rede informa e com o anúncio do operador:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Execute uma verificação somente leitura:

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

Execute os diagnósticos públicos da Taira antes dos testes de escrita:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Adicione fundos à conta da Taira por meio do faucet antes de enviar transações. Consulte [Obter XOR da rede de testes na Taira](#_4-get-testnet-xor-on-taira).

Depois que a conta tiver fundos, envie uma pequena transação de teste:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

O comando cota a taxa, assina, envia e aguarda até que a transação seja aplicada. A Taira é uma rede de testes pública compartilhada, portanto uma fila de transações cheia pode atrasá-la ou rejeitá-la. Se `taira doctor` indicar uma fila saturada, aguarde antes de tratar a falha como um erro de configuração. Diagnósticos de DNS, de TLS e de `status = "fail"` não são problemas de fila.

## Gerar um ID de conta da SORA Nexus {#generate-a-sora-nexus-account-id}

Um ID de conta da SORA Nexus é um endereço I105 canônico. Ele codifica um compromisso com a chave pública da conta junto com o prefixo da rede de destino e, portanto, não revela a chave. A mesma chave pública é codificada em IDs diferentes na Taira e na Minamoto, e os usuários de produção devem gerar um par de chaves separado para a Minamoto.

Gere ou carregue o par de chaves Ed25519 que controlará a conta:

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

Converta a chave pública em um ID de conta da Taira:

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

Converta uma chave pública da Minamoto com o prefixo da rede principal:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

Use o ID de conta resultante sempre que uma API ou um comando da CLI do SORA Nexus solicitar um ID de conta canônico, por exemplo em consultas de saldo, campos de conta estritos ou vinculações de aliases. Mantenha a chave privada correspondente na configuração do cliente e selecione a mesma rede pública com `[account].profile = "taira"` ou `[account].profile = "minamoto"`.

Gerar o ID não cria, por si só, uma conta com fundos na cadeia. Na Taira, o faucet pode criar a conta e fornecer fundos a ela para escritas na rede de testes. Na Minamoto, use um fluxo aprovado de cadastro ou de tesouraria da rede principal.

### Armazenamento e backup de chaves {#key-storage-and-backup}

O ID da conta e a chave pública podem ser compartilhados. A chave privada correspondente, a frase-senha, a semente e o material de recuperação devem ser tratados como segredos.

Adote estas práticas para contas da SORA Nexus:

- Guarde as chaves privadas em um gerenciador de senhas criptografado, em um repositório de chaves protegido por hardware ou em um serviço de assinatura dedicado. Não faça commit de chaves no controle de versão nem deixe chaves de produção no histórico do shell, em logs, em chats, em chamados ou em backups não criptografados.
- Use uma frase-senha única e de alta entropia para cada cofre ou signatário de produção. Guarde as frases-senha em um gerenciador de senhas ou em um processo de custódia dividida, não no mesmo arquivo nem no mesmo pacote de backup que a chave privada criptografada.
- Mantenha separadas as chaves da Taira e da Minamoto. Trate as chaves da Taira como material descartável da rede de testes e as chaves da Minamoto como autoridade sobre fundos de produção.
- Faça backup da chave privada, da chave pública, do ID da conta, do perfil da conta e de todas as notas de recuperação ou de custódia da conta necessárias para restaurar o signatário. Uma chave privada sem o contexto da rede é fácil de usar de forma errada durante a recuperação.
- Mantenha pelo menos um backup offline criptografado e um backup criptografado em outro local geográfico para os signatários de produção. Teste a recuperação com uma pequena operação somente leitura antes de depender do backup.
- Rotacione ou substitua um signatário se a chave privada, a frase-senha, a mídia de backup ou o host de assinatura puderem ter sido expostos.

Para mais detalhes, consulte [Armazenar chaves criptográficas](/pt/guide/security/storing-cryptographic-keys.md) e [Segurança de senhas](/pt/guide/security/password-security.md).

## 4. Obter XOR da rede de testes na Taira {#_4-get-testnet-xor-on-taira}

O faucet da Taira envia XOR da rede de testes para a sua conta. Ele cria a conta se ela não existir e paga as taxas da transação.

Com uma carteira do Musubi, um único comando faz tudo:

```bash
musubi wallet fund
musubi wallet balance
```

Se o comando for interrompido, ele exibirá o caminho do diário. Passe esse caminho para `musubi wallet fund --resume <JOURNAL>` para acompanhar a mesma solicitação em vez de fazer uma segunda.

Para adicionar fundos diretamente à conta em `taira.client.toml`:

1. Leia a política do faucet.
2. Prepare e assine o resgate. A CLI resolve o desafio de prova de trabalho do faucet.
3. Envie o resgate e aguarde o resultado.

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

A política diz quem emite os fundos e em que quantidade. Compare o emissor com aquele que o operador da rede publica antes de preparar um resgate. Um `503` com o código `account_faucet_disabled` significa que a implantação não tem faucet.

A política consiste em dados de descoberta não assinados. A automação deve fixar a autoridade, a definição de ativo e o valor esperados, em vez de confiar em cada resposta. `prepare` recusa uma transação preparada que difira dos valores fornecidos.

O diretório do diário deve ser novo. Ele guarda o resgate assinado, de modo que uma solicitação interrompida possa continuar sem um segundo resgate:

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

Confirme o saldo antes de enviar transações:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

Se a solicitação tiver sido aplicada, mas o ativo ainda não estiver visível, aguarde e repita a leitura antes de enviar escritas.

O faucet é um serviço público. Se uma requisição retornar `502` ou exceder o tempo limite, aguarde antes de alterar suas chaves ou sua configuração.

O faucet serve apenas para fundos da rede de testes Taira. Não use XOR da rede de testes, contas do faucet nem signatários de teste da Taira em fluxos da Minamoto.

## 5. Criar uma configuração de cliente da Minamoto {#_5-create-a-minamoto-client-config}

Antes de usar Minamoto, confirme com o operador o endereço do serviço da rede principal e verifique se o certificado TLS corresponde ao nome do servidor.

Use um par de chaves separado para a Minamoto. Não reutilize as chaves da Taira na rede principal.

Crie `minamoto.client.toml`:

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

O `chain` de nível superior é o ID da cadeia da rede principal do SORA Nexus. `[account].profile = "minamoto"` seleciona o discriminante de cadeia I105 da Minamoto; o nome do host do endpoint e o ID da cadeia não o selecionam implicitamente.

Obtenha o ID da rede com os operadores da rede principal por um canal em que você confia. O endpoint também o informa em `/v1/accounts/capabilities`, mas use essa resposta apenas para comparar: um endpoint não pode provar a própria identidade.

Converta uma chave pública da Minamoto no ID de conta I105 canônico correspondente com o prefixo da rede principal:

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

Execute apenas verificações de leitura até que a conta seja provisionada e receba fundos pelo fluxo de cadastro ou de governança da rede principal:

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

Não execute os comandos do faucet da Taira contra a Minamoto.

## 6. Financiar uma conta da Minamoto com XOR {#_6-fund-a-minamoto-account-with-xor}

As taxas da Minamoto são pagas com XOR de produção, e a Minamoto não tem faucet público. Forneça fundos à conta configurada por meio de um cadastro aprovado na rede principal ou de uma transferência da tesouraria, ou receba XOR de uma conta existente da Minamoto com fundos.

Verifique o ID canônico da conta e os fundos com verificações somente leitura antes de enviar uma escrita. Trate o XOR da Minamoto como fundos de produção: ensaie primeiro a mesma operação na Taira, mantenha chaves de produção separadas e não presuma que uma transação da rede principal possa ser desfeita.

O XOR da Taira não pode pagar taxas da Minamoto. Os saldos da rede de testes e os resgates do faucet não são transferidos para a Minamoto.

## 7. Trabalhar dentro de um espaço de dados existente {#_7-work-inside-an-existing-dataspace}

Use nomes de domínio totalmente qualificados para objetos do livro-razão da blockchain que residem dentro de um espaço de dados. Por exemplo, um domínio de projeto no espaço de dados público deve usar:

```text
apps.universal
```

Um domínio é arrendado. Uma conta com fundos pode adquirir um nome livre pagando o aluguel de um ano mais as taxas da transação. A carteira do Musubi cota o aluguel e registra o domínio em uma única etapa:

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

Adicione `--prepare` para assinar sem enviar e depois passe o caminho do diário exibido para `--submit`.

Para revisar o plano primeiro como arquivo, descreva o domínio em uma intenção em JSON e use o planejador do `iroha`. A [API do registrador SNS](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) descreve os campos da intenção:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

Aplique o plano em até um minuto ou crie-o novamente. Um plano está vinculado à rede, à autoridade e ao estado do livro-razão a partir dos quais foi criado; por isso, um plano da Taira não funciona na Minamoto. Gere e aprove um plano separado para a rede principal com `minamoto.client.toml`.

Aliases de conta usam o mesmo sufixo de espaço de dados:

```text
alice@apps.universal
alice@universal
```

Os campos de conta estritos continuam usando IDs de conta I105 canônicos. Trate os aliases como vínculos legíveis que são resolvidos para IDs de conta canônicos.

## 8. Provisionar um Novo Espaço de Dados {#_8-provision-a-new-dataspace}

Um novo espaço de dados altera a rede superior; por isso, participam tanto o operador dessa rede quanto o proprietário do espaço de dados. Você descreve o espaço de dados em um pequeno arquivo TOML, e os comandos `iroha dataspace` o planejam, aplicam e verificam. Os validadores da rede superior executam o novo espaço de dados.

Um novo espaço de dados é uma alteração de catálogo confirmada na sua rede-mãe, não uma configuração do cliente. O comando suportado é `iroha dataspace plan|apply|status`. Ele registra um espaço de dados para uma aplicação privada nos validadores existentes da rede-mãe. Este tempo de execução exige uma rede-mãe HTTPS com quatro validadores NPoS atuais que correspondam à lista assinada da gênese, e rejeita comitês fornecidos pelo proprietário, provisionamento por SSH ou na borda e configurações `[monitor]`. Os validadores da rede-mãe certificam blocos na faixa do novo espaço de dados; a cadeia global mescla esses blocos por referência e executa suas transações sobre o estado compartilhado, portanto o espaço de dados não é uma raiz de espaço de dados assinada de forma independente. A visibilidade restrita filtra as leituras e a disseminação entre pares do Torii, mas todo validador e todo observador da rede-mãe ainda executam e armazenam os dados dessa faixa: restrito não significa confidencial.

Este fluxo de trabalho não está qualificado para redes de produção. Ensaie-o em uma rede de testes.

### Pré-requisitos {#prerequisites}

| Quem | Precisa de |
| --- | --- |
| Operador da rede superior | quatro validadores que usem prova de participação e ofereçam o Torii por HTTPS, com credenciais `Committee` registradas para cada validador |
| Operador da rede superior | um arquivo de perfil de confiança que identifique a rede e seus validadores, enviado a você por um canal em que você confia |
| Proprietário do espaço de dados | uma conta com fundos que tenha `CanSetParameters`, exigida para o registro de um espaço de dados |
| Proprietário do espaço de dados | uma chave de operador que os validadores aceitem para leituras autenticadas; ela não é a chave do proprietário |

Os comandos também precisam de um perfil de confiança público. O operador da rede o exporta para cada rede-mãe com `iroha dataspace export-profile`, a partir da gênese assinada, da chave pública da gênese, dos quatro registros de pares validadores e do ID de rede, do ID de cadeia e do discriminante de conta selecionados de forma independente. Obtenha-o do operador por um canal confiável: as próprias respostas de um endpoint não podem selecionar sua raiz de confiança. Reutilize o perfil para novas implantações nessa rede-mãe enquanto as identidades dos validadores e as impressões digitais de sua compilação e configuração ainda corresponderem. As leituras autenticadas da rede também precisam de uma credencial de operador separada, que os validadores selecionados devem incluir em sua lista de permissões; mantenha-a separada da chave do proprietário.

### Descrever o espaço de dados {#describe-the-dataspace}

Crie `dataspaces/payments.toml`:

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` limita tudo o que você paga: os arrendamentos de nomes e todas as transações. O arquivo da chave do proprietário deve ser legível somente por você. Um espaço de dados é privado por padrão, e o nome dele é arrendado por um ano.

### Planejar, aplicar e verificar {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` verifica os validadores, suas permissões e seus fundos. Em seguida, salva um plano para revisão. Ele não envia nenhuma transação.
- `apply` registra o espaço de dados, concede a propriedade dele e arrenda o nome.
- `status` lê o resultado na rede e nunca envia nada.

Os comandos não usam uma configuração de cliente. Eles mantêm o próprio estado em `~/.iroha-dataspaces`. Conserve esse diretório: após um timeout, execute o mesmo comando novamente e ele continuará a mesma operação.

A identidade da operação deriva da rede, do proprietário e do nome do espaço de dados, portanto um espaço de dados em outra rede-mãe, como Minamoto, precisa de sua própria definição, de seu próprio perfil de confiança e de sua própria operação; uma operação do Taira não pode ser promovida. Consulte o [contrato de implantação](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) para ver as regras completas de planejamento e recuperação.

A operação está concluída quando `status` informa `deployment_complete` como `true`. O novo espaço de dados também aparece então no catálogo público:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

O [especificação de implantação de espaços de dados](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) descreve em detalhes o perfil de confiança, a recuperação e a verificação. Os operadores também podem verificar se cada pista tem seu manifesto:

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## Páginas relacionadas {#related-pages}

- [Instalar o Iroha 3](/pt/get-started/install-iroha.md)
- [Operar o Iroha 3 pela CLI](/pt/get-started/operate-iroha-via-cli.md)
- [Patrocinar taxas de um espaço de dados privado](/pt/get-started/private-dataspace-fee-sponsor.md)
- [Endpoints do Torii](/pt/reference/torii-endpoints.md)
- [Referência do gênesis](/pt/reference/genesis.md)
- [Whitepaper da SORA Nexus](/downloads/sora-nexus-whitepaper.pdf) (PDF, em inglês)
