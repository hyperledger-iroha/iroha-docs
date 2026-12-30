---
translation_locale: ja
translation_source: /help/deployment-issues.md
translation_source_hash: a4511dd5ce8124f14ee12b4f83739c7ae47271c25437b44de5a9732798163e8f
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex+reviewed-source-amendment
---

# デプロイに関する問題のトラブルシューティング {#troubleshooting-deployment-issues}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

[ノードがブロックを生成しない](./overview.md#no-blocks) · [ランブック](/ja/guide/best-practices/operations.md#runbooks)

## 生成されたアーティファクトから確認する {#start-with-generated-artifacts}

ローカルとテスト用のデプロイ環境では、手書きのピアファイルではなく、Kagami が生成したアーティファクトを優先してください：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

生成されたディレクトリには、ピア設定、ジェネシス関連データ、起動スクリプト、Iroha 3 ビルドライン用の README が含まれます。別々のマシンで動作するバリデーターには、`kagami node init` と `kagami network create` を使用してください。[ネットワークのデプロイに使用する鍵](/ja/guide/configure/keys-for-network-deployment.md)を参照してください。

## ピアが起動しない {#peer-does-not-start}

最初に、デーモンに設定を検査させてください。デーモンは最初の問題を報告し、ノードを起動しません：

```bash
iroha3d --config ./config.toml --check-config
```

解決済みの設定と利用可能なジェネシス関連データを検証し、ネットワークソケットをバインドせずに終了します。デーモンは、設定とジェネシスが有効な場合は `Ready` を、設定は有効でもジェネシスブロックがローカルにない場合は `Pending` を出力します。実際の起動時と同じく、SoraNet のトランスポート用アイデンティティやストリーミング用アイデンティティがない場合は、最初に作成します。

次に、以下の項目を確認してください：

- `iroha3d --config <path>` が、そのピア自身の TOML ファイルを指している。
- ピア設定の `public_key` が、`<data_dir>/secrets/validator.key` にある秘密鍵に対応している。
- `<data_dir>/secrets/` のファイルを読み取れるのが、`iroha3d` を実行するユーザーだけである。
- `genesis.public_key` がジェネシストランザクションの署名に使用した鍵と一致し、`genesis.expected_hash_file` が、それとともに作成されたハッシュファイルを指定している。
- バリデーターのピア ID が BLS-Normal 鍵または ML-DSA-65 鍵を使用し、`trusted_peers_pop` にすべてのバリデーターの所有証明エントリが含まれている。オブザーバーのエントリはない。
- 設定に不明なキーが含まれていない。
- Torii と P2P のポートが、別のプロセスによってすでにバインドされていない。
- Kura のストアディレクトリが同じチェーンに属しており、別のネットワークプロファイルからコピーされたものではない。

デーモンが複数の TOML レイヤーを読み取る場合は、設定のトレースを使用してください：

```bash
iroha3d --config ./config.toml --trace-config --check-config
```

## 新しいネットワークでブロックが作成されない {#new-network-creates-no-blocks}

`blocks` は台帳の高さ、`peers` は接続中のピアの数、`queue_size` は待機中のトランザクションの数です。バリデーターは空のブロックを作成しないため、アイドル状態のネットワークで高さが変わらないのは正常です。

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

ピアが接続しているのにブロックの高さが 1 のまま変わらない場合は、ログで `this validator key has no safety record for this chain` を探してください。新しいネットワークの初回起動時には、すべてのバリデーターを一度だけ `--sumeragi-assert-fresh-key` を付けて起動する必要があります：

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Kagami が生成する起動スクリプトと Compose ファイルは、このフラグを自動的に渡します。

データを失ったバリデーターには、このフラグを絶対に使用しないでください。そのようなバリデーターは、稼働中のピアがその鍵を改めて記録するまで、何にも署名しません。`kagami localnet generate` で作成したバンドルでは、空のファイル `nodes/peerN/state/sumeragi-reanchor` を作成すると、バリデーターを一度だけこの方法で起動できます。

**確認する**

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` は、プロセスが応答するかどうかの判断にのみ使用してください。トラフィックの受け入れ判断には `/readyz` を使用します。応答は、`Ready`、または理由を示さない `service_unavailable` エラーを伴う `503` です。`503` が返された場合は、`/status` とピアのログを確認してください。

[バリデーターの復旧](/ja/guide/best-practices/operations.md#validator-recovery)

## Docker と Compose {#docker-and-compose}

コマンドライン引数と設定ファイルが、チェックアウトしたコードと一致するように、現在の Kagami のローカルネットワークの出力から Compose を生成します：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

同じリビジョンのバイナリをビルドして Docker で 4 台のバリデータを起動する手順は、[Iroha 3 を起動](/ja/get-started/launch-iroha.md#docker-kit) を参照してください。

キットのディレクトリで `python3 poc.py logs` を実行すると、バリデータのログを確認できます。

Compose のデプロイ環境が起動した後に停滞する場合は、デーモンのログで次の点を調べてください：

- `chain` が一致していない
- 1 つのピアが、異なるジェネシストランザクションまたはマニフェストを使用している
- 通知された P2P アドレスが、コンテナネットワークの内部でしか機能しない
- ジェネシスを再生成した後の、古いピア状態の再利用

生成された Compose ファイルは、ローカルネットワークのバンドルから各ピアの `nodes/peerN` ディレクトリをマウントします。新しいジェネシスをテストするときは、スタックを停止し、バンドル全体を削除してから、バンドルと Compose ファイルの両方を再生成してください。ピアは、古いブロックストレージを新しいジェネシスと組み合わせて使用することはできません。

## Kubernetes {#kubernetes}

[Kubernetes で Iroha を実行する](/ja/guide/advanced/kubernetes.md)に、完全なマニフェストと手順があります。各バリデーターはステートフルなインフラストラクチャとして扱ってください：

- 各ピアに、変わらないアイデンティティ鍵と安定した永続ボリュームを割り当てる。同じバリデーター鍵で 2 つのポッドを実行してはならない
- 他のピアがクラスター内から解決できる P2P アドレスを公開する
- 設定、ジェネシス、鍵の各ファイルをボリュームにコピーしてください。`iroha3d` は、シンボリックリンクになっているノードファイルや秘密鍵を拒否しますが、Kubernetes のマウントはシンボリックリンクです
- ジェネシスやトポロジーの変更は、設定マップの自動更新に任せず、すべて意図的に展開する

ポッドが繰り返し再起動する場合は、ポッド内で実際に適用されている設定を、想定される [`peer.template.toml`](/ja/reference/peer-config/index.md#template) と比較し、ピアが古い Kura のデータをリプレイしていないかどうかを確認してください。

## SORA Nexus プロファイル {#sora-profile}

SoraFS、カスタムレーン、またはマルチレーンルーティングを有効にするプライベートまたはローカルの Iroha 3 デプロイ環境では、Sora プロファイルを有効にして標準のデーモンを起動する必要があります。このような設定では、`--sora` を指定しないとデーモンは起動を拒否します：

```bash
iroha3d --config ./config.toml --sora
```

同じネットワークのすべてのバリデーターで、同じプロファイルを一貫して使用してください。`--sora` を、`profile` キーを含むノードファイルと組み合わせないでください。このキーは、すでに完全な組み込みプロファイルを選択しています。

公開 Taira のバリデーターは、専用のランチャーを使用します。このランチャーは、Taira の正確なチェーン、名簿、組み込みの SoraFS ストレージの無効化、ランタイム署名者のプロファイルを強制します。値を埋めた Taira の設定を、起動前に検証してください：

```bash
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

公開 Taira のバリデーターを汎用の `iroha3d` で起動しないでください。強制されるプロファイルについては、[`iroha3d` CLI リファレンス](/ja/reference/iroha3d-cli.md)を参照してください。
