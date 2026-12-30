---
translation_locale: pt
translation_source: /guide/configure/overview.md
translation_source_hash: a0b362d6777817600becd59b9a5d10e420781a5d375b1dfede2e7c0f4f68b20f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Configuração e gerenciamento {#configuration-and-management}

A configuração do Iroha tem três camadas autoritativas:

- o **gênesis assinado**, que fixa a identidade da cadeia, os primeiros validadores e as configurações de consenso que todos os nós devem compartilhar
- **configuração local do nó e do cliente**, armazenada em arquivos TOML e lida na inicialização do processo
- **configuração na cadeia**, alterada por transações por meio de [`SetParameter`](/pt/blockchain/instructions.md#setparameter)

Use a configuração local para a identidade do nó, os endereços, os logs, o armazenamento e as chaves de assinatura do cliente. Use a configuração na cadeia para valores sobre os quais a rede deve chegar a um acordo e que devem ser reexecutados de forma determinística.

O comportamento em produção deve vir dessas camadas de configuração. `iroha3d` não lê valores de configuração de variáveis de ambiente quando você passa `--config`. Os programas clientes aceitam algumas [substituições por variáveis de ambiente](/pt/guide/configure/client-configuration.md#environment-overrides).

## O que colocar no arquivo do nó {#what-goes-in-a-node-file}

Um arquivo do nó precisa apenas dos valores que diferem entre os nós. `kagami node init` grava um arquivo completo:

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

- `extends` carrega primeiro outro arquivo TOML. Os valores do arquivo atual prevalecem.
- `data_dir` é o diretório do nó. As chaves privadas são lidas de `<data_dir>/secrets/`, e o estado do livro-razão é armazenado em `<data_dir>/state/`.
- `network.toml` é o mesmo arquivo em todos os nós. `kagami network create` o grava com o ID da cadeia, a lista de validadores, as configurações do gênesis e todas as configurações que o gênesis assinado fixa.

Todo o restante tem um valor padrão. Chaves desconhecidas são rejeitadas, portanto uma configuração com erro de grafia impede o nó de iniciar em vez de ser ignorada.

<FlowScene name="configLayers">

1. O nó parte dos padrões incorporados em `iroha3d`.
2. `network.toml` adiciona os valores que todos os nós compartilham.
3. `config.toml` adiciona os valores deste nó e prevalece sobre os dois.
4. O nó compara o resultado com o gênesis assinado.
5. Se os dois coincidirem, o nó inicia. Caso contrário, ele se recusa a iniciar e indica a diferença.

</FlowScene>

## Configurações fixadas pelo gênesis {#settings-fixed-by-genesis}

O gênesis assinado fixa `chain` e as configurações de consenso das seções `nexus`, `gov` e `oracle`. Se o arquivo de um nó definir uma delas com um valor diferente, o nó se recusa a iniciar. A cadência de blocos e o modo de consenso também vêm do gênesis; não há configuração do nó para nenhum dos dois.

Verifique um arquivo antes de iniciar o nó:

```bash
iroha3d --config node/config.toml --check-config
```

Quando `nexus-amx-context.v1.bin` está ao lado do arquivo de gênesis assinado, o relatório indica cada campo `nexus` que difere e mostra os dois valores:

```text
nexus.fusion.exit_teu: signed genesis 50000000, this node 6000
```

## Alterar configurações {#changing-settings}

| Para alterar | Faça isto |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Endereços, armazenamento, logs, filas | Edite o arquivo do nó, execute `--check-config` e reinicie esse nó |
| Parâmetros na cadeia | Envie [`SetParameter`](/pt/blockchain/instructions.md#setparameter) de uma conta com `CanSetParameters` |
| ID da cadeia, validadores do gênesis, cadência de blocos | Crie uma nova rede com um novo gênesis assinado |

Os principais pontos de partida da configuração são:

- [Gênesis](/pt/guide/configure/genesis.md)
- [Configuração do cliente](/pt/guide/configure/client-configuration.md)
- [Chaves para a implantação da rede](/pt/guide/configure/keys-for-network-deployment.md)
- [Gerenciamento de nós](/pt/guide/configure/peer-management.md)
- [Executar em bare metal](/pt/guide/advanced/running-iroha-on-bare-metal.md)
- [Referência da configuração do nó](/pt/reference/peer-config/index.md)
