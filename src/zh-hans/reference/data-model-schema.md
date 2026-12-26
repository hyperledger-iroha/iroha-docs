---
translation_locale: zh-hans
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 数据模型 schema {#data-model-schema}

数据模型 schema 列出 Iroha 在交易、查询、事件和已存储状态中使用的每种类型。使用它为客户端生成类型，或比较两个构建。

## 获取完整的 schema {#get-the-full-schema}

Kagami 以 JSON 形式写入其自身构建的 schema：

```bash
kagami advanced schema > iroha-data-model-schema.json
```

从与集成目标节点相同的源代码修订版本构建 `kagami`，并将该文件与它所描述的构建保存在一起。仓库还以 [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json) 的形式包含此修订版本的文件。

该文件是一个 JSON 对象。每个键是一个类型名称，每个值描述该类型如何由其他类型构成。例如，查找包含 `Transfer` 的名称，然后输出其中一个定义：

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

添加 `--genesis-out <FILE>`，还可以写入创世清单的 schema。

## 检查正在运行的节点 {#check-a-running-node}

Torii 在 `GET /v1/schema` 提供摘要信息。其中包含每一类类型的数量，以及按字母顺序排列的前 64 个类型名称。它不包含类型定义。

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

数量不同，表明两个节点运行不同的数据模型。数量相同并不能证明模型相同，因此应使用匹配的源代码修订版本来确保这一点。

该路由是默认 `iroha3d` 构建的一部分。不含 `schema-endpoint` Cargo 功能的构建返回 `404`。

## 相关参考 {#related-references}

该 schema 描述的是类型，而不是 HTTP 路由。关于请求和响应，使用 [Torii API 控制台](./torii-api-console.md)。关于这些类型的二进制形式，参见 [Norito](./norito.md)。
