---
translation_locale: pt
translation_source: /get-started/launch-iroha.md
translation_source_hash: 0ac43e5e6c5f024f01680df00fcb72feaca3137fef1f0e74b4a5106e226bf0df
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex+reviewed-supplemental-naming-link
---

# Iniciar o Iroha 3 {#launch-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

Esta página inicia em sua máquina uma rede Iroha 3 descartável com quatro validadores. No final, você terá um livro-razão em execução, uma conta de cliente com fundos e uma configuração de cliente que todos os outros tutoriais deste site podem usar.

Você precisa ter no seu `PATH` os binários de [Instalar o Iroha 3](/pt/get-started/install-iroha.md). Execute os comandos a partir da raiz do checkout do Iroha.

Há três maneiras de executar a rede:

| Maneira | Escolha-a quando |
| --- | --- |
| [Pacote gerado](#_1-generate-a-local-multi-peer-network) | você quer portas fixas, configurações legíveis e scripts sob seu controle |
| [Rede gerenciada](#managed-network) | você quer uma rede com um único comando e não se importa com o local dos arquivos |
| [Kit Docker](#docker-kit) | você quer um download testado para uma VM Linux que também verifica a recuperação depois que um validador para |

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

### Kit Docker com quatro validadores {#docker-kit}

Execute quatro validadores do Iroha 3 em uma máquina virtual (VM) Linux para testar uma integração privada. Você enviará uma transação assinada, interromperá um validador e verificará se os outros três confirmam uma segunda transação. Isso cria um livro-razão independente com acesso restrito, e não um espaço de dados. Um espaço de dados está sempre vinculado à SORA Nexus e é provisionado nela separadamente.

#### Preparar a VM {#prepare-the-vm}

Use Linux x86_64 com Docker Engine, Buildx, Compose v2, Python 3.8 ou posterior e `unzip`. Sua conta precisa de acesso ao Docker. A primeira compilação requer acesso HTTPS de saída ao GitHub, ao Docker Hub, aos espelhos de pacotes do Debian e a crates.io.

Compilamos e testamos o kit em uma VM com seis vCPUs e 32 GiB de RAM, usando algumas transações sintéticas. Dimensione o armazenamento conforme a carga de trabalho e o período de retenção dos dados. Use uma cópia do kit por instância do Docker Engine e deixe livres as portas de loopback 18080–18083.

[Baixe o kit de quatro validadores](/downloads/iroha-trade-poc.zip). Ele contém o programa de inicialização, uma lista de dependências com versões fixas e dois arquivos de correção. O kit compila seu validador e seu cliente a partir da revisão `dc7fdbcbbe0d0d86977bf16f8b4e0af0225acccb` do Iroha, e cada validador executa o daemon `irohad` dessa revisão. Essa compilação é separada da revisão `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`, que a [referência do `iroha3d`](/pt/reference/iroha3d-cli.md) e o restante deste site documentam. No diretório que contém o download, verifique-o e descompacte-o.

```sh
echo '0fe5b372afa026073a0fc0d09b26f8bcc24c86c034da6e018d7c726d37aa3b35  iroha-trade-poc.zip' | sha256sum --check
unzip iroha-trade-poc.zip
cd iroha-trade-poc
```

#### Iniciar e verificar os quatro validadores {#start-and-verify-all-four-validators}

```sh
python3 poc.py up
python3 poc.py verify
```

Na primeira inicialização, a imagem é compilada e são gerados o identificador da cadeia, as chaves e o bloco gênese assinado na VM. Cada validador tem seu próprio volume persistente. A verificação assina uma transação de teste e aguarda até que os quatro validadores indiquem três pares conectados e o mesmo hash para o novo bloco. O bloco gênese inclui contas de exemplo. Use dados sintéticos e mantenha as APIs na interface de loopback.

Para consultar o estado do primeiro validador a partir da VM, solicite explicitamente o formato JSON.

```sh
curl -fsS -H 'Accept: application/json' http://127.0.0.1:18080/status
```

#### Testar a falha de um validador {#test-a-validator-failure}

```sh
python3 poc.py failover
```

O teste interrompe um validador, envia uma nova transação e verifica o hash do bloco confirmado nos três validadores que continuam em execução. Em seguida, reinicia o quarto e aguarda até que ele alcance o mesmo bloco. A perda da VM interrompe os quatro validadores. Para testar a perda de um servidor físico, coloque um validador em cada um de quatro servidores independentes.

#### Parar e retomar {#stop-and-resume}

```sh
python3 poc.py down
python3 poc.py up
```

Execute os dois comandos no mesmo diretório em que extraiu o kit. Mantenha o diretório `state/` e os quatro volumes do Docker juntos para que os validadores reiniciados possam abrir o mesmo livro-razão. Se a inicialização travar, execute `python3 poc.py logs` nesse diretório.

### Perfil SORA Nexus {#_3-nexus-profile}

Uma rede local criada com `kagami localnet` é uma rede simples de desenvolvimento. Para testar o comportamento da SORA Nexus, como suas pistas e seus validadores de prova de participação, gere um pacote do SORA Nexus:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

Ele usa os mesmos nomes de arquivo do pacote acima, portanto `./nexus/client.toml` é a configuração de cliente dele. Também usa as mesmas portas padrão. Pare primeiro a outra rede ou escolha outras portas com `--base-api-port` e `--base-p2p-port`.

O arquivo `defaults/nexus/config.toml` na árvore de código-fonte é um exemplo para operadores. Ele indica arquivos de chave e um hash de gênesis que você deve fornecer, portanto não inicia por conta própria. Para preparar um nó para uma rede SORA Nexus existente, use `kagami wizard`; consulte [Conectar-se aos espaços de dados da SORA Nexus](/pt/get-started/sora-nexus-dataspaces.md).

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

## Testar o acesso à API pública {#try-the-public-endpoint}

Uma aplicação pode ler o espaço de dados universal da SORA Nexus na Taira sem executar uma VM para o livro-razão. Em uma estação de trabalho com `curl` e `jq`, experimente esta solicitação de leitura à rede de testes.

```sh
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

A resposta informa o número de pares conectados ao nó consultado, de blocos confirmados, de transações aprovadas e de transações em fila. Para planejar a implantação, consulte [Implantação de rede](/pt/guide/best-practices/network-deployment.md).
