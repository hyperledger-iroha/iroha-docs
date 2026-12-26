---
translation_locale: ja
translation_source: /guide/security/generating-cryptographic-keys.md
translation_source_hash: bfb533793974c711a7283ca957cab05d3c0357f09174d12cae214f0ef7ecacdb
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# 暗号鍵の生成 {#generating-cryptographic-keys}

Iroha 3 のクライアント、ピア、バリデーター用の鍵素材を生成するには、`kagami keys` を使用します。ノード全体を準備する場合は、代わりに `kagami node init` を使用してください。バリデーター鍵、トランスポート鍵、ストリーミング鍵を、初期設定とともに作成します。[ネットワークのデプロイに使用する鍵](/ja/guide/configure/keys-for-network-deployment.md)を参照してください。

## 基本的な使い方 {#basic-usage}

Iroha のソースのチェックアウトで、次を実行します：

```bash
cargo run --bin kagami -- keys --algorithm ed25519 --out-dir ./client-key
```

親ディレクトリはあらかじめ存在している必要があり、対象ディレクトリは存在していてはなりません。Kagami は、自分だけが開けるようにこのディレクトリを作成します。`kagami` は `public.key` と `private.key` をモード `0600` で書き込み、鍵素材を画面に出力しません。`--pop` を付けると、`pop.hex` も書き込みます。

Kagami が所有者専用のファイルシステムルールを強制できないプラットフォームでは、`--out-dir` は安全側に倒して拒否されます（フェイルクローズ）。秘密鍵ファイルは暗号化されていないエクスポートであり、ハードウェア署名デバイスでも、エクスポート不可能な本番環境用の署名者でもありません。承認されたカストディ境界に取り込み、デプロイ環境の手順に従ってエクスポートを削除してください。

## アルゴリズム {#algorithms}

`--algorithm` を指定しない場合、Kagami は ML-DSA-65 の鍵を作成します。よく使われる選択肢は次のとおりです：

| `--algorithm` | 名前 | 用途 |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `ml-dsa` | ML-DSA-65 | 量子コンピューターによる攻撃に耐える必要があるアカウントとバリデーター。鍵と署名のサイズははるかに大きい |
| `ed25519` | Ed25519 | クライアントアカウントと、すべてのノードのトランスポート ID およびストリーミング ID |
| `secp256k1` | secp256k1 | 既存のウォレットを再利用する場合など、この曲線を必要とするクライアントアカウント |
| `bls_normal` | BLS-normal | バリデーター。`kagami node init` の既定値 |

Kagami は、`ml-dsa-87`、`aigis-sig2-sm3`、`bls_small`、および GOST R 34.10-2012 のパラメーターセットにも対応しています。SM2 の鍵は生成しません。

鍵は、そのアルゴリズムを許可しているネットワークでのみ使えます。アカウントに許可されるアルゴリズムの一覧は、ジェネシスで設定されるオンチェーンパラメーター `crypto_admission_policy_v1` です。どのノードからでも読み取れます。レスポンスの `allowed_signing` にアルゴリズムが一覧表示されます：

```bash
curl -fsS "$TORII/v1/accounts/capabilities"
```

使用しているビルドが対応している正確なアルゴリズムを確認するには、次を実行します：

```bash
cargo run --bin kagami -- keys --help
```

## 決定論的な開発用の鍵 {#deterministic-development-keys}

再現可能なテストデータには、64 文字の 16 進数でエンコードした 32 バイトのシードを渡します。任意の `0x` プレフィックスも使用できます：

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --seed-hex 1111111111111111111111111111111111111111111111111111111111111111 \
  --out-dir ./fixture-client-key
```

シードは秘密鍵に相当する鍵素材です。決定論的なシードは、ローカル開発とテストにのみ使用してください。オペレーティングシステムの乱数から本番環境用の鍵を生成するには、`--seed-hex` を省略します。

## BLS コンセンサス鍵と所有証明 {#bls-consensus-keys-and-proofs-of-possession}

バリデーターは BLS-normal または ML-DSA-65 の鍵を使用し、1 つのネットワークのすべてのバリデーターが同じアルゴリズムを使用します。所有証明（PoP）は、運用者が秘密鍵を保持していることを示します。BLS-normal の鍵とその PoP を生成するには、次を実行します：

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--pop` は `bls_normal` と `ml-dsa` でのみ有効で、カストディディレクトリに `pop.hex` を追加します。署名済みジェネシスには、投票するすべてのバリデーターについて、対応する PoP が必要です。ピア設定の `trusted_peers_pop` には、バリデーターとその PoPs を列挙します。この一覧にない信頼済みピアはオブザーバーです。一覧が空の場合、バリデーターは定義されません。また、無効なもの、重複しているもの、または信頼済みでないピアのものである PoP を、ノードは拒否します。

## カストディ用の出力 {#custody-output}

`kagami keys` には `--out-dir` が必要で、秘密鍵に相当する鍵素材を標準出力に書き込むことは決してありません。`public.key`、`private.key`、任意の `pop.hex` は、生成されたディレクトリから読み取ってください。各ファイルには正規の値が 1 つだけ含まれ、その後に改行が続くため、ファイルを明示的に指定する自動化を簡単に行えます：

```bash
PUBLIC_KEY=$(tr -d '\n' < ./client-key/public.key)
```

Kagami の完全なヘルプを Markdown 形式で出力するには：

```bash
cargo run --bin kagami -- advanced markdown-help
```
