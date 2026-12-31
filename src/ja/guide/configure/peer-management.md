---
translation_locale: ja
translation_source: /guide/configure/peer-management.md
translation_source_hash: 1ada0b0b694c8d15c568ed8e11af01b576f586fcdd452e344f16f05764a73c22
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# ピアの管理 {#peer-management}

ピアは、公開鍵で識別される、稼働中の `iroha3d` ノードです。一部のピアはバリデーターで、ブロックを提案し、投票します。その他のピアはオブザーバーで、チェーンに追従し、クエリに応答します。このページでは、新しいネットワークのバリデーターを選ぶ方法、オブザーバーを追加する方法、ピアを登録または削除する方法を説明します。

## 投票できるピア {#who-can-vote}

| コンセンサスモード | 最初のバリデーター | バリデーターの変更方法 |
| -------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| `permissioned` | 署名済みジェネシスに記載 | 変更されません。別のバリデーターを使うには、新しいネットワークを作成します。 |
| `npos` | 署名済みジェネシスに記載 | 各エポックの終わりに、登録済みでステークした候補の中から選出されます。 |

どちらのモードでも、バリデーターグループは 4 から 31 までの、ちょうど `3f + 1` のメンバーで構成され、障害のあるメンバーが `f` 以下であれば利用可能な状態を保ちます。各バリデーターが持つ票は 1 票です。

ピアをオンチェーンに登録しても、それだけで票が与えられることはありません。

## 最初のバリデーターを作成する {#create-the-first-validators}

各運用者は、自分のマシンで鍵を作成します。秘密鍵がそのマシンの外に出ることはありません。

<FlowScene name="networkCreation">

1. 各バリデーターホストが、自身の鍵を作成します。
2. ホストが、公開してよい値だけをネットワークの作成者に送ります。
3. 作成者が、すべての所有証明を確認し、ジェネシスに署名します。
4. 同じ署名済みファイルが、すべてのホストに渡されます。
5. 各ホストが設定を確認し、起動します。バリデーター同士が接続し、ブロックをコミットします。

</FlowScene>

1. 各バリデーターホストで、ノードディレクトリを作成します。他のバリデーターから到達できるアドレスを使ってください：

   ```bash
   kagami node init --dir ./node --public-address 203.0.113.7:1337
   ```

2. 各運用者が、出力された `validator:` 行を、ネットワークを作成する人に送ります。この行に含まれるのは、公開してよい値だけです。具体的には、公開鍵、アドレス、そして、運用者が秘密鍵を保持していることを証明する所有証明です。

3. ネットワークの作成者が、すべての行を指定して 1 つのコマンドを実行します：

   ```bash
   kagami network create --out-dir ./network \
     --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
     --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
   ```

   Kagami は、各証明を検証し、グループの規模を確認し、新しい鍵でジェネシスに署名します。

4. `./network` から、`network.toml`、`genesis.signed.nrt`、`genesis.expected_hash`、`nexus-amx-context.v1.bin` を、すべてのノードディレクトリにコピーします。`./network/secrets/` は非公開にしてください。

5. 各ホストで、設定を確認し、ノードを起動します：

   ```bash
   iroha3d --config node/config.toml --check-config
   iroha3d --config node/config.toml --sumeragi-assert-fresh-key
   ```

::: warning

`--sumeragi-assert-fresh-key` は、新しいネットワークの最初の起動でのみ使ってください。これは、バリデーターの鍵がこれまで何にも署名していないことを宣言するものです。バリデーターがデータを失った後には、決して使わないでください。バリデーターが 2 つの矛盾する投票に署名するおそれがあります。

:::

耐量子の ML-DSA-65 鍵を使うバリデーターの場合は、すべてのホストで `kagami node init` に `--validator-algorithm ml-dsa` を渡します。すべてのバリデーターが同じアルゴリズムを使う必要があります。

## オブザーバーを追加する {#add-an-observer}

稼働中のネットワークには、いつでもオブザーバーを追加できます。オンチェーンでの登録は必要ありません。オブザーバーに必要な 4 つのファイルに含まれるのは、公開してよい値だけです。

`permissioned` ネットワークでは、バリデーターがオブザーバーを信頼する必要もあります。バリデーターの `trusted_peers` リストにオブザーバーを追加し、バリデーターを 1 つ再起動してください。`npos` ネットワークは、どのオブザーバーも受け入れます。

次の例では、`./network` は `kagami network create` の出力ディレクトリ、`203.0.113.9` は新しいホストのアドレスです。後で比較できるように、先にネットワークの状態を記録します：

```bash
curl -fsS -H 'Accept: application/json' http://203.0.113.7:8080/status |
  jq '{blocks, peers}'
```

`peers` は、このバリデーターに接続しているノードの数で、このバリデーター自身は含みません。4 つのバリデーターからなるネットワークでは `3` です。

### ベアメタルの場合 {#on-bare-metal}

1. 新しいホストでノードディレクトリを作成し、そこにネットワークのファイルをコピーします：

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337
   cp ./network/network.toml ./network/genesis.signed.nrt \
     ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
     ./observer/
   ```

2. 役割を設定します：

   ```bash
   printf '\n[sumeragi]\nrole = "observer"\n' >> ./observer/config.toml
   ```

3. `permissioned` ネットワークでは、[バリデーターがオブザーバーを受け入れるようにします](#let-the-validators-accept-it)。

4. 設定を確認し、ノードを起動します：

   ```bash
   iroha3d --config ./observer/config.toml --check-config
   iroha3d --config ./observer/config.toml
   ```

### Docker イメージを使う場合 {#with-a-docker-image}

1. 上記の手順と同じようにディレクトリを作成しますが、Torii がコンテナのすべてのインターフェイスでリッスンするようにします：

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337 \
     --api-address 0.0.0.0:8080
   ```

   次に、同じ方法でネットワークのファイルをコピーし、役割を設定して、バリデーターがオブザーバーを受け入れるようにします。

2. コンテナを 1 つ起動します。イメージの Iroha のバージョンは、ネットワークと同じでなければなりません：

   ```bash
   export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

   docker run --detach --name iroha-observer \
     --restart unless-stopped \
     --user "$(id -u):$(id -g)" \
     --volume "$PWD/observer:/var/lib/iroha/node" \
     --publish 1337:1337 --publish 127.0.0.1:8080:8080 \
     --entrypoint iroha3d \
     "$IMAGE" --config /var/lib/iroha/node/config.toml
   ```

   `--user` を指定すると、ノードはディレクトリの所有者として実行されます。`iroha3d` は、別のユーザーが所有する秘密鍵を拒否します。オブザーバーは、マウントされたディレクトリにチェーンを保存するため、チェーンを失わずにコンテナを置き換えられます。

3. ログを読みます：

   ```bash
   docker logs --follow iroha-observer
   ```

### バリデーターがオブザーバーを受け入れるようにする {#let-the-validators-accept-it}

この手順が必要なのは、`permissioned` ネットワークだけです。`kagami node init` は、オブザーバーの `validator:` 行を表示しました。`=` より前の部分が、公開鍵とアドレスです。この部分を、各バリデーターの `network.toml` にあるリストに追加します：

```toml
trusted_peers = [
  # Keep the lines of the validators, and add the observer:
  "ea0130…@203.0.113.9:1337",
]
```

次に、バリデーターを 1 つ再起動し、ブロックの高さがほかと一致するまで待ちます。このバリデーターがオブザーバーへの信頼をほかのバリデーターに伝えるため、ほかのバリデーターは再起動せずにオブザーバーを受け入れます。ただし、この情報はメモリにしか保持されないため、ファイルはすべてのバリデーターで変更してください。次に再起動したときに読み込まれます。

オブザーバーの所有証明を `trusted_peers_pop` に追加しないでください。このリストに記載するのは、バリデーターだけです。証明のない信頼済みピアは、オブザーバーとして扱われます。

バリデーターがオブザーバーを信頼していない場合、バリデーターのログに `Dropping untrusted observer in permissioned network` と表示され、オブザーバーの `/readyz` は `503` を返します。

### チェーンに追いついたことを確認する {#check-that-it-has-caught-up}

オブザーバーは、ジェネシスからチェーンをダウンロードして実行します。ブロックの高さを、バリデーターと比較します：

```bash
curl -fsS http://203.0.113.7:8080/status/blocks; echo
curl -fsS http://127.0.0.1:8080/status/blocks; echo
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

両方の高さが等しくなり、`/readyz` が `Ready` を返せば、追いついています。それまでは、アプリケーションのトラフィックをオブザーバーに送らないでください。トランザクションが流れていないネットワークでは、トランザクションを 1 件送信し、両方の高さが増えることを確認します。

次に、ネットワークを以前の状態と比較します：

| | 追加前 | オブザーバーがある状態 | オブザーバーの削除後 |
| --- | --- | --- | --- |
| バリデーター | 4 | 4 | 4 |
| オブザーバー | 0 | 1 | 0 |
| バリデーターの `peers` | 3 | 4 | 3 |
| 1 ブロックに必要な票数 | 3 | 3 | 3 |

オブザーバーによって、ネットワークの耐障害性が上がることも下がることもありません。オンチェーンに登録されていないオブザーバー自身の `/status` では、`peers` は常に `0` です。

ノードに接続できるピアを制限するには、`network.allowlist_only = true` を設定し、許可するピアの公開鍵を `network.allow_keys` に列挙します。`network.deny_keys` は、個々のピアをブロックします。

### オブザーバーを削除する {#remove-the-observer}

オブザーバーへのトラフィックの送信を止めてから、プロセスまたはコンテナを停止します：

```bash
docker stop iroha-observer
docker rm iroha-observer
```

オブザーバーは登録されていなかったため、オンチェーンでは何も変わりません。後でもう一度起動する場合は、ディレクトリを残しておいてください。そうでない場合は、秘密鍵が含まれているため、ディレクトリを削除してください。また、バリデーターの `trusted_peers` からオブザーバーの行を削除してください。

## 追加または削除できるノードの数 {#how-many-nodes-you-can-add-or-remove}

| ノード | 追加 | 削除または停止 |
| --- | --- | --- |
| オブザーバー | いくつでも追加できます。それぞれがチェーン全体をダウンロードするため、1 つずつ追加してください | いくつでも、いつでもできます |
| `permissioned` ネットワークのバリデーター | 追加できません。グループはジェネシスで固定されています | 同時に停止するのは `f` 以下にしてください。それより多く停止すると、復帰するまでネットワークが停止します |
| `npos` ネットワークの候補 | いくつでも追加できます。票を与えるのは選出だけです | 候補がバリデーターである間はできません。先に[離脱](/ja/blockchain/staking.md)する必要があります |

バリデーターが `n = 3f + 1` の場合、1 つのブロックには `2f + 1` 票が必要です：

| バリデーター | 停止していてもよい数（`f`） | 必要な票数 |
| --- | --- | --- |
| 4 | 1 | 3 |
| 7 | 2 | 5 |
| 10 | 3 | 7 |
| 31 | 10 | 21 |

メンテナンスでは、バリデーターを 1 つずつ再起動してください。ブロックの高さがほかと一致するまで待ってから、次のバリデーターを停止します。

## デプロイツールでできること、できないこと {#what-deployment-tools-can-and-cannot-do}

Kagami、Docker Compose、Kubernetes は、ファイルを作成し、プロセスを起動します。誰が投票するかを決めるものではありません：

| 作業 | デプロイツール | オンチェーン |
| --- | --- | --- |
| 新しいネットワークの鍵、設定、ジェネシスを作成する | 可能 | — |
| ノードを起動、停止、または移動する | 可能 | — |
| オブザーバーを追加する | 可能 | — |
| 候補を登録する | — | `ledger peer register` |
| 候補に票を与える | — | `npos` の選出 |
| `permissioned` ネットワークのバリデーターを置き換える | 新しいネットワークを作成する | — |

ピアの数を増やして生成ツールをもう一度実行すると、ジェネシスが異なる別のネットワークができます。稼働中のネットワークが拡張されるわけではありません。

## ピアを登録する {#registering-peers}

NPoS ネットワークは、新しいバリデーター候補を受け入れます。まず候補の鍵をオンチェーンに登録し、次に、その運用者がバリデーターとして登録してステークする必要があります。その後は、次の選出で選ばれる可能性があります。

### 1. ユーザーに権限を付与する {#_1-grant-the-user-permissions}

ピアを登録するアカウントには、適切な `Permission` が必要です。

::: info

既定のエグゼキューターは、ピアの登録と登録解除に `CanManagePeers` 権限トークンを使います。この権限の付与はジェネシスでのみ受け付けられるため、ネットワークを作成する前に、ピアを管理するアカウントを決めてください。

:::

権限とロールについては、[別の章](/ja/blockchain/permissions.md)で詳しく説明しています。

### 2. ピアをセットアップする {#_2-set-up-a-peer}

新しいノードを[オブザーバーを追加する](#add-an-observer)の説明に従って準備しますが、`role` は既定の `validator` のままにします。ノードは、選出で選ばれるまで、投票せずにチェーンに追従します。ノードが[チェーンに追いつく](#check-that-it-has-caught-up)まで待ってから、登録してください。

### 3. 命令を送信する {#_3-submit-the-instruction}

公開鍵を、その所有証明とともに登録します：

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer register --key "$PEER_PUBLIC_KEY" --pop "$PEER_POP_HEX"
```

`kagami node init` は、両方の値を `public_key` と `pop_hex` として出力します。鍵には BLS-normal または ML-DSA-65 を使う必要があります。

::: tip

ピアの登録命令を送信しても、**新しいピアプロセス**は起動**しません**（起動することもできません）。

:::

登録済みのピアは、次のコマンドで一覧表示します：

```bash
iroha --config client.toml ledger peer list all
```

## ピアの登録を解除する {#unregistering-peers}

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_PUBLIC_KEY"
```

ピアが現在のバリデーターである間、またはステークしているバリデーターアカウントに結び付いている間、ネットワークはこの命令を拒否します。NPoS のバリデーターは、先に離脱し、無効化の高さまで待つ必要があります。

ピアの登録を解除すると、そのコンセンサス鍵が無効になります。プロセスは停止しません。接続も遮断するには、他のノードで `network.deny_keys` にその鍵を追加し、それらのノードを再起動してください。

許可型ネットワークでは、バリデーターが不正な動作をしても、投票で除外することはできません。障害のあるバリデーターが `f` 以下であれば、ネットワークは動作し続けます。そのバリデーターを置き換える必要がある場合は、それを除いた新しいネットワークを作成してください。
