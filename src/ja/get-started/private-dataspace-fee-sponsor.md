---
translation_locale: ja
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# プライベートデータスペースの手数料を負担する {#sponsor-fees-for-a-private-dataspace}

手数料スポンサーを利用すると、ユーザーは XOR を保有していなくてもトランザクションを送信できます。トランザクションには、引き続きユーザーが署名します。署名された手数料セクションでスポンサープログラムを指定すると、台帳は、スポンサーがそのプログラムに入れた残高から手数料を差し引きます。

スポンサープログラムは、1 つのアカウントが所有するオンチェーンレコードです。次の要素で構成されます。

1. リビジョン：ルールと支出上限を固定したセット
2. ボールト：このプログラム専用に確保された残高
3. 加入済みユーザー：プログラムに手数料を負担させることができるユーザー

クライアントは、プログラムとリビジョンを 1 つずつ正確に指定します。

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

スポンサーが支払えない場合、トランザクションは拒否されます。台帳が代わりにユーザーへ請求することはありません。

このページでは、よく使われる 2 つのパターンを説明します：

- **ユーザーの書き込みを無料にする**：スポンサーが XOR を支払い、ユーザーは何も支払いません。
- **ローカルトークンによる手数料**：ユーザーがアプリのトークンでスポンサーに支払い、スポンサーが XOR でネットワークに支払います。

::: warning スポンサー機能はグローバル台帳でのみ動作します。
独自の台帳ルートを運用するプライベートデータスペースも SORA Nexus に接続されていますが、そのデータスペース内にだけ存在する独自の手数料通貨を設定し、スポンサープログラムを拒否します。そのユーザーは、その通貨を保有している必要があります。
:::

スポンサーの仕組みは、最初に Taira またはプライベートなテストネットワークで試してください。新しいプライベートデータスペースの追加は、運用者とガバナンスによる SORA Nexus の変更です。クライアントの設定で作成されるものではありません。

## 値の例 {#example-values}

以下のコマンドでは、次のプレースホルダーを使用します：

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

デプロイ環境に同じアカウントの有効なアカウントエイリアスがない限り、正規の I105 アカウント ID を使用してください。

## 1. データスペースを準備する {#_1-prepare-the-dataspace}

[SORA Nexus データスペースへの接続](/ja/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace)で説明している、プライベートデータスペースのカタログとルーティングの作業から始めます。運用者向けの設定の一部は、次のようになります：

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

レーンは `public` または `restricted` のいずれかです。データスペース ID は `manifest_hash` から導出されます。ルーティングルールは、特定の 1 つのアカウント、命令名、またはその両方に一致します。

データスペースのカタログ項目を登録しても、独立して署名されるルートは作られません。独自のルートを持つデータスペースも SORA Nexus に接続されていますが、固有のコミット済み手数料通貨とポリシーがあります。公開のスポンサーボールトは、そのプライベートルートの手数料を認可できません。スポンサーの仕組みを設計する前に、実行ルートを確立してください。

ユーザーのトランザクションに進む前に、次の点を確認してください：

- プライベートレーンがノードの `/status` レスポンスに表示されている
- ユーザーアカウントが、非公開のオンボーディングフローで受け入れられている
- スポンサーアカウントが存在する
- ネットワークの手数料ポリシーが、スポンサーのカストディアカウントを指定している（手順 5）

## 2. データスペースに資産を登録する {#_2-register-assets-in-the-dataspace}

ユーザーがプライベートデータスペース内で保有する資産定義は、アプリケーションロジックに組み込む前に登録してください。ローカルトークンによる手数料のパターンでは、このチュートリアルは `usage#billing.team` を使用します：

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

まず、資産の名前空間を所有するドメインと SNS リースを設定します。`$BILLING_DOMAIN` に対して、秘密情報を含まない `AliasSetupPlanRequestV1` インテントを作成します。これには、`team` データスペースの数値 ID、正規の所有者、リース期間、現在の見積もりガードを含めます：

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

次に、資産定義を登録します。正規の `--id` は、ネットワークレベルの資産定義 ID です。データスペースのコードで開発者とエンドユーザーが使用するのは、エイリアスのほうです：

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

オンボーディング中に、ローカルトークンをミントするか、ユーザーに移転します：

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

ユーザーの残高を確認します：

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

データスペース内のアプリケーション資産にも、同じパターンを使用します。トークンごとに 1 つの資産定義を登録し、それぞれにデータスペースのエイリアスを付けてください。SDK のコードでは、正規の資産定義 ID をハードコードせず、エイリアスを参照します。

## 3. ユーザーのエイリアスを登録する {#_3-register-user-aliases}

アカウントは、引き続き正規の I105 アカウント ID です。ユーザーに見える名前はアカウントエイリアスであり、`alice@team` や `alice@members.team` のように、機密情報を含まないハンドルにする必要があります。電話番号やメールアドレスをエイリアスとして使用しないでください。それらは、次のセクションで説明する非公開の識別子のフローで扱います。

エイリアスの設定には、ドメインの設定と同じ宣言型のプランナーを使用します。SDK またはオンボーディングサービスで、秘密情報を含まない `AliasSetupPlanRequestV1` インテントを作成します。そのアカウントエイリアスのエントリは、`$USER` を対象とし、プライマリの役割を選択し、データスペースの数値 ID を固定し、リースの現在の見積もりガードを含みます。その後、プランを作成し、1 つのアトミックなトランザクションとして適用します：

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

ユーザーが XOR を支払わないようにする場合は、スポンサーに対応した承認済みのオンボーディングサービスを使用して、設定トランザクションを構築し、送信してください。リースの取得とエイリアスのバインドを、独立したアプリケーショントランザクションに分割しないでください。

エイリアスをバインドしたら、CLI で確認します：

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

新しいアカウントの作成には、安定した `uaid` と、必要に応じて最初の `label` を指定して `NewAccount` を構築するオンボーディングサービスを推奨します。単純な `account register --id` コマンドは、正規のアカウント ID だけを登録します。

## 4. 電話番号とメールアドレスを非公開に保つ {#_4-keep-phone-numbers-and-email-addresses-private}

アカウントエイリアスは公開されるハンドルであるため、個人の電話番号やメールアドレスを含めないでください。個人の連絡先情報は、トランザクションのメタデータ、ログ、ワールドステートに入れないでください。

電話番号やメールアドレスでユーザーを検索できるようにする必要がある場合は、[RAM-LFE 識別子クレーム](/ja/blockchain/ram-lfe.md#claim-an-identifier)を使用してください。台帳に保存されるのは不透明な識別子だけですが、ポリシーの所有者とサービスを提供するノードには元の値が見えます。暗号化された入力に対するクレームは利用できません。手数料のスポンサー機能は、この手順に依存しません。

## 5. 手数料ポリシーを確認する {#_5-check-the-fee-policy}

手数料はノードの設定ではなく、チェーンの状態です。ジェネシスは、`root_fees_v1` という名前のカスタムパラメーターを 1 つ設定します。

| フィールド | 意味 |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | 手数料の通貨。グローバル台帳ではネットワークの XOR |
| `fee_sink_account_id` | バーンされずに移転される手数料を受け取るアカウント |
| `sponsor_vault_custody_account_id` | すべてのスポンサープログラムの残高を保持するアカウント |
| `successful_claim_fee_exempt_authorities` | 公開 XOR の請求が成功した場合に手数料を支払わないアカウント |
| `base_fee` | 通常のトランザクションごとの料金 |
| `per_byte_fee` | 署名済みトランザクションの 1 バイトごとの料金 |
| `per_instruction_fee` | ネイティブ命令ごとの料金 |
| `per_gas_unit_fee` | 計測された実行ガスの 1 単位ごとの料金 |

SORA Nexus のジェネシステンプレートは、`per_instruction_fee` を `0.001`、`per_gas_unit_fee` を `0.00005`、残りの 2 つの料率を `0` に設定します。ガバナンスは料率と受取先を変更でき、変更は次のブロックから適用されます。通貨とスポンサーのカストディアカウントは、ジェネシスの後は変更できません。

ネットワーク手数料はバーンされます。成功したトランザクションは、実行した処理の分だけを支払い、署名した上限を超えて支払うことはありません。実行中に拒否されたトランザクションも、処理した分を支払います。受け入れ時に拒否されたトランザクションは、何も支払いません。

## 6. スポンサーを作成して資金を入れる {#_6-create-and-fund-the-sponsor}

必要に応じて、スポンサーの鍵ペアを生成します：

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

公開鍵を、使用するネットワークのアカウント形式に変換します：

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

非公開のオンボーディングフローで、スポンサーアカウントを登録します：

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

トレジャリー、請求アカウント、または資金を持つ別のアカウントから、スポンサーに XOR を送ります。

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

スポンサーボールトの資産には、`Global` 残高ポリシーを使う必要があります。スポンサーの通常のアカウントに入金するだけでは、独立したプログラムボールトには入金されません。また、あるプログラムが別のプログラムの残高を消費することはできません。

Taira でのリハーサルでは、[Taira でテストネット XOR を入手する](/ja/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)に示すとおり、公開フォーセットを使用してください。

### リビジョンを記述する {#write-the-revision}

ルールと上限を `revision.json` として保存します。このリビジョンは、アプリのトークンの移転とログメッセージの手数料を、加入済みユーザーに限って負担します。

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- ルールには、操作を正確に列挙します。ワイルドカードはなく、一致する拒否ルールは許可ルールより優先されます。セレクターでは、コードハッシュとエントリーポイントを伴うデプロイ済みコントラクト、特定の IVM プログラムのハッシュ、マルチシグ操作も指定できます。
- `per_transaction` は、1 つのトランザクションにかけられる費用の上限です。その他の上限は、1 つのブロック、プログラム全体、および `epoch_length_blocks` のエポックにおける 1 人のユーザーに適用されます。4 つすべてが 0 より大きくなければなりません。
- `reserve_floor` は、スポンサー負担に使用できない残高です。
- リビジョンは編集できません。ルールまたは上限を変更するには、リビジョン 2 をステージングします。

### プログラムを作成し、資金を入れて有効化する {#create-fund-and-activate-the-program}

スポンサーは、次の 5 つの命令にこの順序で署名します。CLI には専用のコマンドがないため、この例では Python SDK を使用します。

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` は、ボールトからの出金を受け取ることができる唯一のアカウントです。登録済みである必要があり、後から変更することはできません。`activate_at_height` は、リビジョンが有効になり得る最も早いブロックです。有効化は、次の 2 つの条件を両方とも満たさない限り拒否されます。1 つは、プログラムに加入済みユーザーが 1 人以上いるか、プログラムがデータスペースの既定になっていることです。もう 1 つは、ボールトの残高が `reserve_floor` と `per_transaction` の合計以上であることです。

スポンサーは、この作業を委任できます。`CanManageFeeSponsorProgram` を付与すると、別のアカウントが 1 つのスポンサーのすべてのプログラムを管理できます。`CanEnrollFeeSponsorProgram` を付与すると、アカウントが 1 つのプログラムでユーザーを加入させたり、加入を解除したりできます。出金できるのはスポンサー自身だけです。

## 7. ユーザーを加入させる {#_7-enroll-a-user}

オンボーディングサービスなどから、追加のユーザーアカウントをそれぞれプログラムに加入させます。

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

アカウントが存在する前でも、アカウント ID を加入させることができます。その場合、ルールでその命令が許可されていれば、最初のスポンサー負担のトランザクションでアカウントを登録できます。加入しても、命令を実行する権限が付与されるわけではありません。

トランザクションが自分のデータスペースにルーティングされるすべてのユーザーを対象にするには、リビジョンの適格性モードを `enrolled_or_route_default` に設定し、運用者にデータスペースカタログでプログラムを指定してもらいます。

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

拒否規則は許可規則に優先します。データスペースの `fee_sponsor_program_id` が経路デフォルトによる適格性を与えるのは、有効なリビジョンがそれを許可する場合だけです。トランザクションには、引き続き正確なプログラムとリビジョンの明示が必要です。前のリビジョンの未消化の割り当てが期限切れになるまで、有効化が延期される場合があります。

オンボーディングサービスでは、次の情報をログに記録します。

- ユーザーアカウント
- スポンサープログラムとリビジョン
- データスペースまたはアプリケーション
- 承認チケットまたはガバナンスの決定

## 8. スポンサー負担のトランザクションを送信する {#_8-submit-a-sponsored-transaction}

グローバルな手数料オプションでプログラムを選択します。

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

どの送信も同じ手順で行われます。CLI と SDK のヘルパーは、この手順を自動で実行します。

1. プログラムとリビジョンを指定して、未署名のトランザクションを正確に構築します。
2. ユーザーの鍵で `POST /v1/fees/quote` に署名します。ノードは、料金、プログラムの残り容量、各料金の上限を返します。
3. これらの上限をトランザクションに設定し、署名して送信します。

見積もりを取得しても、資金は予約されません。ノードはトランザクションを受け入れるときに再度確認し、ブロックが確定するまで、署名された上限額を予約します。

| SDK | スポンサーを選択する | 見積もって署名する | プログラムを読み取る |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

手数料の設定をトランザクションのメタデータに入れないでください。`fee_sponsor`、`gas_asset_id`、`gas_limit` のキーは拒否されます。

## パターン 1：ユーザーが手数料を支払わない {#pattern-1-users-pay-no-fees}

アプリケーションまたは運用者がネットワーク手数料をすべて負担する場合は、このパターンを使用します。

開発者向けのチェックリスト：

1. ユーザーの通常のトランザクションペイロードは変更しません。
2. 手数料の支払者として、スポンサープログラムとリビジョンを選択します。
3. 手数料を見積もり、ユーザーとして署名します。
4. プライベートデータスペースのルートを通じて送信します。

ユーザーアカウントに XOR の残高は必要ありません。プログラムのボールトには、手数料を賄えるだけの XOR を、`reserve_floor` を上回る分として保持しておく必要があります。

## パターン 2：ユーザーがローカルトークンで支払う {#pattern-2-users-pay-a-local-token}

ユーザーに XOR を保有させたくないものの、データスペース内部のアプリ手数料、クレジットの消費、またはクォータトークンが必要な場合は、このパターンを使用します。

このパターンでは、ローカルトークンはアプリケーションへの支払いです。ネットワーク手数料の資産ではありません。ネットワーク手数料は、引き続きスポンサーが XOR で支払います。

たとえば、プライベートデータスペースでローカルトークンを使用します：

```text
usage#billing.team
```

オンボーディング、サブスクリプションの更新、クォータの割り当ての際に、ユーザーに `usage#billing.team` を入金します。その後、ユーザーのトランザクションをアトミックにします：

1. ローカルトークンをユーザーからスポンサーに移転する
2. 要求されたアプリの操作を実行する
3. スポンサーが XOR を支払うように、スポンサープログラムを選択する

CLI での最小限の動作確認は、スポンサーが XOR で手数料を負担するローカルトークンの移転だけです：

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

実際のアプリでは、ローカルトークンでの支払いを、成功が保証されない別個のトランザクションとして送信しないでください。支払いと業務の命令の両方を含む署名済みトランザクションを 1 つ構築するか、業務の操作を適用する前にローカルトークンを徴収するコントラクトのエントリーポイントを公開してください。

換算のポリシーは、アプリまたはコントラクトに保持します：

- どの操作にローカルトークンが何単位かかるか
- ローカルトークンの流入を、スポンサーの XOR の補充にどう対応付けるか
- ユーザーの残高が少なすぎる場合に何が起こるか
- プログラムのボールトまたは予算を使い切った場合に何が起こるか

トランザクション内のすべての命令は、トークンの移転を含めて、プログラムのリビジョンの許可ルールに一致しなければなりません。

## 失敗したスポンサー負担のトランザクションをデバッグする {#debug-failed-sponsored-transactions}

拒否には、固定のコード、再試行で解決する可能性があるかどうか、台帳の高さ、プログラムとリビジョンが含まれます。

| コード | 確認する内容 |
| --- | --- |
| `program_not_found`、`revision_not_found` | リクエスト内のプログラム ID またはリビジョン番号。 |
| `program_not_active`、`revision_not_active` | プログラムがステージング中、一時停止中、またはクローズ処理中であるか、別のリビジョンが有効になっています。 |
| `beneficiary_not_eligible` | ユーザーが加入しておらず、ルートに該当する既定のプログラムもありません。 |
| `operation_not_allowed`、`operation_denied` | 命令に一致する許可ルールがないか、拒否ルールに一致しています。 |
| `fee_asset_not_covered` | リビジョンに、手数料の通貨に対する予算がありません。 |
| `program_transaction_limit_exceeded` | 手数料が `per_transaction` を超えています。 |
| `program_block_budget_exhausted` | 次のブロックまで待ちます。 |
| `program_epoch_budget_exhausted`、`beneficiary_epoch_budget_exhausted` | 次のエポックまで待つか、上限の高いリビジョンを有効化します。 |
| `vault_insufficient` | プログラムに資金を追加します。残高は `reserve_floor` を上回っていなければなりません。 |
| `invalid_gas_limit`, `signed_limit_exceeded` | 最新の見積もりに対するガス上限と署名済みの最大額。 |
| `invalid_program_configuration` | データスペースが独自の台帳ルートを運用しているか、プログラムのレコードが無効です。 |

送信結果が不明な場合の調査では、元のトランザクションハッシュと手数料拒否の詳細を保存してください。代替トランザクションを組み立てる前に、元のトランザクションの状態を確認します。

パターン 2 をデバッグするときは、ボールトの補充に使うスポンサーの未使用の XOR と、ユーザーのトークン残高も確認してください。

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## スポンサーを運用する {#operate-the-sponsor}

スポンサーはトレジャリーアカウントとして扱ってください：

- テストネット、ステージング、メインネットで別々のスポンサー鍵を使用する
- ボールトの残高が `reserve_floor` に達する前にアラートを出す
- 測定したトラフィックに合わせて上限を設定し、`per_beneficiary_epoch` は低くする
- アプリケーションまたはゲートウェイで、スポンサー負担の書き込みのレートを制限する
- ユーザーがデータスペースから離れたら、加入を解除する
- ユーザーのトランザクションハッシュ、ローカルトークンでの支払い、各トランザクション結果に含まれる手数料レシートを照合する

1 人のユーザーを停止するには `UnenrollFeeSponsorBeneficiary` を使用します。プログラム全体を停止するには `PauseFeeSponsorProgram` を使用します。

| 命令 | 効果 |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | 新しいスポンサー負担を拒否します。ボールトからの出金は可能です。 |
| `BeginCloseFeeSponsorProgram` | 一時停止中のプログラムのクローズを開始する |
| `WithdrawFeeSponsorProgram` | 一時停止中またはクローズ処理中のプログラムのボールト残高を、払い出し先アカウントに送る |
| `CloseFeeSponsorProgram` | プログラムを完全にクローズします。その名前は二度と使用できません。 |

Python SDK には、`Instruction.pause_fee_sponsor_program` のように、それぞれに対応するビルダーがあります。

## 関連ページ {#related-pages}

- [SORA Nexus データスペースへの接続](/ja/get-started/sora-nexus-dataspaces.md)
- [CLI で Iroha 3 を操作する](/ja/get-started/operate-iroha-via-cli.md)
- [資産](/ja/blockchain/assets.md)
- [権限](/ja/blockchain/permissions.md)
- [権限トークン](/ja/reference/permissions.md)
- [手数料ポリシー、プログラムのライフサイクル、見積もりプロトコル](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [型付きのスポンサープログラム命令](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
