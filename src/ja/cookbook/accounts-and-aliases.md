---
translation_locale: ja
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# アカウントとエイリアス {#accounts-and-aliases}

## 達成できること {#outcome}

ドメインを含まない正規の I105 アカウント ID と、それとは別に結び付けられる `treasury@payments.universal` のような人が読めるエイリアスを、安全に扱います。Taira のアカウントを調べ、自分の正規 ID を導出し、エイリアスを解決します。ローカルネットワークでは、2 つ目のアカウントの登録と、自分のアカウントへのエイリアスの設定も行います。

## 前提条件 {#prerequisites}

- `curl`、`jq`、Python 3.11 以降、および現在の `iroha` CLI。
- 自分のアカウントを確認する場合は、[Taira に接続する](./connect-to-taira.md)で作成した `taira.client.toml`。
- アカウント固有の読み取りの成功を期待する場合は、Taira のフォーセット、またはネットワークのガバナンス管理下のオンボーディング経路で、事前に準備されたアカウント。
- 書き込みを行うステップでは、[Iroha の起動](/ja/get-started/launch-iroha.md)で作成したローカルネットワークと、`kagami` および `musubi` のバイナリ。

## 手順 {#steps}

### 1. Taira の正規アカウントを確認する {#_1-inspect-canonical-accounts-on-taira}

公開のアカウント一覧は、常に正規の I105 ID を返します。エイリアスは任意です。取得するには `select` で指定してください：

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id` の ID は、厳密なアカウントフィールドで有効です。ドメインを付け加えないでください。エイリアスは利用者向けの検索キーであり、別の正規の識別情報ではありません。

### 2. Taira の I105 ID を導出して正規化する {#_2-derive-and-normalize-your-taira-i105-id}

ローカルの設定からは、公開鍵だけを読み取ってください。同じ公開鍵でも、公開ネットワークのプロファイルごとにエンコード結果が異なるため、`taira` を明示的に選択します。

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

正規化された値は `TAIRA_ACCOUNT_ID` と同じになるはずです。この ID は公開鍵へのコミットメントです。アカウントを識別しますが、鍵そのものは明らかにしません。

### 3. アカウントとその資産を読み取る {#_3-read-the-account-and-its-assets}

アカウントが準備できたら、直接照会し、件数を制限した資産のページを一覧表示します。I105 の値は、パスで使用する前に URL エンコードしてください。

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

最後のページでは `next_cursor` が `null` になります。それ以外の場合は、その値を `cursor` として渡してください。

### 4. アカウントに結び付けられたエイリアスを調べる {#_4-look-up-aliases-bound-to-the-account}

リバースリゾルバーは、1つの正確な正規アカウントIDを受け入れます。パブリックデータスペースの行はリクエスト署名ヘッダーなしで読み取ることができます。制限付きデータスペースは、認証された署名付きリクエストが必要です。

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

`total: 0` は有効な結果です。アカウントにエイリアスは必須ではありません。バインディングが存在する場合は、その正確な完全修飾エイリアスを解決し、返されたアカウント ID を比較します：

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. ローカルネットワークにアカウントを登録する {#_5-register-an-account-on-a-local-network}

Kagami は、新しい鍵を持つクライアント設定を作成できます。次のコマンドは、`alice` の設定を `./localnet/clients/alice.toml` に作成します。出力ディレクトリは新規または空である必要があるため、後で設定を追加するときは別の `--out-dir` を使用してください：

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` は、生成されたローカルネットワークのアドレスプレフィックスです。秘密鍵を破棄した ID を登録すると、使用できないアカウントが作成されます。`alice.toml` は、他のローカルの鍵と一緒に保管してください。

### 6. ローカルネットワークでエイリアスを結び付ける {#_6-bind-an-alias-on-a-local-network}

エイリアスは、ドメインと同様にリースされる名前です。まず、エイリアスを置くドメインを取得します：

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

次に、クライアントアカウントのエイリアス `treasury@docs.universal` を記述します。見積もりガードは、賃料の上限を設定し、受け入れる価格ポリシーを指定します：

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` は、アカウントエイリアスの価格ポリシーの ID です。変更のプランを作成し、見積もられた賃料を確認して、1 分以内にプランを適用します：

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

解決された `account_id` は `OWNER` の値になります。

::: warning 権限の境界

Taira のフォーセットは請求者のアカウントを用意できますが、アカウントの登録やエイリアスの管理を行う一般的な権限を付与するわけではありません。別のアカウントを登録するには `CanRegisterAccount` が必要な場合があります。エイリアスには、有効なリースと、そのドメインまたはデータスペースに対する権限も必要です。

:::

## 確認する {#verify}

設定の公開鍵、I105 エンコーディング、エイリアスのバインディングが、すべて 1 つの正規のアカウント ID に行き着くことを確かめます：

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

正規のアカウント ID を保存してください。署名、権限、トランザクションの命令には正規の ID を使用します。エイリアスは、アプリケーションの境界で解決してください。操作に使用した正規のアカウント ID を保持してください。

## トラブルシューティング {#troubleshooting}

- 解析エラーやプレフィックスのエラーは、通常、アドレスが別のネットワークプロファイル向けにエンコードされていることを意味します。`--profile taira` を使って正規化し、一致しないものは拒否してください。
- アカウントの `404` は、そのアカウントがまだ存在しないことを意味します。書き込みを送信する前に、フォーセットの請求を完了してください。
- 逆引きリゾルバーが返す `total: 0` は、表示可能なエイリアスがバインドされていないことを意味します。アカウントの検索に失敗したわけではありません。
- `401` または `403` がエイリアス経路から返される場合、それは制限されたデータスペースまたは十分な正確な解決権限がないことを示します。フォールバックとして広範なプレフィックス検索を使用しないでください。
- 正規の I105 ID が必要な場所のすべてで、読みやすい `name@domain.dataspace` 形式の値が受け付けられるわけではありません。先に解決してください。
- ローカルでのアカウント登録は成功するのに Taira では拒否される場合、違いは認可にあります。`CanRegisterAccount` を取得してください。検証を回避するためにアカウント ID を変更しないでください。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおける正規のアカウントアドレスの実装](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- 固定されたソースコードのリビジョンでの [アカウントエンドポイントの Torii スモークテスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) と [エイリアスルートのテスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [アカウント](/ja/blockchain/accounts.md)
- [データモデルのエイリアス](/ja/blockchain/data-model.md#aliases)
- [命名規則](/ja/reference/naming.md)
- [権限トークン](/ja/reference/permissions.md)
