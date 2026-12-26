---
translation_locale: pt
translation_source: /reference/binaries.md
translation_source_hash: b27960bfc83d7cfc8bfb834979ff35da9bbcb6a99b883613fa71bb60eaa3aac9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Trabalhar com os binários do Iroha {#working-with-iroha-binaries}

Esta página explica o que cada programa do Iroha faz e como compilá-lo e executá-lo.

O fluxo de trabalho do operador do Iroha 3 gira em torno de quatro binários principais:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/irohad) para executar o daemon de um nó
- `iroha3d_taira` para o inicializador canônico de validadores da Taira
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli) para a CLI e os comandos de operador
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami) para chaves, gênesis, redes locais e perfis

O repositório também contém ferramentas para tarefas específicas:

| Binário | Finalidade |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | Gerenciar [pacotes Kotodama](/pt/guide/tutorials/musubi.md) |
| `koto` | Compilar e testar contratos Kotodama e oferecer suporte à linguagem em editores |
| `iroha_monitor` | Observar vários nós em um terminal |
| `izanami` | Executar [testes de caos](/pt/guide/advanced/chaos-testing.md) em uma rede de nós de teste |

## Compilar a partir do código-fonte {#build-from-source}

Na raiz do workspace upstream:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Os binários de release ficam então disponíveis em `target/release/`.

Compile `kagami` e `iroha3d` a partir do mesmo checkout. `kagami localnet up` executa o binário `iroha3d` que está ao lado dele e recusa um que venha de um código-fonte diferente.

Para inspecionar os comandos disponíveis:

```bash
./target/release/iroha3d --help
./target/release/iroha3d_taira --help
./target/release/iroha --help
./target/release/kagami --help
```

## Executar diretamente do repositório {#run-directly-from-the-repository}

Se você não quiser instalar nada globalmente, use `cargo run`:

```bash
cargo run -p irohad --bin iroha3d -- --help
cargo run -p irohad --bin iroha3d_taira -- --help
cargo run -p iroha_cli --bin iroha -- --help
cargo run -p iroha_kagami --bin kagami -- --help
```

## Imagem Docker {#docker-image}

O workspace upstream usa `kagami localnet generate` e `kagami docker` para gerar arquivos do Docker Compose que correspondem ao código do checkout. A imagem deve ser compilada a partir da mesma revisão do Git que o Kagami. Compile uma com uma tag local:

```bash
docker build -t hyperledger/iroha:dev .
```

Execute a CLI em um contêiner:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Execute o Kagami em um contêiner:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Para iniciar nós, gere primeiro uma rede local e um arquivo do Compose:

```bash
cargo run -p iroha_kagami --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run -p iroha_kagami --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Os arquivos em `./localnet` contêm chaves privadas. O ID de usuário que executa o daemon no contêiner deve ser proprietário dos diretórios dos nós. No Linux, `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` prepara um projeto com a propriedade correta.

Se você não precisar de contêineres, `kagami localnet up` inicia e gerencia diretamente uma rede de quatro validadores.

## Qual binário devo usar? {#which-binary-should-i-use}

- Use `iroha3d` ao iniciar ou operar nós fora da versão pública de validadores da Taira.
- Use `iroha3d_taira --sora` somente para uma implantação canônica de validador da Taira; ele impõe o perfil de cadeia, de armazenamento e de signatário do ambiente de execução da Taira. É executado somente em sistemas Unix.
- Use `iroha` quando precisar consultar o livro-razão, enviar transações ou inspecionar endpoints de operador.
- Use `kagami` quando precisar de chaves, manifestos de gênesis, pacotes de perfis ou arquivos de rede local.
