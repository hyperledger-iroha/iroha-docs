---
translation_locale: ja
translation_source: /help/configuration-issues.md
translation_source_hash: 18ffd0066b86c3c576516c95d4aac9016bf0527e4ba21aee1cba9e779847e744
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# 設定に関する問題のトラブルシューティング {#troubleshooting-configuration-issues}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

最初に、デーモンに設定を検査させてください。デーモンは最初の問題を報告し、ノードを起動しません：

```bash
iroha3d --config node/config.toml --check-config
```

解決済みの設定と利用可能なジェネシス関連データを検証し、ネットワークソケットをバインドせずに終了します。デーモンは、設定とジェネシスが有効な場合は `Ready` を、設定は有効でもジェネシスブロックがローカルにない場合は `Pending` を出力します。実際の起動時と同じく、SoraNet のトランスポート用アイデンティティやストリーミング用アイデンティティがない場合は、最初に作成します。

[鍵を確認する](./overview.md#check-the-keys)

処理対象がないチェーンでは空ブロックは生成されません。キューに処理待ちの項目がある場合は、バリデータの負荷、時刻、接続状況を確認してください。有効期間には署名済みの有効期間とキューの時間制限のうち短い方が適用されます。有効期限より先にクライアントがタイムアウトすることがあります。再試行する前に、元のハッシュを使ってトランザクションの状態を確認してください。

```toml
[transaction]
time_to_live_ms = 180000
status_timeout_ms = 120000
```

## Docker Compose 環境のジェネシスが古い {#outdated-genesis-on-a-docker-compose-setup}

Docker Compose 版の Iroha を使用していると、いずれかのピアコンテナが `Error occurred while reading genesis block` または `Signed genesis policy mismatch` というエラーで失敗することがあります。これは通常、ピア、署名済みジェネシスファイル、生成された設定が、異なる Iroha リビジョンまたは異なる Kagami の実行で作成されたことを意味します。

次の手順で障害を確認します：

1. `docker ps` を使用して、現在のコンテナを確認します。生成されたプロファイルによって異なりますが、通常は `hyperledger/iroha:dev` のコンテナが表示されます。既定の Docker Compose プロファイルには 4 つのピアコンテナが含まれますが、生成された `docker-compose.yml` の内容は異なる場合があります。

2. ログを確認し、これらのエラーのいずれかを探してください。`docker compose up -d` で Iroha をデーモンモードで起動した場合は、`docker compose logs` コマンドを使用してください。

この問題の対処方法は、Iroha の用途によって異なります。基本的なデモで、ピアのデータを保持する必要がない場合は、スタックを停止し、古いバンドルを状態ごと削除して、Kagami で整合するバンドルを生成してください。イメージと Kagami は、同じ Iroha リビジョンからビルドしてください：

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

その後、再起動し、再生成された `./localnet/client.toml` を使用してください。

台帳を保持する必要がある場合は、ジェネシスファイルに触れないでください。ネットワークの作成時に使用したものと完全に同じ `genesis.signed.nrt`、`genesis.expected_hash`、ピア設定を元に戻し、ピアを再起動してください。ピアの `state` ディレクトリは削除しないでください。

同じリビジョンのバイナリをビルドして Docker で 4 台のバリデータを起動する手順は、[Iroha 3 を起動](/ja/get-started/launch-iroha.md#docker-kit) を参照してください。

キットのディレクトリで `python3 poc.py logs` を実行すると、バリデータのログを確認できます。

同じネットワークを再起動するには、`python3 poc.py down`、`python3 poc.py up` の順に実行します。`state/` は 4 つの Docker ボリュームと一緒に保管してください。

::: info

稼働中のネットワークのジェネシスを置き換えることはできません。署名済みジェネシスが異なれば、別のネットワークになります。

:::

## 署名済みジェネシスのポリシー不一致 {#signed-genesis-policy-mismatch}

このエラーは、ノードファイル内のコンセンサス設定が、署名済みジェネシスの値と異なることを意味します。どの設定が異なるかをノードに確認してください：

```bash
iroha3d --config node/config.toml --check-config
```

`nexus-amx-context.v1.bin` が署名済みジェネシスファイルと同じ場所にある場合、レポートには、異なる `nexus` フィールドがそれぞれ示されます。ネットワークに付属していた共有の `network.toml` を復元してください。レポートに `nexus` フィールドが示されない場合は、`chain`、`gov`、`oracle` を確認してください。

## 不明なパラメーター {#unknown-parameters}

`iroha3d` は、認識できないキーを拒否します。スペルを修正するか、キーを削除してください。それぞれの値を指定しているファイルを確認するには、`--trace-config` を追加してください。

## 秘密鍵と公開鍵のマルチハッシュ形式 {#multihash-format-of-private-and-public-keys}

[クライアント設定](/ja/guide/configure/client-configuration.md)を見ると、鍵が [multihash 形式](https://github.com/multiformats/multihash)で指定されていることがわかります。

鍵は、Kagami または CLI が出力したとおりに正確にコピーしてください。先頭の文字は鍵のアルゴリズムと長さを示すため、削除しないでください：

| プレフィックス | 公開鍵アルゴリズム |
| -------- | -------------------- |
| `ed0120` | Ed25519 |
| `ea0130` | BLS-normal |

最もよくある間違いは次のとおりです：

- **文字列を自分でデコードする。** テキストを SDK の鍵パーサーに渡してください。プレフィックスの後の 16 進数字は生の鍵ですが、パーサーにはプレフィックスが必要です。
- **2 つの鍵を取り違える。** 秘密鍵のプレフィックスは、同じアルゴリズムの公開鍵のプレフィックスとは異なります。
- **対応していない鍵を組み合わせて使用する。** クライアントとノードは、設定を読み込むときに 2 つの鍵を比較し、対応していない場合は起動を拒否します。

パーサーは、形式が正しい鍵をすべて受け付けます。鍵が別のアカウントのものであっても、それを知らせることはできません。鍵は読み込めるのにトランザクションが拒否される場合は、アカウントがこのネットワークに登録されていることを確認してください。
