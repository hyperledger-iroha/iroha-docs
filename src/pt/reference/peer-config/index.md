---
translation_locale: pt
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Configurar o Iroha {#configuring-iroha}

A configuração local do nó é definida em arquivos TOML. Ela é diferente da configuração na cadeia, que é alterada por instruções [`SetParameter`](/pt/blockchain/instructions.md#setparameter). O comportamento de produção deve ser representado em um arquivo de configuração ou em um parâmetro na cadeia; variáveis de ambiente não servem para habilitar recursos.

Esta página mostra como escrever um arquivo de nó, dividi-lo em vários arquivos e conferir o resultado. Para uma introdução, consulte [Configurar um nó](/pt/guide/configure/overview.md).

Use o argumento [`--config`](../iroha3d-cli#arg-config) da CLI para especificar o caminho do arquivo de configuração.

Para ler as configurações que o nó em execução expõe aos clientes, assine [`GET /v1/configuration`](/pt/reference/torii-endpoints.md#operator-request-protocol) com uma chave de operador autorizada. Reinicie o nó depois de editar o arquivo TOML.

`kagami node init` grava um arquivo de nó funcional. O menor arquivo útil estende um arquivo compartilhado por todos os nós e adiciona os valores de um nó:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## Modelo {#template}

[Parâmetros de configuração](./params.md) explica as configurações comuns. [Todas as configurações do nó](./all-parameters.md) lista todas as configurações e informa o que acontece com as desconhecidas, as renomeadas e as removidas.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Compor arquivos de configuração {#composing-configuration-files}

Os arquivos de configuração TOML têm um campo adicional `extends`, que aponta para um ou mais outros arquivos TOML. Ele pode ser um único caminho ou vários caminhos:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

O Iroha lê recursivamente todos os arquivos especificados em `extends` e os compõe em camadas, em que as posteriores substituem as anteriores no nível dos parâmetros. Por exemplo, ao ler `config.toml`:

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

A configuração resultante terá `chain` de `a.toml`, `max_content_len` de `b.toml` e `torii.address` de `config.toml` (que substitui o de `b.toml`).

Estas regras também se aplicam:

- Um caminho em `extends` parte do diretório do arquivo que o contém.
- Quando você inicia o nó com `--config`, ele não lê valores de configuração das variáveis de ambiente.
- Uma lista é um único valor. Um arquivo posterior substitui a lista inteira.
- Um arquivo de nó pode carregar no máximo 64 arquivos, com até 32 níveis de profundidade. Os arquivos não podem fazer referência uns aos outros em círculo nem ser links simbólicos.

## Solução de problemas {#troubleshooting}

Verifique um arquivo sem iniciar o nó. O comando informa configurações ausentes, incorretas e desconhecidas:

```bash
iroha3d --config config.toml --check-config
```

Passe a flag [`--trace-config`](../iroha3d-cli#arg-trace-config) da CLI para ver um rastreamento de como a configuração é lida e analisada.
