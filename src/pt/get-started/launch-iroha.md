---
translation_locale: pt
translation_source: /get-started/launch-iroha.md
translation_source_hash: 3c5c7f4f87bc41319ba95d75cdf0c56b2f9759073d1ac6e80abb35153c3b7f30
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# Iniciar o Iroha 3 {#launch-iroha-3}

Esta página inicia em sua máquina uma rede Iroha 3 descartável com quatro validadores. No final, você terá um livro-razão em execução, uma conta de cliente com fundos e uma configuração de cliente que todos os outros tutoriais deste site podem usar.

Você precisa ter no seu `PATH` os binários de [Instalar o Iroha 3](/pt/get-started/install-iroha.md). Execute os comandos a partir da raiz do checkout do Iroha.

Há duas maneiras de executar a rede:

| Maneira | Escolha-a quando |
| --- | --- |
| [Pacote gerado](#_1-generate-a-local-multi-peer-network) | você quer portas fixas, configurações legíveis e scripts sob seu controle |
| [Rede gerenciada](#managed-network) | você quer uma rede com um único comando e não se importa com o local dos arquivos |

As outras páginas usam o pacote gerado, porque seus caminhos e portas são previsíveis.

## 1. Gerar uma rede local com vários nós {#_1-generate-a-local-multi-peer-network}

Gere as configurações e o gênesis para quatro validadores:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

O número de nós deve ser 4, 7, 10 ou outro valor `3f + 1` até 31. O diretório de saída deve ser novo ou estar vazio. Ele contém:

| Caminho | Conteúdo |
| --- | --- |
| `client.toml` | a conta de cliente com fundos; ela paga taxas em XOR (`xor#universal`), pode registrar contas e pode implantar contratos |
| `peer0.toml` a `peer3.toml` | configurações dos validadores |
| `nodes/peerN/secrets/`, `nodes/peerN/state/` | chaves privadas e livro-razão armazenado de cada validador |
| `genesis.json`, `genesis.signed.nrt` | o manifesto do gênesis e o bloco gênesis assinado |
| `genesis.expected_hash` | o ID de rede que os clientes e os nós devem ter em comum |
| `runtime/operator-signer.key` | a chave para diagnósticos exclusivos do operador |
| `start.sh`, `stop.sh` | scripts que iniciam e param os validadores |

::: warning
O diretório contém chaves privadas. Mantenha-o fora do controle de versão e não reutilize essas chaves em outra rede.
:::

Para um teste rápido local e nativo, inicie diretamente os nós gerados:

```bash
bash ./localnet/start.sh
```

O script usa o `iroha3d` que foi compilado com o Kagami. Defina `IROHAD_BIN` para usar outro binário. Cada validador grava seu log em `./localnet/peerN.log`.

A stack gerada por padrão expõe:

- as portas P2P dos nós, de `1337` a `1340`
- as portas HTTP do Torii, de `8080` a `8083`
- uma configuração de cliente pronta para uso em `./localnet/client.toml`

## 2. Verificar se a rede está ativa {#_2-verify-that-the-network-is-up}

Verifique o endpoint de status no primeiro nó:

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` é a altura do livro-razão, `peers` conta os nós conectados e `queue_size` conta as transações que estão aguardando. Os validadores não criam blocos vazios, então é normal que a altura não mude em uma rede ociosa.

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

Espere a resposta `Ready` antes de enviar uma transação. [Solução de problemas →](/pt/help/overview.md)

Para ler apenas a altura do livro-razão, use:

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

Você pode apontar imediatamente a CLI para a configuração de cliente incluída:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Uma rede nova já contém o domínio `universal.universal`. Envie uma transação para confirmar que os validadores chegam a um acordo sobre um novo bloco:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

O comando aguarda até que a transação seja aplicada e, em seguida, exibe o recibo.

::: tip
Deixe a rede em execução durante o tutorial da CLI. Pare a rede ao terminar.

[Operar o Iroha 3 pela CLI](/pt/get-started/operate-iroha-via-cli.md)
:::

## Outras formas de executar o Iroha {#other-options}

### Rede gerenciada {#managed-network}

`kagami localnet up` cria as chaves e o gênesis, inicia quatro validadores e retorna quando os quatro tiverem confirmado uma transação de teste:

```bash
kagami localnet up
kagami localnet status
```

A saída inclui os campos `account` e `client config` da rede. Passe esse caminho ao cliente `iroha`:

```bash
iroha --config '<client config path>' ledger domain list
```

`kagami context show` exibe o mesmo caminho novamente mais tarde. Os arquivos ficam em um diretório privado fora do seu projeto, com um armazenamento para cada repositório Git ou workspace do Musubi. `down` para os validadores e mantém o livro-razão, de modo que o próximo `up` continua de onde você parou. `kagami localnet reset local` desativa esse livro-razão, e `kagami localnet logs --peer 0 --follow` exibe o log de um validador.

Adicione `--with-storage` ao criar uma rede que também precise de armazenamento local e de um registro de pacotes, por exemplo `kagami localnet up registry --with-storage`.

### Docker Compose {#docker-compose}

No Linux com Compose v2, um script auxiliar usa a imagem publicada para preparar um projeto separado de quatro validadores:

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

A configuração do cliente é `$HOME/iroha-compose/localnet/client.toml`, e as portas são as mesmas indicadas acima. Pare primeiro a rede nativa se ela estiver em execução.

Para gravar um arquivo do Compose para um pacote que você já gerou, use `kagami docker` com uma imagem da mesma revisão do Iroha:

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

Os contêineres montam `localnet/nodes/`, portanto o usuário do contêiner deve ser o proprietário desses arquivos. O script auxiliar configura isso para você; com o comando manual, você mesmo precisa fazê-lo.

### Perfil Nexus {#_3-nexus-profile}

Uma rede local criada com `kagami localnet` é uma rede simples de desenvolvimento. Para testar o comportamento da SORA Nexus, como suas pistas e seus validadores de prova de participação, gere um pacote do Nexus:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

Ele usa os mesmos nomes de arquivo do pacote acima, portanto `./nexus/client.toml` é a configuração de cliente dele. Também usa as mesmas portas padrão. Pare primeiro a outra rede ou escolha outras portas com `--base-api-port` e `--base-p2p-port`.

O arquivo `defaults/nexus/config.toml` na árvore de código-fonte é um exemplo para operadores. Ele indica arquivos de chave e um hash de gênesis que você deve fornecer, portanto não inicia por conta própria. Para preparar um nó para uma rede Nexus existente, use `kagami wizard`; consulte [Conectar-se aos espaços de dados da SORA Nexus](/pt/get-started/sora-nexus-dataspaces.md).

## Parar a rede local {#_4-stop-the-local-network}

Para uma rede local nativa gerada:

```bash
bash ./localnet/stop.sh
```

Para o projeto do Compose:

```bash
cd "$HOME/iroha-compose"
docker compose down
```

Ambos mantêm o livro-razão. Inicie a rede novamente com o mesmo comando de antes. Para começar com um livro-razão vazio, exclua o diretório e gere um novo.

**Rede gerenciada**

```bash
kagami localnet down
```
