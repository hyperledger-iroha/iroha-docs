---
translation_locale: pt
translation_source: /reference/binaries.md
translation_source_hash: c2ff6d525d800bb1629c709f2272a374e0a5fc79222479c0cf7c89c2a8fc5d72
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Trabalhando com Binários Iroha {#working-with-iroha-binaries}

O fluxo de trabalho do operador Iroha 3 gira em torno de quatro binários principais:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/irohad) para executar um daemon de par de rede
- `iroha3d_taira` para o inicializador do validador canônico Taira
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli) para CLI e comandos do operador
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_kagami) para chaves, gênese de blockchain, redes locais e perfis

## Construir a partir do código-fonte {#build-from-source}

A partir da raiz do espaço de trabalho upstream:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Os binários de lançamento estão então disponíveis em `target/release/`.

Para inspecionar a superfície do comando:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Executar Diretamente do Repositório {#run-directly-from-the-repository}

Se você não quiser instalar nada globalmente, use `cargo run`:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker Imagem {#docker-image}

Siga o guia [Iniciar Iroha 3](/pt/get-started/launch-iroha.md) para compilar e executar quatro validadores no Docker com binários da mesma revisão.

## Qual binário devo usar? {#which-binary-should-i-use}

- Use `iroha3d` quando estiver iniciando ou operando pares de rede fora da versão pública do validador Taira.
- Use `iroha3d_taira --sora` apenas para uma implantação de validador Taira canônica; ele aplica o perfil de cadeia, armazenamento e assinante de tempo de execução de Taira.
- Use `iroha` quando você precisar consultar o livro-razão da blockchain, enviar transações ou inspecionar os endpoints do operador API.
- Use `kagami` quando precisar de chaves, manifestos de gênese, pacotes de perfil ou ativos da rede local.
