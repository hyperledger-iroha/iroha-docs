---
translation_locale: ja
translation_source: /blockchain/permissions.md
translation_source_hash: 6a504fbc456ea4448be0ce746ac7ab9993e54819d42f9d1fb8855856882b41ab
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# 権限 {#permissions}

アカウントがブロックチェーン上でさまざまな操作（資産のミントやバーンなど）を行うには、権限トークンが必要です。

ユーザーに付与される権限については、パブリックブロックチェーンとプライベートブロックチェーンで違いがあります。パブリックブロックチェーンでは、ほとんどのアカウントが同じ権限を持ちます。プライベートブロックチェーンでは、ほとんどのアカウントは、該当する権限が明示的に付与されていない限り、与えられた権限の範囲を超える操作はできないものと想定されます。

ある操作を行う権限を持つとは、対応する `Permission` をアカウントが持っていることを意味します。権限は、直接付与することも、権限の集合をまとめた [`Role`](#permission-groups-roles) を通じて付与することもできます。権限の付与には `Grant` 命令を使います。権限とロールに有効期限はありません。削除するには `Revoke` 命令を使ってください。

## 権限トークン {#permission-tokens}

権限トークンは、有効なエグゼキューターが定義する型付きオブジェクトです。`CanManagePeers` のようにグローバルなトークンもあれば、アカウント、資産、資産定義、ドメイン、NFT、ロール、トリガーなど、特定の台帳オブジェクトに範囲が限定されたトークンもあります。

トークンには `name` と `payload` があります。ペイロードはパラメーターを運びます。各種の権限トークンで使うペイロードの例を示します：

- 特定のアカウントのメタデータを変更する権限を付与するトークンには、`account` フィールドが含まれます：

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- 特定の資産定義の資産を移転する権限を付与するトークンには、`asset_definition` フィールドが含まれます：

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- `CanManagePeers` のようなグローバルなトークンにはフィールドがないため、ペイロードは `null` です：

  ```json
  null
  ```

各トークンは、それが指すオブジェクトだけに適用されます。ある資産定義のトークンは、別の定義には適用されません。

### 事前設定された権限トークン {#pre-configured-permission-tokens}

事前に設定された権限トークンの一覧は、[リファレンス](/ja/reference/permissions)の章にあります。

### 権限を付与できるアカウント {#who-can-grant-a-permission}

権限を付与できるのは、次の 2 つの場合です：

- トークンが指すオブジェクトを所有している場合。たとえば、資産定義の所有者は、別のアカウントにその資産のミントを許可できます。また、アカウントの所有者は、別のアカウントに自身のメタデータの変更を許可できます。
- 同じトークンをすでに持っている場合。ほとんどのトークンは、この方法で他のアカウントに渡せます。

より厳格なトークンもあります。たとえば、決済への同意を付与できるのは、残高の所有者だけです。`CanManagePeers`、`CanManageRoles`、`CanUpgradeExecutor` など、特に強力なトークンは、ジェネシスブロックでのみ付与できます。これらの例外は、[リファレンス](/ja/reference/permissions.md#who-can-grant-a-token)に一覧があります。

資産定義の所有者は、給与担当者に特定の受取人1人に限ってミントを許可できます。別の受取人へのミントが拒否されることをテストし、ロールを通じてより広い権限が付与されていないか確認してください。所有者自身にも承認を義務付けるには、すべてのミント経路に適用されるエグゼキュータのポリシーが必要です。

```rust
use iroha_data_model::isi::Grant;
use iroha_executor_data_model::permission::asset::CanMintAssetToAccount;

let grant = Grant::account_permission(
    CanMintAssetToAccount {
        asset_definition: points_id,
        account: beneficiary_id,
    },
    payroll_id,
);
```

## 権限グループ（ロール） {#permission-groups-roles}

権限の集合を**ロール**と呼びます。権限トークンと同様に、ロールは `Grant` 命令で付与し、`Revoke` 命令で取り消すことができます。

アカウントにロールを付与する前に、そのロールを登録しておく必要があります。

ロールは、複数のアカウントに同じ権限の集合を与える場合に便利です。ロールを 1 回登録し、ロールに権限を付与してから、個々のアカウントに対してロールを付与または取り消します。

ロールには、次のルールが適用されます：

| 操作 | 署名者に必要なもの |
| --- | --- |
| ロールを登録する | `CanManageRoles` と、ロールに含まれるすべての権限を付与できる資格 |
| ロールの登録を解除する | `CanManageRoles` |
| ロールを付与する、または取り消す | ロール自体と、それに含まれるすべての権限を付与できる資格 |
| ロールに権限を追加する、または削除する | ロール自体と、その権限を付与できる資格 |

### 新しいロールを登録する {#register-a-new-role}

新しいロールを登録してみましょう。このロールを付与すると、別のアカウントが Mouse のアカウントの[メタデータ](/ja/blockchain/metadata.md)にアクセスできるようになります。Mouse は `CanManageRoles` を持ち、この命令に署名します。`Role::new` の 2 番目の引数は、ロールを最初に受け取るアカウントです：

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
client.submit(
    Register::role(role),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### ロールを付与する {#grant-a-role}

ロールを登録すると、Mouse はそれを Alice に付与できます：

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

どちらのサンプルでも、`client` は、Mouse のアカウントで設定した Rust SDK の `Client` です。作成方法は [Rust ガイド](/ja/guide/tutorials/rust.md)を参照してください。

## 権限バリデーター {#permission-validators}

権限は、必要な権限トークンを持つアカウントだけが、保護された操作を実行できるようにするためのものです。既定のエグゼキューターは、命令やクエリを実行する前に権限を確認します。

既定のトークンは、台帳の領域ごとに分類されています：

- ピアの管理
- ドメインとアカウント
- 資産、NFT、エスクロー
- トリガー
- ロールと権限
- エグゼキューター／ランタイム、証明、ブリッジ、SORA Nexus モジュール

トークンの正確な一覧は、ソースコードに基づく[権限トークンのリファレンス](/ja/reference/permissions.md)にあります。

### ランタイムバリデーター {#runtime-validators}

権限の確認は、有効なエグゼキューターが強制します。既定のエグゼキューターは、組み込みの権限バリデーターとトークン定義を提供します。ネットワークは、使用するエグゼキューターをアップグレードすることで、ポリシーを変更できます。

エグゼキューターは、操作を許可するか、理由を示して拒否します。トランザクション内の命令が 1 つでも拒否されると、トランザクション全体が拒否され、その変更はどれも適用されません。

既定のエグゼキューターは、自身が知っている命令だけを受け入れます。別のエグゼキューターが必要な命令は、[命令リファレンス](/ja/reference/instructions.md#availability)に記載されています。

[エグゼキューターと権限ポリシー](/ja/blockchain/executor.md)では、権限の付与で十分な場合、新しいエグゼキューターが必要な場合、変更のレビュー方法を説明しています。

## 対応しているクエリ {#supported-queries}

権限トークンとロールは、照会できます。

ロールに関するクエリ：

- [`FindRoles`](/ja/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/ja/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/ja/reference/queries.md#accounts-and-permissions)

権限トークンに関するクエリ：

- [`FindPermissionsByAccountId`](/ja/reference/queries.md#accounts-and-permissions)
