---
translation_locale: pt
translation_source: /blockchain/queries.md
translation_source_hash: 167157481c6e0b13b435a8e50a0c31e88f1980f3f9631de43f79325d2bcce9a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Consultas {#queries}

Os inscritos em eventos e os filtros podem acompanhar as mudanças no estado da blockchain. Use uma consulta quando precisar de uma visão direta do estado atual.

As consultas são pequenos objetos semelhantes a instruções. Envie uma a um nó Iroha para receber detalhes da visão atual que ele tem do estado mundial.

Há duas formas de ler:

| Forma | Use para | Como funciona |
| --------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Rotas de coleção | Listas em aplicações, painéis e scripts | JSON por rotas `/v1/...`, com filtros, ordenação e um cursor de página |
| Consultas assinadas ao livro-razão | Um objeto exato, ou um resultado tipado em Rust ou em um contrato inteligente | Uma consulta tipada como `FindAccountById`, assinada por uma conta |

Ambas leem o estado de um único nó após o último bloco que ele aplicou. Uma consulta nunca altera o livro-razão e não custa taxa.

Uma rede pode expor outras informações. As informações do estado mundial que podem ser consultadas são as únicas com disponibilidade garantida em toda rede Iroha.

Em cada implantação do Iroha, pode haver outras informações disponíveis. Por exemplo, a disponibilidade de dados de telemetria depende dos administradores da rede. Cabe inteiramente a eles decidir se querem alocar capacidade de processamento para acompanhar o trabalho em vez de usá-la para fazer o trabalho em si. Por outro lado, algumas funções são sempre obrigatórias, por exemplo o acesso ao saldo da sua conta.

Os resultados das consultas podem ser [ordenados](#sorting), [paginados](#pagination) e [filtrados](#filters) no próprio nó, tudo de uma vez.

O que uma consulta retorna depende da conta que a assina. Toda conta registrada pode ler seus próprios dados. Algumas consultas listam todo o livro-razão e precisam da permissão `CanReadAllLedgerData`. A [referência de consultas](/pt/reference/queries.md) mostra a regra de acesso de cada consulta.

## Experimentar na Taira {#try-it-on-taira}

A Taira expõe utilitários de consulta somente leitura em JSON para recursos comuns. Use-os para praticar a paginação e o tratamento de respostas antes de integrar um SDK:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/accounts?limit=3" \
  | jq '{ids: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/domains?limit=3" \
  | jq '{domains: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=3" \
  | jq '{assets: [.items[] | {id, name, total_quantity}], next_cursor}'
```

Para diagnósticos da aplicação, mantenha estas verificações rápidas separadas dos testes com transações assinadas. Uma falha em uma consulta somente leitura geralmente aponta para a disponibilidade do endpoint, o alcance da rede ou a compatibilidade da rota antes de apontar para a configuração do signatário.

## Criar uma consulta {#create-a-query}

Para ler uma lista, descreva-a com uma `ListQuery` e indique a coleção. Este exemplo lê as definições de ativos que pertencem à conta do cliente:

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;

let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

Para ler um objeto ou obter um valor tipado em Rust, envie uma consulta ao livro-razão. Uma consulta _singular_ retorna um valor, e uma consulta _iterável_ retorna vários:

```rust
let parameters = client.client().query_single(FindParameters)?;

for domain in client.client().query(FindDomains).execute()? {
    println!("{}", domain?.id());
}
```

Os outros SDKs oferecem as mesmas leituras de coleções; consulte os [guias por linguagem](/pt/guide/tutorials/index.md). Na linha de comando, use os subcomandos `list` e `get`, por exemplo `iroha ledger asset list`.

## Paginação {#pagination}

Uma rota de coleção retorna uma página por vez. `limit` define o tamanho da página. Se houver mais linhas, a resposta contém `next_cursor`. Envie-o de volta sem alterações, com o mesmo filtro e a mesma ordenação, para obter a próxima página. Pare somente quando `next_cursor` estiver ausente: uma página pode ser curta, ou até vazia, e ainda haver mais linhas depois dela. Em Rust, `client.list(...)` segue o cursor para você, e `client.list_page(...)` retorna uma única página.

A resposta não traz um total, a menos que você solicite `include_total`. A contagem lê todas as linhas correspondentes, portanto evite-a em coleções grandes.

Uma consulta iterável ao livro-razão retorna o resultado em lotes, de 100 itens cada por padrão. O iterador solicita o próximo lote quando precisa dele. Use `with_fetch_size` para alterar o tamanho do lote, até 10.000, e `with_pagination` para definir um deslocamento e um limite.

## Filtros {#filters}

Ao criar uma consulta, você pode usar um filtro para retornar apenas os resultados que correspondem ao filtro especificado.

Um filtro de coleção compara campos e combina as comparações com `and`, `or` e `not`. A forma textual se parece com uma cláusula `WHERE` de SQL e funciona no parâmetro `filter` de uma rota e na opção `--filter` da CLI:

```bash
curl -fsS -G "$TAIRA_ROOT/v1/assets/definitions" \
  --data-urlencode 'filter=name = "XOR"' \
  --data-urlencode 'limit=5' | jq '.items'
```

| Texto | Rust | Corresponde a |
| ------------------------------------ | ---------------------------------------- | ------------------------------ |
| `a = 1`, `a != 1` | `field("a").eq(1)`, `.ne(1)` | Igual, diferente |
| `a < 1`, `a <= 1`, `a > 1`, `a >= 1` | `.lt(1)`, `.lte(1)`, `.gt(1)`, `.gte(1)` | Valores menores ou maiores |
| `a in [1, 2]`, `a not in [1, 2]` | `.is_in([1, 2])`, `.not_in([1, 2])` | Um entre vários valores, ou nenhum deles |
| `a is null`, `a is not null` | `.is_null()`, `.is_not_null()` | Valores ausentes ou presentes |
| `exists(a)` | `.exists()` | Objetos que têm o campo |

Use `metadata.<key>` para filtrar por um valor de [metadados](/pt/blockchain/metadata.md).

Uma consulta iterável ao livro-razão aceita um predicado tipado com `filter` ou `filter_with`.

## Ordenação {#sorting}

Uma rota de coleção ordena pelos campos que ela aceita. Adicione várias chaves para resolver empates e coloque `-` antes de uma chave para ordem decrescente, por exemplo `sort=-quantity,id`. As coleções de histórico, como as de transações, sempre retornam primeiro a linha mais recente e não aceitam uma ordenação.

Uma consulta iterável ao livro-razão ordena por uma única chave de [metadados](/pt/blockchain/metadata.md). Um uso típico é uma conta com uma entrada de metadados `registered-on`, que permite listar as contas na ordem de registro. Use `with_sorting(Sorting::by_metadata_key(key))`.

## Referência {#reference}

Consulte a [lista de consultas existentes](/pt/reference/queries.md) para obter informações detalhadas sobre elas.
