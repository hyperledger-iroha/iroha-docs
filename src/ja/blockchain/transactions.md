---
translation_locale: ja
translation_source: /blockchain/transactions.md
translation_source_hash: 0d69da8272b9edf46dac7f98045effdf064abdeef65300deb5b85fa99e0fa5f1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# トランザクション {#transactions}

**トランザクション**は、ブロックチェーン上で処理を実行するための、署名済みのリクエストです。実行可能ペイロードは、次のいずれかの形式をとります：

| `Executable` のバリアント | 内容 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Instructions` | 順序付きの[命令](./instructions.md)の列 |
| `ContractCall` | デプロイ済みコントラクトの 1 つのエントリーポイントの呼び出し |
| `Batch` | 命令とコントラクト呼び出しを順序付きで組み合わせたもの |
| `Ivm` | 1 回だけ実行され、デプロイされない IVM バイトコード |
| `IvmProved` | 実行の証明を伴う IVM バイトコード。ネットワークはこれを受け入れず、キューがこの種のトランザクションをすべて拒否します。 |

現在のコントラクト実行モデルについては、[スマートコントラクト](./smart-contracts.md)を参照してください。

トランザクションはアトミックです。すべての命令とコントラクト呼び出しが順番どおりにまとめて有効になるか、どれも有効にならないかのどちらかです。

トランザクションは、状態を変更する処理や実行可能な処理を行います。読み取り専用の調査では、署名済みクエリまたは公開の読み取りエンドポイントを使用し、トランザクションは作成しません。

コミット済みブロックに受け入れられたトランザクションは、実行時に拒否された場合も含めて、その実行結果とともに保存されます。無効なエンベロープや、キューに拒否されたトランザクションなど、ブロックに受け入れられる前に拒否されたリクエストは、ブロックに保存されません。

## トランザクションの内容 {#what-a-transaction-contains}

送信者は次のすべてのフィールドに署名するため、途中で誰かが変更することはできません：

| フィールド | 意味 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain` | ジェネシスブロックから導出された `NetworkId`。あるネットワーク用に署名されたトランザクションは、チェーン ID が同じでも、他のすべてのネットワークで無効 |
| `authority` | トランザクションを送信し、その権限が適用されるアカウント |
| `creation_time_ms` | クライアントがトランザクションを作成した時刻 |
| `time_to_live_ms` | トランザクションが待機できる時間。これを過ぎると期限切れになる。必須で、既定では最長 1 日 |
| `nonce` | 他の内容が同じ 2 つのトランザクションを区別するための、任意の数値 |
| `instructions` | 実行可能ペイロード |
| `fee_payment` | 手数料の支払者と、支払いに同意する上限額 |
| `metadata` | 任意の[メタデータ](./metadata.md) |
| `attachments` | 命令が使う任意の証明 |

`fee_payment` は、認可主体、または台帳上のスポンサープログラムのどちらかを指定します。手数料の種類ごとに請求の上限を設定でき、ガス上限も含みます。ガス上限は、トランザクションがコントラクトまたは IVM バイトコードを実行する場合に必須です。署名はこの上限も対象とするため、トランザクションの費用が、送信者の同意した額を超えることはありません。メタデータキーの `fee_sponsor`、`gas_limit`、`gas_asset_id` は拒否されます。

1 つの鍵で管理されるアカウントは、1 回だけ署名します。マルチシグポリシーを持つアカウントは、ポリシーを満たすのに十分なメンバーの署名を含みます。

ネットワークは、すべてのトランザクションのサイズを制限します。既定値は、ガバナンスが変更できるオンチェーンパラメーターです：

| パラメーター | 既定値 |
| --------------------- | ------- |
| `max_signatures` | 16 |
| `max_instructions` | 100,000 |
| `ivm_bytecode_size` | 4 MiB |
| `max_tx_bytes` | 10 MiB |
| `max_metadata_depth` | 8 |
| `max_time_to_live_ms` | 1 日 |

## トランザクションの処理の流れ {#what-happens-to-a-transaction}

<FlowScene name="transactionStatus">

1. ピアがトランザクションを受け入れ、キューに入れます。
2. バリデーターがキューからトランザクションを取り出し、ブロックに入れます。
3. すべての命令が成功すると、トランザクションは承認されます。
4. 命令が 1 つでも失敗すると、トランザクションは拒否され、手数料を除いて何も変更されません。
5. 有効期間を超えて待機すると、期限切れになり、実行されることはありません。

</FlowScene>

| ステータス | 意味 |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Queued` | ピアがトランザクションを受け入れ、ブロックへの取り込みを待っている |
| `Expired` | 有効期間を超えて待機したため、実行されない |
| `Approved` | ブロック内で正常に実行された |
| `Rejected` | ブロック内で実行され、失敗した。手数料を除いて何も変更されず、理由が保存される |

トランザクションは、そのブロックがコミットされると確定し、ブロックが適用されると、その効果がクエリに反映されます。Rust クライアントの `submit_transaction_and_wait` と `iroha tx status --wait` は、どちらもその時点まで待機します。HTTP リクエストが受け入れられたことは、1 つのピアがトランザクションをキューに入れたことしか意味しません。

プライバシーを保護した資産の移動については、[匿名トランザクション](./anonymous-transactions.md)を参照してください。匿名トランザクションは、アカウント間の公開の残高変更の代わりに、シールドされた資産のノート、コミットメント、ヌリファイア、ゼロ知識証明を使います。

選択された透明な実行の効果に関する証明の証拠については、[FastPQ](./fastpq.md) を参照してください。FastPQ は、通常のトランザクション実行の後に実行ウィットネスを受け取り、対応する状態遷移について、決定論的な証明バッチを構築します。

### マークルツリー（ハッシュツリー） {#merkle-tree-hash-tree}

ハッシュのツリーです。集合全体を送信せずに、1 つの項目が大きな集合に属することを証明します。ブロックヘッダーにはトランザクションのマークルルートが含まれているため、クライアントはトランザクションがブロックに含まれていることを確認できます。詳細は [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree) を参照してください。

葉が3つの場合、最後の葉のハッシュはそのまま上の階層に引き継がれます。検証には兄弟ノードのハッシュが1つ必要です。ルートと葉の数の両方が正しいことも認証済みの情報に基づいて確かめます。中間ハッシュをキャッシュしておくと、以後の証明に必要な計算量を減らせます。実行結果は別途確認してください。

メモリ上では、`MerkleTree` は存在しないノードを `None` で表します。空のスロットもメモリを消費します。存在しないノードの代わりに、すべてのビットがゼロのハッシュを使うことはありません。子ノードが両方とも存在しない場合、親ノードのハッシュ計算を省略します。

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## Taira で試す {#try-it-on-taira}

エクスプローラーのルートを使うと、署名アカウントがなくても、公開 Taira の最近のブロックとトランザクションのステータスを確認できます：

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?limit=3' \
  | jq '{next_cursor, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{next_cursor, txs: [.items[] | {hash, block, status, executable}]}'
```

エクスプローラーは、ハッシュを `hash:<HEX>#<CHECKSUM>` と表記します。詳細ルートが受け取るのは 16 進数の部分だけで、これは CLI と SDK が出力するものと同じです：

```bash
TX_HASH='<HEX>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

ここまでは、まだ読み取り専用です。トランザクションを送信するには、Taira ネットワーク向けの署名済み Norito エンベロープ、手数料の支払い、フォーセットから資金を受け取った Taira アカウントが必要です。

1. [Taira クライアント設定を作成する](/ja/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)
2. [シークレットを表示せずに Taira アカウント ID を導出する](/ja/cookbook/connect-to-taira.md#_3-derive-the-taira-account-id-without-printing-a-secret)
3. [テストネットの XOR を請求する](/ja/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

次に、小さなトランザクションを送信します。`--fee-payer authority` は、署名するアカウントが手数料を支払うことを示します。CLI は、ノードに見積もりを要求し、トランザクションに署名し、適用されるまで待機します：

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

完全なレシピは、[トランザクションを送信して検証する](/ja/cookbook/submit-and-verify-transactions.md)を参照してください。

## オフライントランザクション {#offline-transactions}

Iroha には、2 つのオフライントランザクションのワークフローがあります：

- **オフライン署名**は、署名用デバイスがネットワークから切断されている間に、通常の署名済みトランザクションを作成します。オンラインのクライアントが署名済みエンベロープを Torii に送信するまで、トランザクションは処理されません。そのため、正しいネットワーク ID、認可主体、権限、手数料、トランザクションの有効期間が必要なことに変わりはありません。
- **Kagemusha オフラインキャッシュ**は、オンラインの間にウォレットに資金をチャージし、2 つのウォレットが両方ともオフラインの間に互いに支払えるようにし、後で資金を台帳に戻します。ウォレットがオンラインに戻るまで、台帳からオフラインの支払いは見えません。このワークフローは実装済みですが、実際の資金を扱うことはまだ認定されていません。[オフラインで支払う](/ja/blockchain/payments.md#pay-offline)を参照してください。

## トランザクションを作成する {#create-a-transaction}

次に、`Grant` 命令を使って新しいトランザクションを作成する例を示します。このトランザクションでは、Mouse が、指定されたロール（`role_id`）を Alice に付与しています。[完全な例](./permissions.md#register-a-new-role)を参照してください。

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// Mouse pays the fee. Get charge limits from a fee quote on a fee-paying network.
let fee_payment = FeePaymentIntent::authority(Vec::new(), None);
let grant_role_tx = TransactionBuilder::new(network_id, mouse_id, fee_payment)
    .with_instructions([grant_role])
    .sign(&mouse_private_key);
```

`network_id` は、クライアント設定から取得されます。アプリケーションでは、[Rust チュートリアル](/ja/guide/tutorials/rust.md)のクライアントを使ってください。このクライアントは、手数料の見積もりとトランザクションの送信も行います。
