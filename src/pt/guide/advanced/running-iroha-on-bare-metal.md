---
translation_locale: pt
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Executar o Iroha em bare metal {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

Use este fluxo de trabalho quando quiser executar os nós diretamente nos hosts em vez de usar o Docker Compose. O Kagami grava o gênesis, as configurações dos nós e a configuração do cliente correspondentes entre si, além dos scripts de início e parada.

## 1. Compilar os binários {#_1-build-the-binaries}

A partir do workspace upstream do Iroha:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Isso produz:

- `target/release/iroha3d` para o daemon do nó
- `target/release/iroha` para a CLI
- `target/release/kagami` para gerar chaves, gênesis, redes locais e redes

## 2. Gerar uma rede local {#_2-generate-a-local-network}

Gere uma rede local Iroha 3 com quatro nós:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

O diretório de saída deve ser novo ou estar vazio. Depois, ele contém os arquivos gerados `genesis.json` e `genesis.signed.nrt`, um arquivo `peerN.toml` por nó, `client.toml`, scripts auxiliares e um `README.md` gerado com os comandos exatos para esse pacote. As chaves e o estado de cada nó ficam em `nodes/peerN/`.

O nó `0` atende o Torii na porta 8080 e o P2P na porta 1337. Cada nó seguinte usa a próxima porta. Use `--base-api-port` e `--base-p2p-port` para alterá-las.

::: tip

`kagami localnet up` cria e inicia uma rede de quatro validadores que o Kagami gerencia para você. Ela mantém o livro-razão entre as execuções. Use `kagami localnet status`, `logs` e `down` para operá-la e `kagami localnet reset <NAME>` para desativá-la.

:::

## 3. Iniciar os nós {#_3-start-peers}

Para uma rede local descartável gerada, use o script gerado:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

Defina `IROHAD_BIN` para escolher o binário `iroha3d` que o script inicia. Cada nó grava seu log em `peerN.log`.

Se precisar integrar cada nó a um gerenciador de processos, como o systemd, inicie cada um com `iroha3d --config <file>`. Mantenha separados o arquivo de configuração, as chaves privadas, o diretório de armazenamento e as portas de cada nó.

## 4. Operar a rede {#_4-operate-the-network}

Use a configuração de cliente gerada:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

Pare a rede local gerada com:

```bash
bash ./localnet/stop.sh
```

## 5. Executar nós em hosts separados {#_5-run-peers-on-separate-hosts}

Uma rede local mantém todas as chaves em uma única máquina; portanto, use-a somente para desenvolvimento. Para hosts separados, execute `kagami node init` em cada um e `kagami network create` uma única vez. Nenhuma chave privada sai do seu host. Siga [Criar os primeiros validadores](/pt/guide/configure/peer-management.md#create-the-first-validators).

A primeira inicialização de uma nova rede precisa de uma flag adicional:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Não inclua a flag na unidade do systemd. Todas as inicializações posteriores usam apenas:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. Notas para produção {#_6-production-notes}

- Gere chaves privadas novas para produção e armazene-as fora do repositório.
- Dê a todos os nós o mesmo `network.toml` e o mesmo arquivo de gênesis assinado, para que concordem sobre os validadores e suas provas de posse.
- Execute `iroha3d --config <file> --check-config` antes de cada inicialização com um arquivo alterado.
- Deixe os registros de segurança do consenso (`kura-sumeragi-records` no diretório de estado) fora dos backups. Um registro antigo restaurado poderia permitir que um validador votasse duas vezes.
- Vincule os endereços de escuta a interfaces locais do host somente quando o nó não deva ser acessível a partir de outras máquinas.
- Use um proxy reverso ou um firewall para controlar a exposição do Torii, a autenticação básica, o TLS e a limitação de taxa de requisições.
- Não edite o gênesis nem a lista de validadores em um único nó. Eles são fixos durante toda a vida da rede.

Para o desenvolvimento local em contêineres, use o fluxo de trabalho com Docker Compose de [Iniciar o Iroha 3](../../get-started/launch-iroha.md).
