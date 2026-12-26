---
translation_locale: ja
translation_source: /reference/naming.md
translation_source_hash: 1a648111770bb75b100a4935c879ed8eb3cfa794fcdf535743d5886d33895dfb
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# 命名規則 {#naming-conventions}

アカウント、ドメイン、資産、その他のオブジェクトの名前には、同じルールが適用されます。このページでは、名前に使用できる文字を一覧で示し、名前を組み合わせてエイリアスと識別子を作る方法を説明します。

## 名前のルール {#rules-for-a-name}

名前は次の条件を満たす必要があります：

- UTF-8 で 1 バイト以上 255 バイト以下である
- 空白、制御文字、テキストの方向を変える文字を含まない
- 予約文字 `@`、`#`、`$` を含まない
- あらかじめ Unicode の合成済み形式である NFC になっている。Iroha は、`e` の後に結合アクセント記号が続く表記を拒否し、単一の文字 `é` を受け付けます。テキストの変換は行いません。

名前では大文字と小文字が区別されます。

ドメインとデータスペースのラベルは、インターネットのホスト名の規則に従うため、より厳しいルールが適用されます。各ラベルは 1 ～ 63 文字で、小文字を使い、ASCII の英字、数字、ハイフンだけで構成します。国際化された名前は、先に `xn--` 形式に変換してください。

## 区切り文字 {#separators}

区切り文字は、名前をつなげて長い識別子を作ります：

| 区切り文字 | 用途 | 形式 | 例 |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.` | データスペース内のドメイン | `domain.dataspace` | `wonderland.universal` |
| `@` | アカウントエイリアス | `name@dataspace` または `name@domain.dataspace` | `alice@wonderland.universal` |
| `#` | 資産定義エイリアス | `name#dataspace` または `name#domain.dataspace` | `usd#wonderland.universal` |
| `#` | アカウントが保有する 1 つの資産の残高 | `definition#account`。データスペース残高では `#dataspace:<id>` を追加 | [資産](/ja/blockchain/assets.md)を参照 |
| `$` | NFT | `name$domain.dataspace` | `ticket$wonderland.universal` |
| `$` | 現実資産のロット | `hash$domain.dataspace` | [RWA](/ja/blockchain/rwas.md) を参照 |
| `::` | コントラクトエイリアス | `name::dataspace` または `name::domain.dataspace` | `router::dex.universal` |

エイリアスは、オブジェクトを指す読みやすいラベルです。ラベルは別のオブジェクトに移せますが、正規の ID は変更できません：

- アカウント ID は [I105 アドレス](./i105.md)であり、名前ではありません。
- 資産定義 ID は Base58 文字列です。

支払いや権限が特定のオブジェクトに依存する場合は、正規の ID を保存してください。また、人からエイリアスを受け取るたびに、改めて解決してください。

## Taira で試す {#try-it-on-taira}

公開されている資産エイリアスを、正規の資産定義 ID に解決します：

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

その結果を資産定義の一覧と比較します：

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

そのエイリアスを持つ資産が Taira にない場合、最初のコマンドはエラーを返します。2 番目の一覧からエイリアスを選び、もう一度実行してください。
