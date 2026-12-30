---
translation_locale: pt
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Tutoriais dos SDKs {#sdk-tutorials}

Estas páginas resumem os pontos de entrada de cliente do Iroha 3 fornecidos pelo workspace principal, incluindo os nomes canônicos dos pacotes, os caminhos de instalação e exemplos iniciais mínimos.

## Ordem recomendada {#recommended-order}

1. [Instalar o Iroha 3](/pt/get-started/install-iroha.md)
2. [Iniciar o Iroha 3](/pt/get-started/launch-iroha.md)
3. Escolha um SDK:
   - [Rust](/pt/guide/tutorials/rust.md)
   - [Python](/pt/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/pt/guide/tutorials/javascript.md)
   - [Kotlin, Android e Java](/pt/guide/tutorials/kotlin-java.md)
   - [Swift e iOS](/pt/guide/tutorials/swift.md)
   - [C# e .NET](/pt/guide/tutorials/csharp.md)
4. Consulte as [aplicações de exemplo](/pt/guide/tutorials/sample-apps.md) quando quiser uma referência de aplicação cliente completa.
5. Use a [autorização do Kaigi](/pt/guide/tutorials/kaigi.md) para integrar ações do ciclo de vida de reuniões vinculadas a provas com o estado autenticado do livro-razão.
6. Comece o [percurso pela linguagem Kotodama](/pt/guide/tutorials/kotodama.md) para escrever contratos e, depois, use os [pacotes do Musubi](/pt/guide/tutorials/musubi.md) para bibliotecas reutilizáveis de código-fonte Kotodama com dependências fixadas do registro na cadeia.

## Escolher um SDK {#choose-an-sdk}

Compile cada SDK a partir da mesma revisão do código-fonte do nó ao qual você se conecta.

| SDK | Pacote | Requisitos | Algoritmos de chave para assinatura |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | todos os que a compilação de `iroha` habilita |
| Python | `iroha-python` | Python 3.10 ou posterior | Ed25519 para transações cotadas; outros algoritmos por meio dos utilitários de criptografia |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | ML-DSA-65 por padrão, Ed25519 e outros |
| Kotlin e Java | `core-jvm`, `client-android` | nível de API do Java 8 ou API 24 do Android | ML-DSA-65, Ed25519 e outros |
| Swift | `IrohaSwift` | iOS 15 ou macOS 12, ferramentas do Swift 5.9 | ML-DSA-65 por padrão, Ed25519 e outros |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | somente Ed25519 |

Com exceção do crate Rust, todos os SDKs usam uma biblioteca nativa compilada a partir do código-fonte do Iroha para parte ou todo o trabalho com contas, codificação e assinatura. Cada página lista o que precisa dela.

## O exemplo compartilhado {#the-shared-example}

Todas as páginas de SDK usam o mesmo pequeno programa:

1. Conectar-se a um endpoint do Torii.
2. Ler o status do nó e os saldos de uma conta.
3. Transferir uma unidade de um ativo.
4. Aguardar até que a transação esteja `Applied`.
5. Confira se o novo destinatário tem `1 XOR`.

Uma transação indica a rede a que se destina; por isso, um cliente precisa de três valores além do endpoint: o ID da rede, uma chave privada e a conta que a chave controla. O ID da rede é o hash do bloco gênesis da rede. Ele não é o UUID `chain` da configuração do cliente.

### Executar a transferência {#run-the-transfer}

Primeiro, compile o SDK. Para JavaScript, use uma cópia limpa do repositório para que a compilação do componente nativo registre o código-fonte sem alterações. Se usar a CLI, pule o SDK.

Inicie a [rede gerada](/pt/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network). Salve o arquivo na raiz do repositório do Iroha.

[Baixar os projetos com o código-fonte](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Execute uma aba com Python 3.11 ou posterior. Cada execução envia `1 XOR` a um novo destinatário.

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

Confira as duas últimas linhas. Para verificar o saldo separadamente, substitua `<RECIPIENT>` pelo endereço exibido.

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### Preparar uma rede local {#prepare-a-local-network}

A configuração a seguir só é necessária para executar trechos de código individuais.

[Gere e inicie uma rede local](/pt/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network); depois, crie uma chave de destinatário e exporte os valores que os exemplos leem. O cliente gerado tem uma chave Ed25519 e um saldo de XOR já disponível:

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

`802620` marca uma chave privada Ed25519 na configuração, e `ed0120` marca uma chave pública Ed25519. Os 64 dígitos hexadecimais após cada prefixo são a chave bruta que os SDKs aceitam. O ativo é XOR, que também paga a taxa de rede nesta rede. Com a política de contas padrão, a transferência cria a conta do destinatário.

::: warning
Use somente chaves descartáveis em variáveis de ambiente. Uma aplicação de produção carrega sua chave de um keystore ou de um gerenciador de segredos.
:::

### O que significa "concluído" {#what-done-means}

Uma requisição HTTP aceita não é uma transação concluída. Todos os SDKs só informam sucesso depois que o estado global do nó mostra a transação como `Applied` em um bloco. `Rejected` e `Expired` são falhas definitivas.

Se a conexão cair depois do envio, o resultado será desconhecido. Guarde o hash da transação e consulte o status dela. Não monte nem envie uma segunda transação: ambas poderiam ser aplicadas.

## Exemplos {#samples}

O workspace upstream contém receitas em JavaScript, projetos de exemplo para Swift/iOS e Android e exemplos de console em C#.

- [Visão geral das aplicações de exemplo](/pt/guide/tutorials/sample-apps.md)
- [Autorização do Kaigi em uma aplicação JavaScript](/pt/guide/tutorials/kaigi.md)
- [Determinismo e aleatoriedade em Kotodama](/pt/guide/tutorials/randomness.md)

## Fonte da verdade {#source-of-truth}

Todas as páginas de SDK aqui são derivadas do workspace upstream atual:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (espelho em Java da interface Android voltada primeiro para Kotlin)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

Em caso de dúvida, prefira o README e os metadados do pacote nesses diretórios; eles descrevem a revisão do código-fonte que você está compilando.
