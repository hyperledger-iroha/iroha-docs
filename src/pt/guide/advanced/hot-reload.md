---
translation_locale: pt
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Recarregar o Iroha a quente em um contêiner Docker {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

Use a recarga a quente somente para depuração local. No desenvolvimento local normal, prefira recompilar a imagem ou reiniciar a stack do Docker Compose gerada a partir de um pacote novo do Kagami.

Siga o guia [Iniciar Iroha 3](/pt/get-started/launch-iroha.md#docker-kit) para compilar e executar quatro validadores no Docker com binários da mesma revisão.

## Substituir o binário do nó {#replace-the-peer-binary}

Compile um binário do daemon para Linux a partir do workspace upstream. O alvo deve corresponder ao tipo de CPU e à biblioteca C da imagem, por exemplo:

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

Copie-o para o contêiner de um nó em execução e depois reinicie esse contêiner:

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

Todos os nós devem executar a mesma revisão do Iroha. Nós com um protocolo ou uma política de execução diferente se recusam a se conectar entre si.

Use `docker ps` para confirmar o nome do contêiner. Na stack gerada, os contêineres dos nós são definidos por `./docker-compose.yml`.

## Confirmar novamente o gênesis em uma rede descartável {#recommit-genesis-in-a-disposable-network}

Um nó só confirma o gênesis quando seu armazenamento está vazio. Em uma rede Docker descartável, pare a stack, apague o pacote antigo com seu estado, gere um novo pacote e inicie novamente:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Isso apaga o livro-razão da rede antiga. Mantenha o arquivo do Compose fora do diretório do pacote, como mostrado. `kagami docker` aceita somente validadores BLS-normal, que são o padrão de `localnet generate`.

Não substitua o gênesis em uma rede cujo estado precisa ser preservado.

## Usar uma configuração personalizada {#use-custom-configuration}

A configuração do nó usa TOML. O pacote gerado tem um arquivo por nó, de `peer0.toml` a `peer3.toml`. O arquivo do Compose incorpora cada um deles, junto com seu hash, e monta as chaves e o estado do nó a partir de `./localnet/nodes/`.

Para alterar uma configuração, edite o arquivo do nó em `./localnet`, execute `kagami docker` novamente com `--force` e reinicie a stack. Não edite a cópia dentro de um contêiner. Mantenha juntos os arquivos gerados: um nó recusa uma configuração que não corresponda ao seu gênesis assinado.
