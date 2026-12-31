---
translation_locale: pt
translation_source: /reference/peer-config/all-parameters.md
translation_source_hash: fb201380cb5aad8ff02301397409bb8124b8a790ce448095d0d03060f447e570
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Todas as configurações do nó {#all-node-settings}

Esta página lista todas as configurações que um nó `iroha3d` aceita. A lista é gerada a partir do código-fonte da configuração da revisão do Iroha que este site documenta, portanto também contém as configurações de que poucos nós precisam.

A maioria dos nós define apenas seus endereços e chaves. Se você vai escrever seu primeiro arquivo de nó, prefira começar por estas páginas:

- [Configurar o Iroha](./index.md) explica como escrever e combinar os arquivos.
- [Parâmetros de configuração](./params.md) explica as configurações comuns com exemplos.

## Como ler uma entrada {#read-an-entry}

| Parte | Significado |
| ----------- | --------------------------------------------------------------------------------- |
| Configuração | `torii.address` é a chave `address` na tabela `[torii]` |
| `[]` | O nome que vem antes é uma lista de tabelas. Escreva uma tabela `[[name]]` para cada entrada |
| Tipo | A natureza do valor. Quando o conjunto de valores é fixo, a coluna lista todos eles |
| Ambiente | Uma variável de ambiente para o valor. Um nó que você inicia com `--config` a ignora |

A coluna **Padrão** contém um valor ou uma destas palavras:

| Palavra | Significado |
| ---------- | --------------------------------------------------------------------------------------------- |
| `required` | Você deve definir a configuração. Dentro de uma tabela opcional, isso se aplica somente quando seu arquivo contém essa tabela |
| `none` | A configuração é opcional e não tem valor até que você a defina |
| `as below` | A tabela obtém seus valores padrão de suas próprias configurações, que vêm logo depois dela na lista |
| `derived` | O nó calcula o valor padrão, por exemplo a partir de outra configuração ou de uma constante do protocolo |

As descrições estão em inglês porque vêm do código-fonte.

## Encontrar uma configuração {#find-a-setting}

<ConfigReferenceTable />

Os mesmos dados estão disponíveis como arquivo para scripts: [`config-parameters.json`](https://docs.iroha.tech/config-parameters.json).

## Configurações fora desta lista {#settings-outside-this-list}

Três grupos de valores parecem configurações do nó, mas pertencem a outro lugar:

- **As regras que todos os validadores compartilham**, como o tempo de bloco e os limites de transação, são parâmetros na cadeia. Elas são definidas primeiro no [bloco gênesis](/pt/reference/genesis.md) e mudam por meio de [`SetParameter`](/pt/blockchain/instructions.md#setparameter).
- **As configurações do cliente** ficam em outro arquivo. Consulte [Configuração do cliente](/pt/guide/configure/client-configuration.md).
- **As opções de uma única inicialização**, como as de verificação e as de recuperação, são opções de linha de comando. Consulte a [`iroha3d` CLI](/pt/reference/iroha3d-cli.md).

## Configurações desconhecidas, renomeadas e removidas {#unknown-renamed-and-removed-settings}

O Iroha não ignora uma configuração que não conhece. Um nó com uma configuração assim não inicia, e o erro indica o nome da configuração:

```text
unknown parameter: `torii.adress`
```

A mesma regra se aplica quando uma versão renomeia ou remove uma configuração. O nome antigo deixa de funcionar nessa versão:

- Não há nenhum período em que os dois nomes funcionem.
- Não há alias para o nome antigo nem aviso antes da mudança.
- O nó nunca inicia deixando de fora uma parte da sua configuração.

Por isso, você vê a mudança ao verificar o arquivo, antes que o nó funcione com um comportamento diferente.

### Verificar os arquivos antes de uma atualização {#check-your-files-before-an-upgrade}

1. Instale o novo `iroha3d` ao lado do atual. Não substitua ainda o binário do nó em execução.
2. Verifique a configuração de cada nó com o novo binário:

   ```bash
   ./iroha3d-new --config config.toml --check-config
   ```

3. Para cada erro, procure a configuração na lista acima. Depois, corrija o nome ou remova a configuração.
4. Repita a verificação até que ela exiba `Ready`.
5. Execute [`--check-replay`](/pt/reference/iroha3d-cli.md#arg-check-replay) em um nó parado para confirmar que o novo binário reproduz os blocos dele.

Mantenha a configuração sob controle de versão. Assim, quando um nó não iniciar, você poderá ver qual configuração mudou.
