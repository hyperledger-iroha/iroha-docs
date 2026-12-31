---
translation_locale: ja
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# ドメイン {#domains}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

ドメインは、`World` に登録される名前付きの名前空間です。ドメインは親データスペースで修飾されるため、正規の識別子は次のようになります。

```text
domain.dataspace
```

例えば、`payments.universal` は `universal` データスペース内の `payments` ドメインを表します。

同じデータスペース内で、2つの銀行がそれぞれ別のドメインを所有できます。支店ごとにドメインを持つこともできます。共同のポイントプログラムでは、1つのアカウントにドメインの管理を任せられます。エイリアスは個別に解決してください。ローカル名が一致するだけでは、同じアカウントを指すとは限りません。

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## 構造 {#structure}

登録済みの `Domain` には、次のものが含まれます：

- `id`: データスペース名で修飾された `DomainId`
- `logo`：ドメインロゴの `SoraFS` URI（任意）
- `metadata`：任意のキーと値のメタデータ
- `owned_by`：ドメインを所有するアカウント。通常は、ドメインを登録したアカウント

ドメインを実体化するためのブートストラップペイロードは `NewDomain` です。`id`、任意の `logo`、初期の `metadata` を含みます。`owned_by` は、ランタイムが認可主体から設定します。通常のクライアントが、このペイロードを直接送信することはありません。

## 登録 {#registration}

通常のドメイン作成では、宣言的なエイリアス設定フローを使用します。これにより、SNS のリース、所有者のケイパビリティ、見積もりガード、ドメインの行が、1 つのアトミックな `EnsureAlias` トランザクションにまとまります。`Register::Domain` はジェネシスブロックでのみ機能し、`ledger domain` コマンドに `register` サブコマンドはありません。

SDK またはオンボーディングサービスで、秘密情報を含まない `AliasSetupPlanRequestV1` インテントを作成します。その後、CLI でライブ状態に対するプランを作成し、そのプランを変更せずに送信します：

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

インテントは、`payments.universal`、その数値のデータスペース、正規の I105 所有者、リースの取得期間、現在のポリシーと支払いの見積もりガードを指定します。プランナーのエンドポイントは `POST /v1/aliases/setup/plan` です。返されるプランは、ネットワーク、認可主体、状態、期限に紐づけられています。ドメインの削除には、引き続き [`Unregister`](/ja/blockchain/instructions.md#un-register) を使用します。

ドメインの所有者は、ドメインを削除したり、別のアカウントに移転したり、ドメイン内に資産定義と NFT を登録したりできます。他のアカウントには、`CanUnregisterDomain` などの[権限トークン](/ja/reference/permissions.md)が必要です。ドメインのメタデータは、所有者、または `CanModifyDomainMetadata` を保持するアカウントが、[`SetKeyValue` と `RemoveKeyValue`](/ja/blockchain/instructions.md#setkeyvalue-removekeyvalue) で更新できます。

## Taira で試す {#try-it-on-taira}

公開 Taira テストネットで現在見えるドメインを一覧表示します：

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

公開レーンのカタログをデータスペースのエイリアスに対応付けます。

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

アプリでドメインの存在を確認する場合は、最初のコマンドを使ってください。レーンカタログでは、データスペースに関連付けられたレーンを調べ、各レーンの可視性が公開か制限付きか、およびコアレーンに対する同期状態を確認できます。

ドメインの設定は、手数料を伴う書き込みです。Taira で試す前に、[Taira でテストネット XOR を入手する](/ja/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)の説明に従って、フォーセットで署名者に資金を入れてください。

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

テストネットで繰り返し実行する場合は、一意のドメイン名でインテントを構築し、Taira の現在のポリシーと手数料資産の見積もりガードを使用してください。ローカルネットワークや Minamoto 用に作成したプランを再利用しないでください。

## 他のエンティティとの関係 {#relationship-to-other-entities}

ドメインは、台帳オブジェクトをグループ化し、ドメインに属するデータの名前空間を提供します。資産定義はドメインに属することができ、NFT と RWA の識別子にはドメインが含まれます。クエリでは、ドメインを一覧表示したり、ドメインに属するオブジェクトを検索したりできます。アカウント識別子にドメインは含まれませんが、アカウントはドメインを所有したり、定義がドメインに属する資産を保有したりできます。

関連項目：

- [ワールド](/ja/blockchain/world.md)
- [資産](/ja/blockchain/assets.md)
- [メタデータ](/ja/blockchain/metadata.md)
- [命名規則](/ja/reference/naming.md)
