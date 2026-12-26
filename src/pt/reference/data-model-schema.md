---
translation_locale: pt
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Esquema do modelo de dados {#data-model-schema}

O esquema do modelo de dados lista todos os tipos que o Iroha usa em transações, consultas, eventos e estado armazenado. Use-o para gerar tipos para um cliente ou para comparar duas compilações.

## Obter o esquema completo {#get-the-full-schema}

O Kagami grava o esquema da própria compilação como JSON:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

Compile `kagami` a partir da mesma revisão do código-fonte que o nó que a sua integração tem como alvo e mantenha o arquivo ao lado da compilação que ele descreve. O repositório também contém o arquivo desta revisão como [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json).

O arquivo é um único objeto JSON. Cada chave é um nome de tipo, e cada valor descreve como o tipo é formado a partir de outros tipos. Por exemplo, encontre os nomes que contêm `Transfer` e, em seguida, exiba uma definição:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

Adicione `--genesis-out <FILE>` para gravar também o esquema do manifesto de gênesis.

## Verificar um nó em execução {#check-a-running-node}

O Torii fornece um resumo em `GET /v1/schema`. Ele contém o número de tipos de cada categoria e os primeiros 64 nomes de tipo em ordem alfabética. Ele não contém definições de tipos.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

Contagens diferentes mostram que dois nós executam modelos de dados diferentes. Contagens iguais não provam que os modelos são os mesmos; para isso, use revisões correspondentes do código-fonte.

A rota faz parte da compilação padrão de `iroha3d`. Uma compilação sem o recurso do Cargo `schema-endpoint` retorna `404`.

## Referências relacionadas {#related-references}

O esquema descreve tipos, não rotas HTTP. Para requisições e respostas, use o [console da API do Torii](./torii-api-console.md). Para a forma binária desses tipos, consulte [Norito](./norito.md).
