---
translation_locale: ja
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# メタデータ {#metadata}

## 達成できること {#outcome}

Taira でメタデータを読み取り、手数料の支払いを明示したトランザクションでアカウントのメタデータ値を 1 つ設定して検証し、その値を再び削除します。メタデータは、アカウント、ドメイン、資産定義、NFT、またはトリガーに保存される、JSON 値の小さなマップです。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Python 3.11 以降、および現在の `iroha` CLI。
- [Taira に接続する](./connect-to-taira.md)で作成した、資金のある `taira.client.toml`。
- 対象アカウントのメタデータに対する権限。この例では、設定された認可主体自身を対象とします。別のアカウントを対象にするには、対象を正確に指定した権限が必要です。

## 手順 {#steps}

### 1. 署名者なしでメタデータを読み取る {#_1-read-metadata-without-a-signer}

メタデータは、検査済みの `Name` から JSON へのマップです。空のマップや、フィルター後の空の出力は、有効な結果です。

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

メタデータは、説明やインデックス作成のための小さなフィールドに使用してください。大きなペイロードは台帳の外に置き、代わりにダイジェスト、URI、または SoraFS の参照を保存してください。

### 2. 対象アカウントを導出する {#_2-derive-the-target-account}

Taira の設定から公開鍵だけを読み取り、ドメインを含まない正規の I105 形式に変換します。

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. 1 つの JSON 値を設定する {#_3-set-one-json-value}

標準入力から読み取った JSON が、アカウントの `cookbook_profile` の値になります。これは[正規の JSON](/ja/blockchain/metadata.md#json-input-for-the-cli) でなければなりません。つまり、キーを並べ替え、空白を入れず、末尾に改行を付けないでください。グローバルオプションの `--metadata <PATH>` は別の機能で、アカウントではなくトランザクション自体にマップを添付します。

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI は署名前に、Taira の手数料資産で表した正確な手数料の見積もりを提示し、その後送信して、適用済み（Applied）の確定を待ってから戻ります。

::: warning 権限の境界

各オブジェクトを誰が変更できるかは、ネットワークのエグゼキューターが決定します。別のアカウントを更新するには、通常 `CanModifyAccountMetadata` が必要です。ドメイン、資産定義、NFT、トリガーには、それぞれ対象ごとのメタデータ権限があります。ローカルでリハーサルを行うには、`./localnet/client.toml` とそのアカウントの正規の I105 ID を使って、同じコマンドを実行してください。

:::

### 4. キーを削除する {#_4-remove-the-key}

まずコミット済みの値を読み取り、次に別の削除トランザクションを送信します。

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Python アプリケーションで対応する型付きビルダーは、`Instruction.set_account_key_value` と `Instruction.remove_account_key_value` です。[Python チュートリアル](/ja/guide/tutorials/python.md#shared-setup)の待機用ヘルパーを使って送信してください。

## 確認する {#verify}

設定トランザクションの後、`meta get` は `version: 1` を持つオブジェクトを返す必要があります。削除の後は、直接検索しても値が返されてはなりません：

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

別途アカウントを読み取ることで、メタデータのキーが存在しない場合と、ネットワークまたはアカウントの障害とを区別できます。本番環境のコードでは、設定後に JSON 値全体も検証してください。

## トラブルシューティング {#troubleshooting}

- 標準入力には、有効な JSON 値が 1 つだけ含まれている必要があります。文字列には JSON の引用符が必要です。オブジェクトと配列は正しい形式でなければなりません。
- メタデータのキーは `Name` 値であり、解析後は大文字と小文字が区別されます。スキーマを変更するたびにバージョン付きのキーを作成するのではなく、安定したキーの語彙を維持してください。
- `--metadata` はトランザクションのメタデータであり、台帳オブジェクトのメタデータは設定しません。後者には、エンティティの `meta set` サブコマンドを使用してください。
- 書き込みの直後に古い値が返る場合、1 ブロック遅れているノードから読み取った可能性があります。再送信する前に、クエリを再試行してください。
- 権限による拒否は、対象オブジェクトと権限の境界を示します。ローカルでリハーサルするか、正確なトークンを申請してください。アクセス制御を避けるために、非公開のアプリケーションデータを公開のメタデータフィールドに移さないでください。
- 秘密鍵、生の個人識別子、アクセストークン、大きな文書を、決してメタデータに保存しないでください。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおけるメタデータクエリの統合テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [固定されたコミットにおける Python SDK のトランザクションビルダー](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [メタデータ](/ja/blockchain/metadata.md)
- [メタデータと台帳ストレージの選択](/ja/guide/configure/metadata-and-store-assets.md)
- [命令リファレンス](/ja/reference/instructions.md)
- [権限トークン](/ja/reference/permissions.md)
