---
translation_locale: ja
translation_source: /guide/configure/peer-management.md
translation_source_hash: 3d60b79c64b37fa9ea7ef5697e739de90ecce967c0950befdf6328597a5eff00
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

オブザーバーには、登録も票も必要ありません：

1. 新しいホストで `kagami node init` を実行します。
2. 同じ 4 つのネットワークファイルを、そのノードディレクトリにコピーします。
3. その `config.toml` で役割を設定します：

   ```toml
   [sumeragi]
   role = "observer"
   ```

4. `iroha3d --config node/config.toml` で起動します。

オブザーバーの所有証明を `trusted_peers_pop` に追加しないでください。このリストに記載するのは、バリデーターだけです。証明のない信頼済みピアは、オブザーバーとして扱われます。

ノードに接続できるピアを制限するには、`network.allowlist_only = true` を設定し、許可するピアの公開鍵を `network.allow_keys` に列挙します。`network.deny_keys` は、個々のピアをブロックします。

## ピアを登録する {#registering-peers}

NPoS ネットワークは、新しいバリデーター候補を受け入れます。まず候補の鍵をオンチェーンに登録し、次に、その運用者がバリデーターとして登録してステークする必要があります。その後は、次の選出で選ばれる可能性があります。

### 1. ユーザーに権限を付与する {#_1-grant-the-user-permissions}

ピアを登録するアカウントには、適切な `Permission` が必要です。

::: info

既定のエグゼキューターは、ピアの登録と登録解除に `CanManagePeers` 権限トークンを使います。この権限の付与はジェネシスでのみ受け付けられるため、ネットワークを作成する前に、ピアを管理するアカウントを決めてください。

:::

権限とロールについては、[別の章](/ja/blockchain/permissions.md)で詳しく説明しています。

### 2. ピアをセットアップする {#_2-set-up-a-peer}

新しいノードを[オブザーバーを追加する](#add-an-observer)の説明に従って準備しますが、`role` は既定の `validator` のままにします。ノードは、選出で選ばれるまで、投票せずにチェーンに追従します。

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
