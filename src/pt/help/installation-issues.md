---
translation_locale: pt
translation_source: /help/installation-issues.md
translation_source_hash: d03c946f5724f33e70fd1d856b5c1abc22d2273ca50895729a1a5527b11b0527
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Solução de problemas de instalação {#troubleshooting-installation-issues}

## Verificações rápidas {#quick-checks}

A maioria das falhas de instalação tem uma destas quatro origens:

- um toolchain Rust mais antigo do que a versão fixada pelo workspace upstream
- `cargo` ou `rustc` que são resolvidos para uma instalação diferente da de `rustup`
- falta de ferramentas de compilação do sistema, como um compilador C, `pkg-config` ou CMake
- trechos de código gerados ou artefatos de compilação locais que ficaram desatualizados após uma troca de revisão do código-fonte

No checkout do código-fonte do Iroha, comece com:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

Verifique se `cargo metadata` retorna o espaço de trabalho em JSON.

## Solução de problemas do toolchain Rust {#troubleshooting-rust-toolchain}

Às vezes, as coisas não saem como planejado, principalmente se você já tinha `rust` no sistema há algum tempo, mas não o atualizou. Um problema semelhante pode ocorrer em Python: o XKCD tem um exemplo famoso de como isso pode ficar:

<div class="flex justify-center">

![Tirinha sobre a solução de problemas de ambientes Python](/img/install-troubles.png)

</div>

### Verificar a versão do Rust {#check-rust-version}

O workspace fixa o Rust 1.99.1 em `rust-toolchain.toml`. Execute estes comandos no diretório do código-fonte do Iroha para instalar e verificar essa versão.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

Se outra versão estiver ativa, verifique `RUSTUP_TOOLCHAIN` e a saída de `rustup override list`.

## Solução de problemas do toolchain Python {#troubleshooting-python-toolchain}

Ao instalar o pacote Python Wheel com pip durante a [configuração do cliente Python](/pt/guide/tutorials/python.md), você pode encontrar um erro como: `iroha_python-*.whl is not a supported wheel on this platform`.

Este erro significa que o wheel não é adequado ao seu sistema ou que o pip é antigo demais para reconhecê-lo. Verifique se você tem o Python 3.10 ou posterior e se o wheel foi compilado para o seu sistema operacional e tipo de CPU. Se você copiou o wheel de outra máquina, compile-o novamente nesta.

Se ambos corresponderem, atualize o `pip` no ambiente virtual ativo.

```bash
python -m pip install --upgrade pip
```

Se o problema persistir, [entre em contato conosco](/pt/help/) e informe as saídas.

```bash
python --version
python -m pip --version
```
