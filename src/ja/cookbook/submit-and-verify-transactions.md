---
translation_locale: ja
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# トランザクションを送信して検証する {#submit-and-verify-transactions}

## 達成できること {#outcome}

Taira のトランザクションを事前に検査し、正確な手数料の見積もりを受け入れ、署名して送信し、Applied で確定するまで待ってから、コミット済みのトランザクションをハッシュで検証します。

<FlowScene name="feeQuote">

1. クライアントは、未署名のトランザクションを Torii に送信し、手数料の見積もりを要求します。
2. Torii は正確な手数料を返します。
3. クライアントは、見積もりをトランザクションに追加して署名します。
4. クライアントは、署名済みトランザクションを 1 回だけ送信します。
5. バリデーターが、そのトランザクションをブロックにコミットします。
6. クライアントは、`Applied` を読み取るまでステータスを問い合わせます。

</FlowScene>

## 前提条件 {#prerequisites}

- [Taira に接続する](./connect-to-taira.md)で作成した、資金のある `taira.client.toml` と `TAIRA_ACCOUNT_ID`。
- 現在の `iroha` CLI と `jq`。
- 使い捨ての Taira の署名者。その鍵や、ここで使う書き込みコマンドを、Minamoto で再利用しないでください。

## 手順 {#steps}

### 1. エンドポイント、認可主体、手数料残高を事前に確認する {#_1-preflight-the-endpoint-authority-and-fee-balance}

まずキューのスナップショットを読み取り、次に、認可主体の手数料用残高が確認できることを確かめます。

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

アカウントまたは手数料残高がない場合は、ここで中止してください。認可主体が支払えない場合、有効な命令であっても手数料の受け入れ検査を通過できません。

### 2. 見積もりと署名を行い、一度だけ送信する {#_2-quote-sign-and-submit-once}

CLI は、手数料の見積もりのために正確な未署名のペイロードを送信し、受け入れた支払いインテントをトランザクションに結び付け、署名して送信します。JSON モードでは、トランザクションハッシュ、署名済みトランザクション、受け入れた見積もりがまとめて返されます。

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

このレシピでは `--no-wait` を使用しないでください。コマンドは、確認が取れるまで待ってから、成功のレシートを書き出します。

### 3. パイプラインの終了状態を待つ {#_3-wait-for-terminal-pipeline-state}

HTTP での受け付けやキューへの受け入れから成功を推測せず、型付きのステータスヘルパーを使用してください。`--wait` を付けると、コマンドはネットワーク全体に問い合わせ、トランザクションが Applied になった場合にのみ成功します。

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` と `Expired` は最終的な失敗であり、再試行できる成功状態ではありません。トランザクションを変更または再構築する前に、その理由を記録してください。

### 4. 保存されたトランザクションを読み取る {#_4-read-the-stored-transaction}

パイプラインステータスからは、処理が終了したかどうかがわかります。トランザクションのクエリでは、受け入れられたトランザクションが同じハッシュで保存されていることを検証します。

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

エクスプローラーは、同じトランザクションを確認するもう 1 つの読み取り専用の手段です。ハッシュは、チェックサムを付けた大文字の `hash:<HEX>#<CHECKSUM>` という形式で表示されます。

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

独自の命令を送信するには、命令の JSON 配列を `tx stdin` にパイプで渡します。CLI のどの書き込みコマンドも、`--emit-instructions` を付けると、命令を送信せずに出力します。`--stdin-instructions` は、パイプで渡された命令を、コマンド自体の命令の前に置きます。次の例は、2 つの命令を 1 つのアトミックなトランザクションで送信します：

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

状態を変更する命令では、最後に、変更されたオブジェクトを照会してください。[メタデータ](./metadata.md)、[代替可能資産](./fungible-assets.md)、[NFT](./nfts.md) のレシピには、このような事後の状態の読み取りが含まれています。

## 確認する {#verify}

3つのレコードがすべて同じ暗号ハッシュで一致していること、およびエクスプローラーが `Rejected` ではなく `Committed` を報告していることを確認してください:

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

送信のレシートと最終ステータスを、テストの証拠として保管してください。これらに含まれるのは公開されるトランザクションの情報であり、署名鍵は含まれません。

## トラブルシューティング {#troubleshooting}

- HTTP の `202` またはキュー待ちのステータスが証明するのは、受け入れられたことだけです。Applied、Rejected、Expired のいずれかになるか、上限として定めたタイムアウトに達するまで、型付きのステータスをポーリングし続けてください。
- 送信処理がハッシュを返した後にタイムアウトした場合は、別のトランザクションを作成する前にそのハッシュを照会してください。確認せずに再送信すると、手数料見積もり済みで署名済みの新しいペイロードが作成されます。
- 二重に送信してはならない支払いの場合は、`tx prepare --journal <DIR> < instructions.json` で署名してから、`tx submit --journal <DIR>` で送信してください。中断した後は、`tx resume` が同じ署名済みトランザクションの追跡を続けます。新しいトランザクションを送信することはありません。
- 手数料の見積もりは、署名の前に拒否されることがあります。`--fee-payer authority`、認可主体の XOR 残高、ネットワーク ID を確認してください。
- `Rejected` は、通常、命令の検証、権限、手数料、または古い状態に問題があることを示します。これは実行が失敗したことを示すコミット済みの証拠であり、トランスポート層の再試行対象として分類し直さないでください。
- Applied の直後にエクスプローラーが `404` を返す場合、接続先のノードが 1 ブロック遅れている可能性があります。読み取りを再試行してください。トランザクションを再送信しないでください。
- 特権的な命令が、生成したローカルネットワークでは動作するのに Taira では拒否される場合は、Taira の正確な権限、またはガバナンス管理下の名前空間の割り当てを取得してください。ローカルでの結果によって、公開ネットワークでの権限が与えられることはありません。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおけるトランザクションの送信と手数料の見積もりの実装](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [固定されたコミットにおけるトランザクションの確認の実装とテスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [トランザクション](/ja/blockchain/transactions.md)
- [CLI ガイド](/ja/get-started/operate-iroha-via-cli.md)
- [Torii エンドポイント](/ja/reference/torii-endpoints.md)
