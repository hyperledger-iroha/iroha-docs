---
translation_locale: zh-hans
translation_source: /reference/naming.md
translation_source_hash: 1a648111770bb75b100a4935c879ed8eb3cfa794fcdf535743d5886d33895dfb
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 命名约定 {#naming-conventions}

账户、域、资产和其他对象使用相同的命名规则。本页列出名称中可以包含的字符，并说明如何将名称组合成别名和标识符。

## 名称规则 {#rules-for-a-name}

名称必须：

- 包含至少 1 字节、最多 255 字节的 UTF-8 文本
- 不包含空白字符、控制字符或改变文字方向的字符
- 不包含保留字符 `@`、`#` 和 `$`
- 已经采用 Unicode 组合形式 NFC。Iroha 拒绝 `e` 后接组合重音符的形式，接受单个字符 `é`。它不会替你转换文本。

名称区分大小写。

域标签和数据空间标签遵循互联网主机名规则，因此要求更严格。每个标签包含 1–63 个字符，使用小写，并且只能包含 ASCII 字母、数字和连字符。国际化名称须先转换为 `xn--` 形式。

## 分隔符 {#separators}

分隔符将多个名称连接成更长的标识符：

| 分隔符 | 用途 | 形式 | 示例 |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.` | 数据空间中的域 | `domain.dataspace` | `wonderland.universal` |
| `@` | 账户别名 | `name@dataspace` 或 `name@domain.dataspace` | `alice@wonderland.universal` |
| `#` | 资产定义别名 | `name#dataspace` 或 `name#domain.dataspace` | `usd#wonderland.universal` |
| `#` | 账户中某种资产的余额 | `definition#account`，数据空间余额还要加上 `#dataspace:<id>` | 参见[资产](/zh-hans/blockchain/assets.md) |
| `$` | NFT | `name$domain.dataspace` | `ticket$wonderland.universal` |
| `$` | 现实世界资产批次 | `hash$domain.dataspace` | 参见 [RWA](/zh-hans/blockchain/rwas.md) |
| `::` | 合约别名 | `name::dataspace` 或 `name::domain.dataspace` | `router::dex.universal` |

别名是指向某个对象的可读标签。标签可以改为指向另一个对象，但规范 ID 不能更改：

- 账户 ID 是 [I105 地址](./i105.md)，而不是名称。
- 资产定义 ID 是 Base58 字符串。

当付款或权限依赖于规范 ID 时，存储该规范 ID；每次接受他人提供的别名时，都要重新解析。

## 在 Taira 上试用 {#try-it-on-taira}

将公开的资产别名解析为其规范的资产定义 ID：

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

将其与资产定义列表进行比较：

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

如果 Taira 上没有使用该别名的资产，第一条命令会返回错误。从第二个列表中选择一个别名，然后重试。
