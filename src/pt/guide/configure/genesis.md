---
translation_locale: pt
translation_source: /guide/configure/genesis.md
translation_source_hash: 1734b399bf8a913716168f6b88b3e2976190488ed2cdce247b7ce89a6f9a1ec0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# Gênesis {#genesis}

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

O gênesis define o estado inicial da cadeia. A fonte editável é um manifesto JSON, e um nó do Iroha 3 consome um arquivo Norito assinado. O hash do bloco desse arquivo assinado é o ID da rede, portanto duas redes com arquivos de gênesis diferentes são redes diferentes, mesmo que usem o mesmo ID de cadeia.

::: details Modelo de origem da gênese padrão (defaults/genesis.template.json)

<<< @/snippets/genesis.json

:::

## Arquivos {#files}

O repositório upstream fornece um modelo de origem incompleto em `defaults/genesis.template.json`. Um arquivo `.template.json` não pode ser validado, assinado nem usado por um nó. As redes geradas pelo Kagami gravam um manifesto completo e o arquivo assinado no diretório de saída:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Tanto `kagami localnet generate` quanto `kagami network create` gravam estes arquivos:

| Arquivo | Conteúdo | Quem precisa dele |
| -------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `genesis.json` | Manifesto editável | A pessoa que cria a rede |
| `genesis.signed.nrt` | Bloco gênesis assinado | Todos os nós |
| `genesis.expected_hash` | ID da rede, em uma linha | Todos os nós e todos os clientes |
| `genesis.public_key` | Chave que verifica a assinatura do gênesis | Todos os nós, por meio de `[genesis]` |
| `nexus-amx-context.v1.bin` | Configurações do SORA Nexus cobertas pela assinatura | Todos os nós, para mensagens de erro legíveis |
| `genesis.private_key` | Chave de assinatura, em `secrets/` no caso de `network create` | Ninguém além do criador; mantenha-a offline |

O `README.md` gerado nesse diretório registra os arquivos exatos e os comandos de inicialização do perfil selecionado.

## Configuração do nó {#peer-configuration}

Os nós apontam para o arquivo de gênesis assinado na seção `[genesis]`. Em uma rede criada com `kagami network create`, essa seção fica no `network.toml` compartilhado:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "GENESIS_PUBLIC_KEY"
expected_hash_file = "genesis.expected_hash"
```

Use `expected_hash = "hash:..."` para escrever o valor no próprio arquivo. Um nó que tenha o arquivo de gênesis errado se recusa a iniciar.

Todos os nós da rede devem concordar quanto ao arquivo de gênesis assinado, ao hash esperado dele e à chave pública do gênesis.

## O que o gênesis fixa {#what-genesis-fixes}

O gênesis é executado uma única vez, como bloco 1. Ele contém:

- o ID da cadeia e o modo de consenso, `permissioned` ou `npos`
- os primeiros validadores, com uma prova de posse para cada chave
- a cadência de blocos, que não pode mudar depois
- as primeiras contas, ativos, permissões e parâmetros na cadeia
- um compromisso com as configurações de consenso das seções `nexus`, `gov` e `oracle` da configuração de cada nó

A lista de validadores deve conter exatamente `3f + 1` nós, de 4 a 31. Consulte [Configuração e gerenciamento](/pt/guide/configure/overview.md) para saber como um nó verifica seu próprio arquivo com base no gênesis assinado.

## Assinar o gênesis {#signing-genesis}

Se você editar um manifesto manualmente, valide-o e assine-o antes de iniciar os nós:

```bash
mkdir ./signed
kagami genesis validate ./genesis.json
kagami genesis sign ./genesis.json \
  --private-key-file "$GENESIS_PRIVATE_KEY_FILE" \
  --config ./peer0.toml \
  --out-file ./signed/genesis.signed.nrt \
  --expected-hash-out ./signed/genesis.expected_hash \
  --nexus-context-output ./signed/nexus-amx-context.v1.bin
```

`--config` indica o arquivo do nó de um validador, acessível apenas ao proprietário. Passe-o para que a assinatura cubra as configurações que seus nós usam. O arquivo não deve usar `extends`. Grave em um diretório novo, porque o Kagami se recusa a substituir um `genesis.expected_hash` que contenha um ID diferente. Copie os três arquivos de saída para todos os nós e forneça `genesis.expected_hash` aos clientes. Cada assinatura contém um horário de criação, portanto assinar o mesmo manifesto novamente cria um novo ID de rede.

`GENESIS_PRIVATE_KEY_FILE` deve ser um arquivo regular com um único link e modo `0600`, pertencente ao proprietário, que contenha um multihash canônico de chave privada e uma quebra de linha final. O Kagami rejeita links simbólicos e nunca aceita uma chave privada bruta do gênesis na linha de comando.

Nos dois modos de consenso, o manifesto deve listar os validadores com uma prova de posse para cada chave. `kagami localnet generate` e `kagami network create` cuidam desses detalhes automaticamente.

## Confirmar novamente o gênesis {#recommitting-genesis}

Um nó só confirma o gênesis quando seu armazenamento está vazio. Para testar um novo gênesis, pare os nós e gere uma nova rede local em um diretório novo. Não exclua apenas o diretório de estado: um validador gerado só pode declarar uma vez que sua chave é nova e, depois disso, se recusa a iniciar com um histórico vazio.

Você não pode substituir o gênesis de uma rede em execução. Um gênesis assinado diferente é uma rede diferente, e seus nós rejeitam os blocos e as conexões da rede antiga.
