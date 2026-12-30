---
translation_locale: ja
translation_source: /guide/advanced/kubernetes.md
translation_source_hash: d1589056165d72a9957796f07a1ce8c884c3673b1a9ea453f2a39f5eed37dace
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Kubernetes で Iroha を実行する {#run-iroha-on-kubernetes}

このガイドでは、4 つのバリデーターからなるネットワークを Kubernetes で実行します。各バリデーターには、専用の StatefulSet、ボリューム、鍵、ネットワーク上の名前を割り当てます。

必要なもの：

- 永続ボリュームを提供する StorageClass があるクラスター
- 自分のマシン上の `kubectl` と、`kagami` および `iroha` のバイナリ
- `kagami` と同じビルドの `iroha3d` を含むイメージ。タグの参照先が変わってもバリデーターが変わらないように、イメージはダイジェストで指定してください

Iroha を試すだけであれば、[ローカルネットワーク](/ja/get-started/launch-iroha.md)を使ってください。クラスターは必要ありません。

## Kubernetes で異なる点 {#what-is-different-on-kubernetes}

バリデーターはステートレスなサービスではありません。以下のマニフェストは、次のルールに基づいています：

| ルール | 理由 |
| --- | --- |
| バリデーターごとに、レプリカが 1 つの StatefulSet を 1 つ使う | 各バリデーターは独自の鍵を持ちます。StatefulSet は、最初のポッドがなくなるまで、2 つ目のポッドを決して起動しません |
| バリデーターのレプリカを決して 2 つ以上にしない | 同じ鍵を持つ 2 つのポッドが、矛盾する 2 つの投票に署名するおそれがあります |
| 応答しないクラスターノード上のポッドを決して強制削除しない | 古いポッドが、同じ鍵でまだ動作している可能性があります |
| 起動前にファイルをボリュームにコピーする | Kubernetes は、Secrets と ConfigMaps をシンボリックリンクとしてマウントします。`iroha3d` は、シンボリックリンクになっているノードファイルや秘密鍵を拒否します |
| `fsGroup` を設定しない | 設定すると、グループがボリュームに書き込めるようになります。`iroha3d` は、そのようなディレクトリにある秘密鍵を拒否します |
| 準備ができていないポッドのアドレスも公開する | 一部のバリデーターが起動中であったり、チェーンに追いつく途中であったりしても、バリデーターは互いを見つけられなければなりません |

レプリカを増やしても、ネットワークは速くなりません。バリデーターの数を変えるには、新しいネットワークが必要です。NPoS ネットワークでは、選出が必要です。[ピアの管理](/ja/guide/configure/peer-management.md)をご覧ください。

## 1. 鍵とジェネシスを作成する {#_1-create-the-keys-and-genesis}

次のコマンドは、自分のマシンで実行します。バリデーターの公開アドレスは、その Service に付けられる DNS 名です。Torii はほかのポッドからの接続を受け付ける必要があるため、すべてのインターフェイスでリッスンします：

```bash
export NAMESPACE=iroha

for i in 0 1 2 3; do
  kagami node init --dir "./nodes/iroha-$i" \
    --public-address "iroha-$i.$NAMESPACE.svc.cluster.local:1337" \
    --api-address 0.0.0.0:8080 |
    tee "iroha-$i.txt"
done
```

各コマンドは、公開してよい値だけを含む `validator:` 行を出力します。この 4 行からネットワークを作成します：

```bash
validator() { sed -n 's/^validator: *//p' "iroha-$1.txt"; }

kagami network create --out-dir ./network \
  --validator "$(validator 0)" --validator "$(validator 1)" \
  --validator "$(validator 2)" --validator "$(validator 3)"
```

ネットワークのファイルを各ノード固有のファイルと同じ場所に置き、結果を検査します。この検査には、同じビルドの `iroha3d` が自分のマシンに必要です：

```bash
for i in 0 1 2 3; do
  cp ./network/network.toml ./network/genesis.signed.nrt \
    ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
    "./nodes/iroha-$i/"
  iroha3d --config "./nodes/iroha-$i/config.toml" --check-config
done
```

本番環境では、各組織が自ら `kagami node init` を実行し、`validator:` 行だけを送ります。そうすれば、鍵がその組織のクラスターの外に出ることはありません。

## 2. ファイルをクラスターに読み込む {#_2-load-the-files-into-the-cluster}

バリデーターごとに、Secret を 1 つと、公開ファイル用の ConfigMap を 1 つ作成します。関数 `load_files` は既存の ConfigMap も置き換えるので、変更後にもう一度呼び出せます：

```bash
kubectl create namespace "$NAMESPACE"

load_files() {
  kubectl -n "$NAMESPACE" create configmap "iroha-$1-files" \
    --from-file="./nodes/iroha-$1/config.toml" \
    --from-file="./nodes/iroha-$1/network.toml" \
    --from-file="./nodes/iroha-$1/genesis.signed.nrt" \
    --from-file="./nodes/iroha-$1/genesis.expected_hash" \
    --from-file="./nodes/iroha-$1/nexus-amx-context.v1.bin" \
    --dry-run=client --output yaml |
    kubectl -n "$NAMESPACE" apply --server-side -f -
}

for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" create secret generic "iroha-$i-keys" \
    --from-file="./nodes/iroha-$i/secrets"
  load_files "$i"
done
```

::: warning

Secret の機密性は、クラスター自体の機密性を超えません。保存時の暗号化を有効にし、この名前空間で Secret を読み取れる人とコマンドを実行できる人を制限してください。より強力に保護するには、同じファイルをシークレットマネージャーから配布してください。

ディレクトリ `nodes` と `network` には、秘密鍵が含まれています。`network/client.toml` と `network/secrets` にも含まれています。これらをバージョン管理にコミットしないでください。また、クラスターには上記のファイルだけを読み込んでください。

:::

## 3. 起動スクリプトを追加する {#_3-add-the-start-scripts}

`prepare.sh` は、ノードより先に実行されます。`iroha3d` が要求する所有者とモードで、ファイルをボリュームにコピーします。`start.sh` は、ノードを起動します。

次のファイルを `scripts.yaml` として保存します：

<<< @/public/examples/kubernetes/scripts.yaml

スクリプトは、初回の起動を慎重に扱います。新しいバリデーターは、その鍵がこれまで何にも署名していないことを宣言しなければなりません。ボリュームを失ったバリデーターは、そのように宣言してはなりません。その鍵で以前に投票へ署名した可能性があるためです。スクリプトにはこの違いが分からないため、ボリュームが空のポッドは、あなたが判断するまで待機します。

## 4. バリデーターを追加する {#_4-add-the-validators}

次のファイルを `validator.yaml` として保存します。これは、バリデーター 1 つ分のテンプレートです：

<<< @/public/examples/kubernetes/validator.yaml

`prepare` は root として実行されます。ファイルの所有者をノードのユーザーに変更できるのは、root だけだからです。ノード自体は、追加の特権を持たないユーザー 1001 として実行されます。Pod Security の `restricted` レベルを強制する名前空間は、この init コンテナを拒否します。`baseline` レベルを使ってください。

スクリプトと 4 つのバリデーターをすべて適用します：

```bash
export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

kubectl -n "$NAMESPACE" apply -f scripts.yaml
for i in 0 1 2 3; do
  sed -e "s|VALIDATOR|iroha-$i|g" -e "s|IMAGE|$IMAGE|g" validator.yaml |
    kubectl -n "$NAMESPACE" apply -f -
done
```

## 5. ネットワークを初めて起動する {#_5-start-the-network-for-the-first-time}

この時点で、すべてのポッドが `prepare` コンテナで待機しています：

```bash
kubectl -n "$NAMESPACE" logs iroha-0-0 -c prepare
```

これは新しいネットワークなので、どの鍵もまだ何にも署名していません。各バリデーターの初回起動用マーカーファイルを作成します：

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" exec "iroha-$i-0" -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-first-boot
done
```

起動スクリプトは、このマーカーファイルを一度だけ使い、その後削除します。すべてのバリデーターの準備ができるまで待ちます：

```bash
for i in 0 1 2 3; do
  kubectl -n "$NAMESPACE" rollout status "statefulset/iroha-$i"
done
```

## 6. ネットワークを確認する {#_6-check-the-network}

1 つのバリデーターの Torii ポートを、自分のマシンに転送します：

```bash
kubectl -n "$NAMESPACE" port-forward service/iroha-0 8080:8080
```

別のターミナルで、その状態を読み取ります：

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status |
  jq '{blocks, peers}'
```

`peers` が `3` になるまで、コマンドを繰り返します。この値になれば、このバリデーターはほかの 3 つに接続しています。接続には数秒かかることがあります。その後、`kagami network create` が作成したクライアントで、最初のトランザクションを送信します：

```bash
iroha --config ./network/client.toml --fee-payer authority \
  tx ping --msg "hello from Kubernetes"
```

## プローブ {#probes}

| プローブ | パス | 意味 |
| --- | --- | --- |
| 起動（startup）、生存確認（liveness） | `/livez` | プロセスが応答しています。コンセンサスについては何も示しません |
| 準備状態（readiness） | `/readyz` | ノード自身のコンセンサスプロセスが動作しています。それ以外の場合は `503` を返し、理由はノードのログに表示されます |

`/readyz` を生存確認（liveness）のプローブに使わないでください。起動中のノードや、チェーンに追いつこうとしているノードは、しばらくの間、準備完了になりません。生存確認に使うと、処理が終わる前に、Kubernetes がノードを再起動してしまいます。

`Ready` は、ネットワークが進行していることを意味しません。4 つのバリデーターのうち 2 つが停止していても、残りの 2 つは `Ready` を返し続けますが、トランザクションは一切適用されません。`/status` の `blocks` も監視してください。

## アプリケーションにアクセスを提供する {#give-applications-access}

公開トラフィックをバリデーターに送らないでください。公開トラフィック用に、オブザーバーを 1 つ以上実行します：

1. `kagami node init` でオブザーバーのファイルを作成し、上記と同じようにネットワークのファイルをコピーします。
2. その `config.toml` の `[sumeragi]` テーブルで `role = "observer"` を設定し、バリデーターがオブザーバーを受け入れるようにします。どちらも[オブザーバーを追加する](/ja/guide/configure/peer-management.md#add-an-observer)で説明しています。
3. バリデーターの場合と同じオブジェクトを作成します。オブザーバーは決して投票しないため、`sumeragi-first-boot` ではなく、`sumeragi-reanchor` マーカーファイルを作成します。
4. TLS を有効にした Ingress またはロードバランサーの転送先を、オブザーバーのポート 8080 にします。

ポート 1337 は、ノード間でのみ許可してください。[NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) を使うと、これを強制できます。

## バリデーターが別々のクラスターにある場合 {#validators-in-different-clusters}

`.svc.cluster.local` で終わる名前は、1 つのクラスターの中でしか機能しません。バリデーターが別々のクラスターにある場合は、それぞれのポート 1337 に、変わらない公開名または公開アドレスを割り当ててください。たとえば、`LoadBalancer` タイプの Service を使います。ネットワークを作成する前に、その名前を `--public-address` に指定してください。

## 稼働中のネットワークを変更する {#change-a-running-network}

一度に作業するバリデーターは 1 つだけにしてください。4 つのバリデーターからなるネットワークは、1 つが停止しても利用できますが、2 つが停止すると利用できません。`scripts.yaml` の PodDisruptionBudget は、誰かがクラスターノードをドレインするときにも、ネットワークを保護します。

**設定を変更する。** ファイルを編集して検査し、ConfigMap を置き換えて、ポッドを再起動します：

```bash
iroha3d --config ./nodes/iroha-0/config.toml --check-config
load_files 0
kubectl -n "$NAMESPACE" rollout restart statefulset/iroha-0
kubectl -n "$NAMESPACE" rollout status statefulset/iroha-0
```

**`iroha3d` をアップグレードする。** まず、新しいビルドがチェーンを再現できることを確認します。[アップグレード前にファイルを検査する](/ja/reference/peer-config/all-parameters.md#check-your-files-before-an-upgrade)の手順に従ってください。次に、1 つの StatefulSet に新しいイメージを設定し、ポッドの準備ができてブロックの高さがほかと一致するまで待ってから、次に進みます。

稼働中のネットワークのジェネシスファイルや鍵は**変更しないでください**。ジェネシスが異なるバリデーターは、別のネットワークに属します。

## ボリュームを失った場合と復元した場合 {#when-a-volume-is-lost-or-restored}

ボリュームが空の場合、ポッドは再び `prepare` で待機します。このときは、`sumeragi-first-boot` マーカーファイルを作成しないでください。この鍵は、すでに投票に署名しています。

- **ボリュームを失った場合。** 再アンカー用のマーカーファイルを作成します。ノードはチェーンをダウンロードしますが、稼働中のバリデーターがその鍵を改めて記録するまで、何にも署名しません：

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-reanchor
  ```

- **ボリュームのスナップショットを復元した場合。** スナップショットには、古い安全性レコードが含まれている可能性があります。復元後の最初の起動の前に、ストレージ復元用のマーカーファイルを作成します：

  ```bash
  kubectl -n "$NAMESPACE" exec iroha-0-0 -c prepare -- \
    touch /var/lib/iroha/node/state/sumeragi-storage-restored
  ```

  ポッドが判断を待つのは、レコードがない場合だけです。復元する前に StatefulSet のレプリカ数をゼロにし、この起動に限り、`validator.yaml` で `WAIT_FOR_DECISION` を `always` に設定してください。

一度に修復するバリデーターは、4 つのうち 1 つまでにしてください。[バリデーターの復旧](/ja/guide/best-practices/operations.md#validator-recovery)をご覧ください。

## トラブルシューティング {#troubleshooting}

| 症状 | 確認すること |
| --- | --- |
| ポッドが `Init:0/1` のままになる | `prepare` のログを読みます。ポッドは、初回の起動に関するあなたの判断を待っています |
| ディレクトリにほかのユーザーが書き込めるとログに表示される | ポッドから `fsGroup` を削除します |
| ファイルがシンボリックリンクであるとログに表示される | ノードが、マウントされた Secret または ConfigMap を直接読み取っています。`prepare.sh` と同じように、先にファイルをコピーします |
| ポッドは動作しているが、いつまでも準備完了にならない | ポッドのログを読みます。理由が表示されています |
| `peers` が `3` 未満のままになる | 各 Service の DNS 名が解決できること、ポッド間でポート 1337 が開いていること、すべてのバリデーターで `genesis.expected_hash` が同じであることを確認します |
| 1 つのバリデーターが準備完了なのに投票しない | 初回起動用マーカーファイルがないか、データを失っています。[バリデーターの復旧](/ja/guide/best-practices/operations.md#validator-recovery)をご覧ください |

## 関連ページ {#related-pages}

- [ピアの管理](/ja/guide/configure/peer-management.md)
- [ベアメタルで実行する](/ja/guide/advanced/running-iroha-on-bare-metal.md)
- [パフォーマンスとメトリクス](/ja/guide/advanced/metrics.md)
- [`iroha3d` CLI](/ja/reference/iroha3d-cli.md)
