---
translation_locale: ja
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Taira に接続する {#connect-to-taira}

## 達成できること {#outcome}

Taira に到達できることを確認し、ローカルのクライアント設定から正規の I105 アカウント ID を導出し、署名者にテストネットの XOR を入金して、手数料を見積もったテストトランザクションを 1 つ送信します。このレシピが Minamoto に書き込みを送信することはありません。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Python 3.11 以降、および [Iroha 3 のインストール](/ja/get-started/install-iroha.md)で用意した `iroha` と `kagami` のバイナリ。
- Taira のチェーン、ネットワーク ID、エンドポイント、アカウントプロファイル、専用のテストネット鍵を使って作成した `taira.client.toml`。[Taira クライアント設定を作成する](/ja/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)の手順に従い、ファイルとその鍵をソース管理に含めないでください。

## 手順 {#steps}

### 1. 生存確認と準備状態を区別する {#_1-separate-liveness-from-readiness}

`/livez` と `/readyz` はプレーンテキストのプローブで、`/status` は JSON を返します。稼働中のノードがまだコンセンサスに参加できない場合、`/readyz` が `503` を返すのは正常な動作です。

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

`/livez` は、プロセスが応答するかどうかの判断にのみ使用してください。トラフィックの受け入れ判断には `/readyz` を使用します。応答は、`Ready`、または理由を示す 1 文を伴う `503` です。

### 2. 公開診断を実行する {#_2-run-the-public-diagnostics}

この確認は読み取り専用で、署名者の設定を読み込みません：

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

doctor が DNS、TLS、チェーン、またはエンドポイントの重大な障害を報告した場合は、書き込みに進まないでください。公開キューの飽和は一時的なものです。しばらく待ってから、回数を制限したポリシーで再試行してください。

### 3. シークレットを表示せずに Taira アカウント ID を導出する {#_3-derive-the-taira-account-id-without-printing-a-secret}

設定から公開鍵だけを読み取り、Taira の I105 プロファイルでエンコードします。アカウント ID にドメインは含まれません。

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

出力は、ドメインを含まない正規の I105 アドレスです。`wallet@payments.universal` のような名前はエイリアスであり、厳密なアカウントフィールドで使用する前に解決する必要があります。

### 4. テストネットの XOR を請求する {#_4-claim-testnet-xor}

Taira は手数料を XOR（`xor#universal`）で請求します。フォーセットのポリシーを読み取り、署名済みの請求を準備して送信してください。アカウントが存在しない場合はフォーセットが作成し、請求にかかる手数料もフォーセットが支払います。

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` は、フォーセットのプルーフオブワークのパズルを解き、署名済みの請求を新しいディレクトリに保存します。`submit` はそれを送信し、結果を待ちます。その後、残高を読み取ります：

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` に続けて `musubi wallet fund` を実行すると、Musubi が管理する鍵を使って、同じ作業を 2 つのコマンドで行えます。

## 確認する {#verify}

ログ命令を送信し、JSON レシートを保管して、Applied になりファイナリティに達するまで待ちます。明示的に指定した `--fee-payer authority` は署名対象の一部であり、CLI は署名の前に正確な手数料の見積もりを取得します。`--no-wait` を省略すると、送信コマンドは確認されるまで待機します。明示的にステータスを読み取ることで、パイプラインの最終状態を証明できます。

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

最後のコマンドが成功するのは、トランザクションが終端状態の `Applied` に達した後だけです。ハッシュはテストの証拠として保管してください。秘密鍵やクライアント設定全体を一緒に保存しないでください。

## トラブルシューティング {#troubleshooting}

- `/livez` と `/status` が動作していても、`/readyz` が `503` を返すことがあります。ノードの準備が整うまで待ってください。鍵を再生成しても、準備状況は変わりません。
- フォーセットの `404` は、そのデプロイ環境にフォーセットがないことを意味します。`502` やタイムアウトは公開サービス側の障害なので、後で再試行してください。`submit` が中断された場合は、別の請求を準備する前に `taira account faucet resume --journal ./taira-faucet-journal` を実行してください。
- ネットワーク ID のエラーは、Taira がリセットされたか、設定が別のネットワーク用であることを意味します。`network_id` を、運用者が公開している値と比較してください。
- I105 のプレフィックスのエラーは、公開鍵が誤ったプロファイルでエンコードされたことを意味します。`iroha tools address convert --profile taira` を再実行してください。
- 手数料の見積もりが拒否された場合、通常は、認可主体に XOR がないか、手数料の支払者が明示的に選択されていません。
- このテストが成功した後でも、登録、ミント、名前空間の管理は拒否されることがあります。これらの操作には個別のランタイム権限が必要です。Taira での権限が付与されていない場合は、生成されたローカルネットワークでリハーサルしてください。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおける Taira CLI の診断機能とフォーセットのソース](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [固定されたコミットにおける明示的な手数料の選択と CLI による送信のソース](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Taira のアカウントとフォーセットのガイド](/ja/get-started/sora-nexus-dataspaces.md)
- [クライアント設定](/ja/guide/configure/client-configuration.md)
- [トランザクション](/ja/blockchain/transactions.md)
