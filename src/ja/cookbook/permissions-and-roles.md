---
translation_locale: ja
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# 権限とロール {#permissions-and-roles}

## 達成できること {#outcome}

2 つ目のアカウントに、自分のアカウントのメタデータの更新だけを許可します。範囲を限定した 1 つの権限を直接付与し、委任された書き込みができることを確かめてから、権限を取り消します。その後、同じ権限を再利用可能なロールに入れます。

## 前提条件 {#prerequisites}

- [Iroha の起動](/ja/get-started/launch-iroha.md)で生成したローカルネットワークとその `./localnet/client.toml`、および `iroha` と `kagami` のバイナリ。
- `jq`.
- ロールのステップでは、`CanManageRoles` を持つ署名者。この権限はジェネシスで付与されますが、生成されたローカルネットワークには含まれていません。[ジェネシスの設定](/ja/guide/configure/genesis.md)を参照してください。

共有するアカウントは、ネットワークのクライアントアカウントです。委任先を作成し、手数料用の XOR をいくらか送ってください。この移転によって、アカウントの登録も行われます：

```bash
CONFIG=./localnet/client.toml
TARGET_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")"
TARGET_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$TARGET_KEY")"

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir ./localnet/permission-accounts --names delegate
DELEGATE_CONFIG=./localnet/permission-accounts/delegate.toml
DELEGATE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$DELEGATE_CONFIG")"
DELEGATE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$DELEGATE_KEY")"

iroha --config "$CONFIG" --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$TARGET_ACCOUNT" --to "$DELEGATE_ACCOUNT" --quantity 100
```

## 手順 {#steps}

### 1. 1 つのアカウントに範囲を限定した権限を付与する {#_1-grant-a-permission-scoped-to-one-account}

権限トークンは、型付きの JSON オブジェクトです。アカウントは、I105 ID として `payload` の中に入れてください。この厳密なフィールドでは、エイリアスは無効です。

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

アカウントは自身のメタデータを管理しているため、管理者がいなくても、この権限を別のアカウントに付与できます。

### 2. 委任された権限を使用する {#_2-exercise-the-delegated-permission}

書き込みには、委任先の署名者と手数料残高を使用してください。JSON 値は標準入力から読み取られます。

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. 権限をロールに入れる {#_3-put-the-permission-in-a-role}

ロールは、名前の付いた権限の集まりです。複数のアカウントに同じアクセス権が必要な場合に使用します。署名者には `CanManageRoles` が必要です。`ledger role register` は、空のロールを作成して署名者に割り当てます。続くコマンドで、権限を追加し、ロールを委任先に割り当てます：

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Rust クライアントでも同じモデルを利用できます。ここで、`client` は `registrar_account` として署名する `iroha::blocking::Client` です。このアカウントは、CLI の手順と同様に、ロールの最初の所有者になります。3 つのアカウント変数は、すべて解析済みの `AccountId` の値です：

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_executor_data_model::permission::account::CanModifyAccountMetadata;

let role_id: RoleId = "cookbook_metadata_editors".parse()?;
let role = Role::new(role_id.clone(), registrar_account).add_permission(
    CanModifyAccountMetadata {
        account: target_account.clone(),
    },
);

client.submit_all::<InstructionBox>(
    [
        Register::role(role).into(),
        Grant::account_role(role_id, delegate_account).into(),
    ],
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### 4. アクセス権を取り消す {#_4-revoke-the-access}

権限とロールに有効期限はありません。アクセスが不要になったら取り消してください：

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

ロールを作成していない場合は、2 番目のコマンドを省略してください。

## 確認する {#verify}

ステップ 2 の後、権限と、委任先が書き込んだ正確な値を読み取ります：

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

権限の一覧には、`TARGET_ACCOUNT` に範囲を限定した `CanModifyAccountMetadata` が含まれている必要があり、メタデータの読み取りは `"delegated"` を返す必要があります。

ステップ 3 の後、割り当ての両側を読み取ります：

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

ステップ 4 の後、ステップ 2 の書き込みを繰り返します。ネットワークはこれを拒否しなければなりません。

## トラブルシューティング {#troubleshooting}

- `Can't register role` は、署名者に `CanManageRoles` がないことを意味します。範囲を限定した権限を、より広い権限に置き換えないでください。ネットワークの運用者に付与を依頼してください。
- 権限の付与時にその権限名を示すエラーが出た場合、署名者がペイロード内のオブジェクトを管理していないことを意味します。この権限を他に渡せるのは、対象のアカウント、またはすでにその権限を持つアカウントだけです。
- ペイロードの解析エラーは、通常、`account` が `payload` と同じ階層に置かれたこと、I105 ID の代わりにエイリアスが指定されたこと、または JSON 値が二重に引用符で囲まれたことを意味します。
- 手数料による拒否の原因は、そのステップを送信した署名者にあります。管理者と委任先には、それぞれ個別に入金してください。
- 別のアカウントのロールまたは権限を読み取るには、そのアカウントに対する `CanReadAccountData`、または `CanReadAllLedgerData` が必要です。
- クリーンアップするには、まず `account role revoke` を実行し、次に `ledger role permission revoke` を実行し、最後に `ledger role unregister` を実行してください。各操作は別々の書き込みで、`--fee-payer authority` を含める必要があります。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおけるロールの統合テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [固定されたコミットにおける権限の統合テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [固定されたコミットにおける組み込み権限のデータモデル](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [権限とロール](/ja/blockchain/permissions.md)
- [権限トークンのリファレンス](/ja/reference/permissions.md)
- [メタデータ](./metadata.md)
