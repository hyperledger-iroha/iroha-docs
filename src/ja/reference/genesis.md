---
translation_locale: ja
translation_source: /reference/genesis.md
translation_source_hash: fb7cbad1e213e189266d3ed34a21fe60677d1c10c9b892cb3d985044b1e48d61
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# ジェネシスリファレンス {#genesis-reference}

現在の Iroha 3 のワークフローでは、ネットワークの起動時に適用される最初のトランザクションとパラメーターを、`genesis.json` マニフェストに記述します。

ピアに配布される署名済みのアーティファクトは、`kagami genesis sign` が生成する、Norito でエンコードされた `.nrt` ファイルです。

このページでは、マニフェストのフィールドを一覧表示し、ジェネシスブロックを手動で生成、署名、配布する方法を示します。開発ネットワークでは、`kagami localnet up` がこれらをすべて自動で行います。別々のマシンにあるバリデーターでは、[ジェネシスガイド](/ja/guide/configure/genesis.md)の説明に従って、`kagami node init` と `kagami network create` を使用してください。

## 主なフィールド {#main-fields}

ジェネシスマニフェストでは、次の項目を定義できます：

- `chain`：チェーン識別子
- `chain_discriminant`：マニフェスト内のアカウント ID に使う [I105 ネットワークプレフィックス](/ja/reference/i105.md)
- `executor`：エグゼキューターのアップグレード用バイトコードのパス（省略可能）
- `ivm_dir`：トリガーとアップグレードで使用する IVM ライブラリ
- `consensus_mode`：ネットワークが使用するコンセンサスモード。`Permissioned` または `Npos`
- `wire_protocol_version`：コンセンサスプロトコルのバージョン。値は `1`
- `consensus_fingerprint`：コンセンサスパラメーターのフィンガープリント（任意）
- `sumeragi_context`：データ可用性のレイアウトやポリシーハッシュなど、すべてのノードが共有する必要のあるコンセンサス設定
- `transactions`：順序付きのパラメーター更新、命令、トリガー、トポロジー
- `crypto_admission_policy`：アカウントが使用できる署名アルゴリズム。このフィールドは必須です。

`transactions` のトポロジーのエントリでは、ピア ID と PoPs を組にして指定します：

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

PoP（所有証明）は、ピアが自身のバリデーター ID の秘密鍵を保持していることを示します。マニフェストの編集中は欠けていてもかまいませんが、署名する前には必ず含まれている必要があります。トポロジーには、ちょうど `3f + 1` 個のバリデーターが必要で、その数は 4 から 31 までです。

## マニフェストを生成する {#generate-a-manifest}

Kagami を使ってテンプレートを生成します：

```bash
cargo run -p iroha_kagami -- genesis generate \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

ポリシーに含めるアルゴリズムごとに `--allowed-signing` を繰り返し指定してください。指定しなかったものを Kagami が追加することはありません。`iroha3-dev`、`iroha3-taira`、または `iroha3-nexus` を指定して `--profile` を使用すると、既知のネットワークのチェーン ID、ブロックのタイミング、コンセンサスモードを選択できます。

公開されている SORA Nexus データスペースでは、想定されるコンセンサスモードは `npos` です。その他の Iroha 3 のデプロイ環境では、対象のプロファイルに応じて許可型または NPoS を使用できます。

## マニフェストに署名する {#sign-the-manifest}

JSON を編集して検証した後、署名して、デプロイ可能な `.nrt` ブロックを作成します：

```bash
cargo run -p iroha_kagami -- genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` は、マニフェストからジェネシスの公開鍵を読み取り、所有者が保持する単一リンクの通常ファイルにある秘密鍵を使って、デプロイ可能な署名済みブロックを生成します。このファイルには、正規の秘密鍵の multihash が 1 つと、それに続く改行が含まれている必要があります。Kagami は、シンボリックリンクと、`0600` 以外のモードを拒否します。コマンドラインでは、生の秘密鍵は受け付けられません。生成されたファイルを、ピアの設定から参照してください。

`genesis.expected_hash` には、ネットワーク ID、つまり署名済みジェネシスブロックの検査済みハッシュが含まれます。ノードの運用者とクライアントの利用者に、信頼できる経路で送付してください。これにより、受け取った人はそれぞれ、ジェネシスブロックが目的のネットワークのものであることを確認できます。

## `iroha3d` を設定する {#configure-iroha3d}

デーモンに署名済みジェネシスブロックを指定します：

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

ノードに署名済みファイルがある場合でも、期待されるハッシュは必須です。`expected_hash_file` または `expected_hash` のいずれかを設定してください。クライアントは、同じファイルを `network_id_file` として使用します。

## 関連ツール {#related-tools}

| コマンド | 用途 |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | マニフェストを検査し、無効な識別子を報告する |
| `kagami genesis validate-prepared` | マニフェスト、署名済みブロック、署名者、ネットワーク ID が対応していることを検査する |
| `kagami genesis normalize` | マニフェストを展開し、最終的な順序のトランザクションを表示する |
| `kagami genesis embed-pop` | マニフェストに所有証明を追加する |
| `kagami genesis materialize` | NPoS バリデーターがステークする資産を指定して、ソーステンプレートを完成させる |
| `kagami verify` | 名前付きプロファイルに照らしてマニフェストを検査する |
| `kagami localnet generate` | 署名済みジェネシスを含む完全なローカルバンドルを生成する |
| `cargo xtask kagami-profiles` | 名前付きプロファイルのバンドルを生成する |

生成器の実装とコマンドの詳細については、[Kagami README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami/README.md) を参照してください。
