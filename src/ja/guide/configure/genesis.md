---
translation_locale: ja
translation_source: /guide/configure/genesis.md
translation_source_hash: 1734b399bf8a913716168f6b88b3e2976190488ed2cdce247b7ce89a6f9a1ec0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# ジェネシス {#genesis}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

ジェネシスは、チェーンの初期状態を定義します。編集可能なソースは JSON マニフェストで、Iroha 3 のノードが使うのは署名済みの Norito ファイルです。その署名済みファイルに含まれるブロックのハッシュがネットワーク ID になります。そのため、ジェネシスファイルが異なる 2 つのネットワークは、同じチェーン ID を使っていても別のネットワークです。

::: details デフォルトのジェネシスソーステンプレート (defaults/genesis.template.json)

<<< @/snippets/genesis.json

:::

## ファイル {#files}

上流のリポジトリには、不完全なソーステンプレートが `defaults/genesis.template.json` として含まれています。`.template.json` ファイルは、検証も署名もできず、ノードで使うこともできません。Kagami で生成したネットワークでは、完全なマニフェストと署名済みファイルが出力ディレクトリに書き込まれます：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

`kagami localnet generate` と `kagami network create` は、どちらも次のファイルを書き込みます：

| ファイル | 内容 | 必要とする人やノード |
| -------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `genesis.json` | 編集可能なマニフェスト | ネットワークを作成する人 |
| `genesis.signed.nrt` | 署名済みのジェネシスブロック | すべてのノード |
| `genesis.expected_hash` | 1 行に書かれたネットワーク ID | すべてのノードとすべてのクライアント |
| `genesis.public_key` | ジェネシスの署名を検証する鍵 | すべてのノード（`[genesis]` で指定） |
| `nexus-amx-context.v1.bin` | 署名の対象に含まれる SORA Nexus の設定 | すべてのノード（エラーメッセージを読みやすくするため） |
| `genesis.private_key` | 署名鍵。`network create` の場合は `secrets/` に置かれる | 作成者のみ。オフラインで保管してください。 |

そのディレクトリに生成された `README.md` には、選択したプロファイルの正確なファイルと起動コマンドが記録されています。

## ピアの設定 {#peer-configuration}

ピアは、`[genesis]` セクションで署名済みジェネシスファイルを指定します。`kagami network create` で作成したネットワークの場合、このセクションは共有の `network.toml` にあります：

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "GENESIS_PUBLIC_KEY"
expected_hash_file = "genesis.expected_hash"
```

ファイル自体に値を書き込むには、`expected_hash = "hash:..."` を使います。誤ったジェネシスファイルを持つノードは、起動を拒否します。

ネットワーク内のすべてのピアで、署名済みジェネシスファイル、その想定ハッシュ、ジェネシスの公開鍵が一致している必要があります。

## ジェネシスで固定されるもの {#what-genesis-fixes}

ジェネシスは、ブロック 1 として 1 回だけ実行されます。次のものが含まれます：

- チェーン ID と、コンセンサスモード（`permissioned` または `npos`）
- 最初のバリデーターと、各鍵の所有証明
- ブロック間隔（後から変更できない）
- 最初のアカウント、資産、権限、オンチェーンパラメーター
- 各ノードの `nexus`、`gov`、`oracle` 設定にあるコンセンサス設定へのコミットメント

バリデーターのリストには、4 から 31 までの、ちょうど `3f + 1` 個のピアが含まれていなければなりません。ノードが自身のファイルを署名済みジェネシスと照合する方法は、[設定と管理](/ja/guide/configure/overview.md)を参照してください。

## ジェネシスに署名する {#signing-genesis}

マニフェストを手動で編集した場合は、ピアを起動する前に検証して署名してください：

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

`--config` には、1 つのバリデーターの、所有者だけが読み取れるノードファイルを指定します。ノードが使う設定が署名の対象に含まれるように、これを渡してください。このファイルでは `extends` を使えません。Kagami は、異なる ID を持つ `genesis.expected_hash` の置き換えを拒否するため、新しいディレクトリに書き込んでください。3 つの出力ファイルをすべてのノードにコピーし、`genesis.expected_hash` をクライアントに渡します。各署名には作成時刻が含まれるため、同じマニフェストにもう一度署名すると、新しいネットワーク ID が作成されます。

`GENESIS_PRIVATE_KEY_FILE` は、所有者が保持する、モード `0600` で単一リンクの通常ファイルでなければなりません。内容は、正規の秘密鍵の multihash 1 つと、末尾の改行です。Kagami はシンボリックリンクを拒否し、ジェネシスの生の秘密鍵をコマンドラインで受け付けることは決してありません。

どちらのコンセンサスモードでも、マニフェストには、バリデーターと各鍵の所有証明を記載する必要があります。`kagami localnet generate` と `kagami network create` は、これらの詳細を自動的に処理します。

## ジェネシスを再コミットする {#recommitting-genesis}

ピアがジェネシスをコミットするのは、ストレージが空の場合だけです。新しいジェネシスをテストするには、ピアを停止し、新しいディレクトリに新しいローカルネットワークを生成してください。状態ディレクトリだけを削除しないでください。生成されたバリデーターが、自身の鍵が新しいと宣言できるのは 1 回だけであり、その後は、履歴が空の状態での起動を拒否します。

稼働中のネットワークのジェネシスを置き換えることはできません。署名済みジェネシスが異なれば別のネットワークであり、そのノードは、古いネットワークのブロックと接続を拒否します。
