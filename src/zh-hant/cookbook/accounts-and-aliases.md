---
translation_locale: zh-hant
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# 帳戶與別名 {#accounts-and-aliases}

## 成果 {#outcome}

安全地使用不含網域的規範 I105 帳戶 ID，以及另行繫結的易讀別名，例如 `treasury@payments.universal`。您將檢視 Taira 帳戶、衍生自己的規範 ID，並解析別名。在本機網路上，您還會註冊第二個帳戶，並為自己的帳戶指定別名。

## 先決條件 {#prerequisites}

- `curl`、`jq`、Python 3.11 或更新版本，以及目前的 `iroha` CLI。
- 檢視您自己的帳戶時，需要來自[連線至 Taira](./connect-to-taira.md) 的 `taira.client.toml`。
- 在預期帳戶專屬的讀取能夠成功之前，需要先透過 Taira 水龍頭或網路受治理的開通流程備妥帳戶。
- 寫入步驟需要[啟動 Iroha](/zh-hant/get-started/launch-iroha.md) 中的本機網路，以及 `kagami` 與 `musubi` 二進位檔。

## 步驟 {#steps}

### 1. 檢視 Taira 上的規範帳戶 {#_1-inspect-canonical-accounts-on-taira}

公開帳戶清單一律回傳規範 I105 ID。別名是選用的。使用 `select` 要求取得別名：

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

從 `.id` 取得的 ID 可用於嚴格的帳戶欄位。不要在其後附加網域。別名是供使用者查詢的鍵，而不是另一個規範身分。

### 2. 衍生並規範化您的 Taira I105 ID {#_2-derive-and-normalize-your-taira-i105-id}

只從本機設定讀取公鑰。相同的公鑰在不同的公開網路設定檔中會有不同的編碼，因此請明確選取 `taira`。

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

正規化後的值應與 `TAIRA_ACCOUNT_ID` 完全相同。該 ID 是對公鑰的承諾：它可識別帳戶，但不會透露金鑰。

### 3. 讀取帳戶及其資產 {#_3-read-the-account-and-its-assets}

帳戶開通之後，直接查詢該帳戶，並列出有界的一頁資產。在路徑中使用 I105 值之前，先對該值進行 URL 編碼。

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

在最後一頁，`next_cursor` 為 `null`。否則，將其作為 `cursor` 傳回。

### 4. 查詢繫結至帳戶的別名 {#_4-look-up-aliases-bound-to-the-account}

逆解析器接受一個準確的規範帳戶 ID.公開資料空間行可以在沒有請求籤名標題的情況下讀取;限制的資料空間需要授權簽署的請求.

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

`total: 0` 是有效的結果：帳戶不一定需要別名。如果存在繫結，請解析其確切的完整限定別名，並比較回傳的帳戶 ID：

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

### 5. 在本機網路上註冊帳戶 {#_5-register-an-account-on-a-local-network}

Kagami 可以使用新金鑰建立用戶端設定。下列命令會在 `./localnet/clients/alice.toml` 中為 `alice` 建立一份設定。輸出目錄必須是新目錄或空目錄，因此之後建立更多設定時，應使用另一個 `--out-dir`：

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

`753` 是所產生本機網路的位址前綴。如果某個 ID 的私鑰已遭丟棄，註冊該 ID 只會建立無法使用的帳戶，因此應將 `alice.toml` 與您的其他本機金鑰一併保存。

### 6. 在本機網路上繫結別名 {#_6-bind-an-alias-on-a-local-network}

別名與網域一樣，是租用的名稱。首先取得一個用來容納別名的網域：

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

接著為用戶端帳戶描述別名 `treasury@docs.universal`。報價保護值會限制租金上限，並指定您接受的價格政策：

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

`4097` 是帳戶別名價格政策的 ID。規劃變更、查看報價中的租金，並在一分鐘內套用計畫：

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

解析出的 `account_id` 就是 `OWNER` 的值。

::: warning 權限邊界

Taira 水龍頭可以為申領者佈建帳戶，但這並不會授予一般的帳戶註冊或別名管理權限。註冊另一個帳戶可能需要 `CanRegisterAccount`。別名還需要有效的租用，以及對其網域或資料空間的管理權限。

:::

## 驗證 {#verify}

證明設定中的公鑰、I105 編碼與別名繫結都指向同一個規範帳戶 ID：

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

儲存規範帳戶 ID。簽章、權限與交易指令應使用規範 ID。在應用程式邊界解析別名，並保留該操作所使用的規範帳戶 ID。

## 疑難排解 {#troubleshooting}

- 剖析錯誤或前綴錯誤通常表示位址是為其他網路設定檔編碼的。請使用 `--profile taira` 進行正規化，並拒絕不相符的位址。
- 帳戶回應 `404` 表示該帳戶尚不存在。傳送寫入操作之前，應先完成水龍頭申領。
- 反向解析器回傳 `total: 0` 表示沒有繫結可見的別名，並不是帳戶查詢失敗。
- `401`或`403`來自一個別名路線表示資料空間有限或精確解析許可權不足.不要作為倒退使用寬的前搜尋.
- 在需要規範 I105 ID 的地方，並非都接受可讀的 `name@domain.dataspace` 值。請先解析該值。
- 如果本機的帳戶註冊成功，但 Taira 予以拒絕，差別在於授權。請取得 `CanRegisterAccount`；不要為了繞過驗證而變更帳戶 ID。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的規範帳戶位址實作](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- 固定提交中的[帳戶端點 Torii 冒煙測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs)與[別名路由測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [帳戶](/zh-hant/blockchain/accounts.md)
- [資料模型的別名](/zh-hant/blockchain/data-model.md#aliases)
- [命名慣例](/zh-hant/reference/naming.md)
- [權限權杖](/zh-hant/reference/permissions.md)
