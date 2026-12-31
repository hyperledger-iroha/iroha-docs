---
translation_locale: ja
translation_source: /blockchain/accounts.md
translation_source_hash: 05ab9cf2fa63de6ce76c3dbfbcb818b80873f8bb83845a47f0a5d7d9ebf2ec88
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# アカウント {#accounts}

アカウントは、トランザクションに署名し、台帳の状態を所有できる認可主体です。`AccountId` は正規の識別子で、ドメインを含みません。アカウントコントローラーから導出され、[I105](/ja/reference/i105.md) として正規の形式でエンコードされます。人が読めるドメインとデータスペースのコンテキストは、別のアカウントエイリアスのバインディングに属します。

## 構造 {#structure}

登録済みの `Account` には、次のものが含まれます：

- `id`：正規の `AccountId`
- `metadata`：任意のアカウントメタデータ
- `label`：省略可能な安定したエイリアス
- `uaid`: SORA Nexus のフローで使う任意の Universal Account ID
- `opaque_ids`：アカウントの UAID に紐づけられた不透明な識別子

アカウントの作成に使用するトランザクションペイロードは `NewAccount` です。登録済みアカウントが使用するものと同じ識別情報、メタデータ、ラベル、UAID、不透明 ID のフィールドと、任意の `controller` を含みます。

`uaid` は正規の `AccountId` を補完するものであり、置き換えるものではありません。SORA Nexus サービスで、データスペースをまたぐ安定したユーザーや組織の識別子、プライバシーを保護した登録、サービスの権限検索が必要な場合に使います。実行環境は UAID とアカウントを1対1で対応付ける索引を維持し、不透明な識別子の関連付けには UAID を必須とし、重複または衝突する不透明な識別子を拒否します。SORA Nexus のサービス層のフローについては、[FHE と UAID](/ja/blockchain/sora-nexus-services.md#fhe-and-uaid)を参照してください。

## アカウントコントローラー {#account-controllers}

コントローラーは、アカウントが操作を認可する方法を定義します。次の 2 種類があります。

| コントローラー | 署名の方法 |
| --- | --- |
| 単一鍵 | 1 つの鍵ペアがアカウントを代表して署名します。既定のクライアント設定は Ed25519 を使用します。 |
| マルチシグ | 複数の鍵が署名します。各鍵には重みがあり、トランザクションには、重みの合計がしきい値に達する署名が必要です。 |

アカウント ID は、コントローラーへのコミットメントです。つまり、鍵またはポリシーを識別するものの、それ自体は明らかにしない固定長の値です。単一鍵アカウントの鍵は、アカウントが最初に署名したときにネットワークが記録します。マルチシグアカウントは、登録時にポリシーを明示しなければなりません。[マルチシグアカウント](/ja/cookbook/multisig.md)を参照してください。

クライアント設定では、署名する認可主体をピアの設定とは別に保存します：

```toml
[account]
profile = "taira"
public_key = "ed0120..."
private_key_file = "/absolute/path/to/private.key"
```

鍵の形式については、[クライアント設定](/ja/guide/configure/client-configuration.md)と[鍵の生成](/ja/guide/security/generating-cryptographic-keys.md)を参照してください。

アカウントは、制御方法を変更することもできます。

- `AddSignatory`、`RemoveSignatory`、`SetAccountQuorum` は、マルチシグポリシーを変更します。アカウント自身がこれらに署名します。
- `SetAccountRecoveryPolicy` は、エイリアスを持つアカウントのガーディアンを指定します。所有者が鍵を失った場合、必要な数のガーディアンが新しい鍵を承認できます。変更は待機期間の後に有効になり、その間、アカウントは変更を取り消すことができます。
- `SetAccountSigningKeyV1` は、API リクエストには署名するものの、トランザクションには決して署名しない 2 つ目の鍵を追加します。先にネットワークでこの機能を有効化する必要があります。

[命令リファレンス](/ja/reference/instructions.md#accounts-and-aliases)を参照してください。

## Taira で試す {#try-it-on-taira}

公開 Taira テストネットから、正規のアカウント ID をいくつか一覧表示します：

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

アカウントの資産を確認するには、最初の呼び出しからアカウント ID をコピーし、URL エンコードしてからパスに入れます。この Python スニペットは、一覧の最初のアカウントに対してこの処理を行います：

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

これらは公開の読み取り操作です。アカウントの作成や更新は署名済みトランザクションで行い、[Taira と Minamoto で SORA Nexus 向けアプリケーションを開発する](/ja/get-started/sora-nexus-dataspaces.md)に記載された、フォーセットから資金供給を受けた Taira の環境が必要です。

## 登録と権限 {#registration-and-permissions}

アカウントの登録と登録解除には、汎用の [`Register` 命令と `Unregister` 命令](/ja/blockchain/instructions.md#un-register)を使用します。既定では、登録済みのどのアカウントも、別のアカウントを登録できます。

アカウントの登録を解除できるのは、そのアカウント自身か、そのアカウントに対する `CanUnregisterAccount` を保持するアカウントだけです。登録を解除すると、手数料を支払う残高もなくなるため、アカウントは自身の削除の手数料を支払えません。手数料スポンサーを利用するか、別のアカウントに `CanUnregisterAccount` を付与し、そのアカウントから命令を送信してください。

Iroha は、アカウントが資産または NFT を初めて受け取ったときに、そのアカウントを作成することもできます。この動作は、チェーンパラメーター `iroha:default_account_admission_policy` で制御します。

| 設定 | 意味 | 既定値 |
| --- | --- | --- |
| `mode` | `ImplicitReceive` は、最初の受け取り時にアカウントを作成します。`ExplicitOnly` は、登録を必須とします。 | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | 1 つのトランザクションがこの方法で作成できるアカウントの最大数 | 16 |
| `max_implicit_creations_per_block` | 1 つのブロックがこの方法で作成できるアカウントの最大数 | 制限なし |
| `implicit_creation_fee` | この方法で作成された各アカウントの手数料 | なし |
| `min_initial_amounts` | 各資産定義で最初に受け取る量の最小値 | なし |
| `default_role_on_create` | 新しいアカウントが受け取るロール | なし |

登録後、アカウントは次のことができます：

- トランザクションに署名する
- 資産と NFT を保有する
- ドメイン、資産定義、トリガー、コントラクトを所有する
- ロールと権限トークンを受け取る
- メタデータを保存する
- 対応する機能が有効な場合に、エイリアス、鍵更新、復旧、SORA Nexus の識別情報に関するフローに参加する

## アイデンティティに関する問題のトラブルシューティング {#troubleshooting-identity-issues}

トランザクションが予期せず拒否された場合は、次の点を確認してください：

- クライアントの公開鍵が、署名に使用した秘密鍵と対応している
- アカウントが存在する：登録されているか、資産を受け取ったことがある
- 認可主体が、命令に必要な権限を持っている
- 厳密なアカウントフィールドで正規の I105 アカウント ID を使用しており、読みやすい名前は有効なアカウントエイリアスのバインディングを通じて解決されている

関連項目：

- [権限](/ja/blockchain/permissions.md)
- [メタデータ](/ja/blockchain/metadata.md)
- [クライアント設定](/ja/guide/configure/client-configuration.md)
- [SORA Nexus のデータスペース](/ja/get-started/sora-nexus-dataspaces.md)
