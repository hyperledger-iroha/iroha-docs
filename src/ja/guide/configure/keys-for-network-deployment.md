---
translation_locale: ja
translation_source: /guide/configure/keys-for-network-deployment.md
translation_source_hash: 6f023150bc7e1b726eb3ce865e3216600bd70e9521060ec1762cf656c9548a55
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# ネットワークのデプロイに使用する鍵 {#keys-for-network-deployment}

どのネットワークでも、クライアント、バリデーター、ピア間の接続、ジェネシスの署名に、それぞれ別の鍵素材が必要です。このページでは、鍵の一覧、それぞれの保存場所、作成方法を示します。

## 鍵を使用する場所 {#where-keys-are-used}

| 鍵 | アルゴリズム | 秘密鍵の場所 | 公開鍵の場所 |
| --------------------- | --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| バリデーターの識別情報 | BLS-normal または ML-DSA-65 | `<data_dir>/secrets/validator.key` | ノードファイルの `public_key` と、`network.toml` の `trusted_peers` |
| トランスポートの識別情報 | Ed25519 | `<data_dir>/secrets/transport.key` | 秘密鍵から導出 |
| ストリーミングの識別情報 | Ed25519 | `<data_dir>/secrets/streaming.key` | 秘密鍵から導出 |
| ジェネシスの署名鍵 | ML-DSA-65 または Ed25519 | 作成したネットワークの `secrets/genesis.private_key` | `network.toml` の `[genesis].public_key` |
| クライアントアカウントの鍵 | ネットワークが許可する任意のアルゴリズム | `client.toml` の `private_key_file` または `private_key` | `[account].public_key` と、オンチェーンに登録されたアカウント |

ノードファイルに秘密鍵は含まれません。`iroha3d` は、リンクが 1 つだけの通常のファイルで、所有者だけが読み取れる場合にのみ、鍵ファイルを受け付けます。トランスポート鍵やストリーミング鍵がない場合は、最初の起動時に作成します。`validator.key` を作成したり置き換えたりすることはありません。

各バリデーターには、`trusted_peers_pop` に所有証明もあります。これは、運用者がバリデーターの秘密鍵を保持していることを証明します。どちらのコンセンサスモードでも、すべてのバリデーターに必要です：

```toml
trusted_peers = ["ea0130...@203.0.113.7:1337"]
trusted_peers_pop = [
  { public_key = "ea0130...", pop_hex = "..." },
]
```

証明のない信頼済みピアは、オブザーバーになります。リストが空の場合、バリデーターは存在しません。

## ローカルネットワーク {#local-networks}

ローカルまたはテスト用のデプロイ環境では、これらのファイルをすべて Kagami でまとめて生成します：

```bash
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
```

## 別々のマシンで構成するネットワーク {#networks-on-separate-machines}

各バリデーターの鍵は、それを使うマシン上で作成します。すべてのホストで次を実行してください：

```bash
kagami node init --dir ./node --public-address 203.0.113.7:1337
```

これにより、3 つのノード鍵が `./node/secrets/` に、ひな型となる `./node/config.toml` が書き込まれます。既存の鍵を置き換えることは拒否されます。出力の最後の数行に、公開してよい値だけを含む `validator:` 行があります。その行を、ネットワークを作成する人に送ってください。受け取った人は次を実行します：

```bash
kagami network create --out-dir ./network \
  --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
  --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
```

このコマンドは、ジェネシスの署名鍵と運用者アカウントの鍵を `./network/secrets/` に作成します。このディレクトリは決して配布しないでください。すべてのノードが必要とするファイルには、秘密鍵は含まれません。最初の起動も含めた完全な手順は、[ピアの管理](/ja/guide/configure/peer-management.md#create-the-first-validators)を参照してください。

既存の Sora Nexus ネットワーク用にオブザーバーを準備するには、ガイド付きのフローを使います：

```bash
cargo run --bin kagami -- wizard
```

## 個別の鍵ペアを生成する {#generate-individual-key-pairs}

単独の鍵素材を生成するには、`kagami keys` を使います：

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --out-dir ./client-key
```

`--algorithm` を指定しない場合、このコマンドは ML-DSA-65 鍵を作成します。

バリデーター用の鍵素材には、所有証明を含めてください。`--pop` は、`bls_normal` と `ml-dsa` で使えます：

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--seed-hex` は、再現可能な開発用テストデータのために、ちょうど 32 バイトの 16 進数の秘密値とともにのみ使ってください。本番環境のデプロイでは、Kagami がオペレーティングシステムの乱数を使うように、このオプションを省略します。その後、暗号化されていない秘密鍵のエクスポートを、承認されたカストディ境界の中に移してください。このコマンドが秘密鍵を表示することはありません。

## ピア間の整合性 {#peer-consistency}

すべてのバリデーターで、署名済みジェネシス、信頼済みピアの公開鍵、バリデーターの所有証明が一致している必要があります。すべてのノードに同じ `network.toml` を渡せば、これが保証されます。ピアの鍵が 1 つでも欠けていたり一致していなかったりすると、ネットワークが起動できないか、コンセンサスに達しないことがあります。

ネットワークには少なくとも 4 つのバリデーターが必要で、その数は `3f + 1`、つまり 4、7、10 と続き、最大で 31 でなければなりません。各ピアには専用の秘密鍵が必要ですが、信頼済みピアの集合は、すべてのピアの設定で同じでなければなりません。

## クライアントアカウント {#client-accounts}

`client.toml` のクライアントアカウントは、すでにオンチェーンに存在していなければなりません。ジェネシスマニフェストまたは後のトランザクションで登録できます。ジェネシスの署名用アイデンティティを、長期間使うアプリケーションアカウントとして使用しないでください。ジェネシスの特権はジェネシスラウンドの間だけ適用されます。本番環境のクライアントは、独自のアカウントとロールを使う必要があります。
