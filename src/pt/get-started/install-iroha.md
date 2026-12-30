---
translation_locale: pt
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Instalar o Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

Esta página descreve o fluxo atual de instalação da cadeia de ferramentas e dos binários do Iroha 3 usando o workspace upstream `hyperledger-iroha/iroha`.

Para uma instalação nativa, siga as instruções de Rust abaixo. Para executar quatro validadores com Docker, comece pelo guia [Iniciar o Iroha 3](/pt/get-started/launch-iroha.md#docker-kit).

## 1. Pré-requisitos {#_1-prerequisites}

Instale primeiro o seguinte:

- [rustup](https://www.rust-lang.org/tools/install), para que a cadeia de ferramentas fixada em `rust-toolchain.toml` (`1.99.1`) seja instalada automaticamente
- `git`
- opcionalmente, Docker com Compose v2 no Linux para a rede local em contêineres
- opcionalmente, Python 3.11 ou mais recente e [ripgrep](https://github.com/BurntSushi/ripgrep) para as verificações de contribuidores

## 2. Clonar o workspace {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

Execute `make doctor` no checkout para listar tudo o que falta, com o comando que instala cada item.

### Ambiente de desenvolvimento opcional com Nix {#optional-nix-development-shell}

Se usar Nix, abra o ambiente na raiz do repositório. O Fenix fornece a versão estável do Rust, que pode diferir da versão em `rust-toolchain.toml`. Este comando mantém `flake.lock` intacto, portanto as dependências sem versão fixa podem mudar entre execuções.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Para adicionar uma ferramenta, procure `devShells.default` em [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281). Em `nativeBuildInputs`, escreva `jq` em uma linha separada após `pkg-config`. Execute `exit`, abra o ambiente novamente e confira a versão com `jq --version`.

## 3. Compilar o workspace {#_3-build-the-workspace}

Compile juntos o daemon, o cliente de linha de comando e a ferramenta de rede e, em seguida, coloque-os no seu `PATH`:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

O `kagami` inicia e verifica o `iroha3d` que está ao lado dele; por isso, compile os dois a partir do mesmo checkout.

Para pacotes de contratos, compile também as ferramentas da Kotodama:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

Para obter binários otimizados, adicione `--release` e use `target/release`:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Os binários resultantes são gravados em `target/debug/` ou `target/release/`.

`cargo build --workspace` compila todos os crates e leva cerca de 20 minutos. Você só precisa dele quando trabalha no próprio Iroha.

## 4. Verificar as ferramentas instaladas {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
iroha tools version
```

Os binários que você usará normalmente são:

| Binário | Use-o para |
| --- | --- |
| `iroha3d` | executar um nó |
| `iroha3d_taira` | executar um validador da Taira com o layout de rede fixo dela |
| `iroha` | ler o livro-razão, enviar transações e consultar endpoints de operador |
| `kagami` | iniciar redes locais, implantar contratos e criar chaves e o gênesis |
| `musubi` | compilar, testar, implantar e chamar pacotes de contratos Kotodama |
| `koto` | verificar, compilar, testar e formatar arquivos-fonte Kotodama avulsos |

## 5. Alternativa com rede local e Docker (opcional) {#_5-optional-localnet-and-docker-path}

O Kagami cria redes locais que correspondem ao código do checkout:

- `kagami localnet up` inicia e gerencia para você uma rede de quatro validadores
- `kagami localnet generate` grava as configurações dos nós, o gênesis assinado, a configuração do cliente e os scripts de início e parada em um diretório que você escolhe
- `kagami docker` grava um arquivo do Docker Compose para um diretório gerado

Continue com [Iniciar o Iroha 3](/pt/get-started/launch-iroha.md).
