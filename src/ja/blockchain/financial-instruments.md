---
translation_locale: ja
translation_source: /blockchain/financial-instruments.md
translation_source_hash: d2f2eaf42c0f53d9fcb6c655a1dc894687359ed08b9b5edbe573a336a98cd2a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 金融商品 {#financial-instruments}

Iroha には、一般的な金融ワークフロー用の組み込み命令があります。2 つの資産を安全に交換する、債券を発行する、担保を差し入れて現金を借りる、サブスクリプションの料金を請求する、アカウントが送金できる額を制限する、といった操作が可能です。ルールは台帳が強制するため、スマートコントラクトは必要ありません。

| 金融商品 | 機能 | 既定のエグゼキューターでの状態 |
| --- | --- | --- |
| [決済](#settlement) | 複数の残高をまとめて移動するか、まったく移動しない | 利用可能 |
| [債券](#bonds) | 債券を発行し、利払いと償還を行う | 利用可能 |
| [レポ取引](#repurchase-agreements) | 担保と引き換えに、決められた日まで現金を貸し付ける | 利用可能 |
| [資産移転の制御](#asset-transfer-controls) | 1 つのアカウントによる資産の利用をブロックするか、上限を設ける | 利用可能 |
| [個人向けの日次上限](#retail-daily-limits) | 1 人のすべてのアカウントを合わせた 1 日の支出に上限を設ける | 利用可能 |
| [サブスクリプション](#subscriptions) | スケジュールに従ってアカウントに請求する | 利用可能 |
| [NFT の販売オファー](#nft-offers) | NFT を固定価格で販売する | 拒否 |
| [DeFi レコード](#defi-records) | ボールト、市場、インテントのレコードを保存する | 拒否 |
| [プライベートスワップ](#private-swaps) | プールの価格で 2 つのプライベート通貨を交換する | 有効化が必要 |

「拒否」は、その命令を受け入れる[エグゼキューター](/ja/blockchain/permissions.md#runtime-validators)をネットワークにインストールする必要があることを意味します。「有効化が必要」は、ネットワークがジェネシスでその機能を選択するか、ガバナンスを通じて有効にする必要があることを意味します。単一の当事者との間で資金をロックする場合や、条件が満たされるまでロックする場合は、[ネイティブ資産エスクロー](/ja/blockchain/escrow.md)を参照してください。

## 決済 {#settlement}

決済は、1 つのアトミックな手順で残高を交換します。すべての移動が成功するか、まったく行われないかのどちらかです。どちらかの当事者が先に送金して、相手を信用する必要はありません。

| 命令 | 用途 |
| --- | --- |
| `DvpIsi` | 証券と資金の同時受け渡し（DvP）：債券などの 1 つの資産と現金の交換 |
| `PvpIsi` | 通貨と通貨の同時受け渡し（PvP）：ある通貨と別の通貨の交換 |
| `SettleAtomic` | 1 つの手順で、最大 255 件の移転と 16 件の[条件付きエスクロー](/ja/blockchain/escrow.md#conditional-escrow) |

### 同意 {#consent}

決済に署名するアカウントは 1 つです。DvP または PvP では、最初のレグの送信者が署名します。何かを支払う他のすべてのアカウントは、事前に正確な条件に同意しなければなりません。同意は `CanExecuteSettlement` 権限によって行い、この権限では次の項目を指定します。

- 決済が引き落とすことができる残高
- 決済 ID
- 決済全体のハッシュ

金額、アカウント、資産のいずれかが変わるとハッシュも変わり、権限は適合しなくなります。決済 ID は所有者アカウントと参照番号を含み、成功できるのは 1 回だけです。

### 取引を決済する {#settle-a-trade}

<FlowScene name="settlement">

1. 買い手と売り手が条件に合意します。双方が条件から同じハッシュを計算します。
2. 買い手が、そのハッシュに対する `CanExecuteSettlement` を付与します。
3. 売り手が決済に署名して送信します。
4. 証券と現金の所有者が、同じ手順で入れ替わります。一方のレグが失敗した場合は、どちらも移動しません。

</FlowScene>

この例では、売り手が 10 単位の証券を引き渡し、1,000 単位の現金を受け取ります。買い手が同意を付与し、その後、売り手が決済します。

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::settlement::{DvpIsi, SettlementId, SettlementLeg, SettlementPlan},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::permission::settlement::CanExecuteSettlement,
};

fn deliver_versus_payment(
    seller_client: &Client,
    buyer_client: &Client,
    seller: AccountId,
    buyer: AccountId,
    security: AssetDefinitionId,
    cash: AssetDefinitionId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);
    let settlement_id = SettlementId {
        owner: seller.clone(),
        reference: "trade-2026-001".parse()?,
    };
    let trade = DvpIsi::new(
        settlement_id.clone(),
        SettlementLeg::new(security, Quantity::from(10_u64), seller.clone(), buyer.clone()),
        SettlementLeg::new(cash.clone(), Quantity::from(1_000_u64), buyer.clone(), seller.clone()),
        SettlementPlan::default(),
    );

    // The buyer agrees to these exact terms.
    let consent = CanExecuteSettlement {
        debited_asset: AssetId::new(cash, buyer),
        settlement_id,
        intent_hash: trade.intent_hash(),
    };
    buyer_client.submit(
        Grant::account_permission(Permission::from(consent), seller),
        fee.clone(),
    )?;

    // Both legs move in this transaction.
    seller_client.submit(trade, fee)?;
    Ok(())
}
```

既定のプランでは、引き渡しのレグを先に実行します。アトミック性により、常にすべて実行されるか、まったく実行されないかのどちらかです。CLI には `iroha app settlement dvp` と `iroha app settlement pvp` があります。後でレシートを読み取るには、`FindSettlementReceiptById` [クエリ](/ja/reference/queries.md)を使用します。

### FX コリドー {#fx-corridors}

FX コリドー（通貨間の決済経路）を使うと、アカウントは、オンチェーンの価格フィードから得たレートで 2 つの通貨を交換できます。運用者が `SetFxCorridorPolicy` でポリシーを設定し、`FundFxCorridorEscrow` でエスクローに資金を入れ、アカウントが `SettleFxCorridor` で決済します。既定のエグゼキューターは、これらの命令を受け入れますが、レートを公開するオラクルの命令は拒否します。したがって、ネットワークでコリドーを使用するには、オラクルの命令を受け入れるエグゼキューターが必要です。

## 債券 {#bonds}

債券は、支払いスケジュールを持つ数値資産です。資産定義が証券そのものであり、整数 1 単位が 1 枚の債券にあたります。`RegisterBond` は条件を付加します。条件には、発行者、支払代理機関、支払いに使う資産、額面、利率、発行日と満期日、最大 400 件のキャッシュフローが含まれます。

債券を準備するには、発行者が、小数点以下の桁数が 0 で、残高がグローバルな資産定義を登録し、供給量の全量を自分のアカウントにミントします。登録後は、誰も追加の単位をミントできません。

各回の利払いと最終的な償還は、同じ手順で行われます。

| 手順 | 命令 | 実行者 | 時期 |
| --- | --- | --- | --- |
| 保有者を記録する | `RecordBondCashflow` | 任意のアカウント | 基準日以降。1 回の呼び出しで最大 512 件のエントリを処理します。ステータスが `Recorded` になるまで繰り返します。 |
| 資金を払い込む | `FundBondCashflow` | 支払代理機関または発行者 | 記録の後。金額は、支払うべき総額と等しくなければなりません。 |
| 保有者に支払う | `ClaimBondCashflow` | 保有者、または保有者に代わって支払代理機関 | 支払日以降。 |
| 締め切る | `CloseBondCashflow` | 支払代理機関 | 支払日以降。まだ請求していない保有者は、後からでも請求できます。 |

基準日から保有者の記録が完了するまで、単位を移動することはできません。エスクロー内の単位は、エスクローを開設したアカウントの保有分として数えられます。発行者が保有する単位には、何も支払われません。償還の請求を行うと、保有者の単位がバーンされます。

例外的な状況は、次の命令で処理します。

- `CallBond` を使うと、条件で認められている場合に、発行者が早期償還できます。
- `DeclareBondDefault` を使うと、支払代理機関が、猶予期間の後に不払いを記録できます。
- `ReplaceBondPayingAgent` を使うと、発行者が別の支払代理機関を選べます。
- `RetireBondTreasuryUnits` を使うと、発行者が保有する単位を破棄できます。

条件には、ISIN などの識別子や、法的文書のハッシュを含めることもできます。日数計算規則は単なるラベルです。台帳は、スケジュールに記載された金額を支払い、利息の計算は行いません。

債券は、`FindBondById` と `FindBonds`、または `GET /v1/bonds`、`GET /v1/bonds/{bond_id}`、`GET /v1/bonds/{bond_id}/entitlements` で読み取ります。

## レポ取引 {#repurchase-agreements}

レポ取引（買戻条件付取引）では、一方のアカウントが現金を借り、担保として資産を差し入れます。満期になると、利息を付けて現金を返し、担保を取り戻します。担保は、貸し手が保持することも、カストディアンと呼ばれる第三のアカウントが保持することもできます。

| 命令 | 実行者 | 効果 |
| --- | --- | --- |
| `RepoIsi` | 借り手（*開始者*） | 現金と担保を同時に移動し、契約を記録する |
| `RepoMarginCallIsi` | 任意の参加者 | 証拠金の確認を記録します。資金は移動しません。 |
| `ReverseRepoIsi` | 満期以降は任意の参加者。条件で認められている場合は、満期前でも借り手 | 利息を付けて現金を返し、担保を返却する |

借り手は、開始する前に 2 つの `CanExecuteSettlement` 権限を必要とします。1 つは現金について貸し手から、もう 1 つは、後で担保を解放するために、担保を保持するアカウントから付与されるものです。

利息は、1 年を 360 日とし、満期までの実日数で計算され、端数は切り捨てられます。ヘアカット、証拠金確認の頻度、早期返済は、契約の一部です。契約 ID は 1 回しか使用できず、期間中に担保を差し替えることはできません。

CLI コマンドは、`iroha app repo initiate`、`unwind`、`margin`、`list`、`get` です。アプリケーションは、`GET /v1/repo/agreements` を読み取ることができます。

## 資産移転の制御 {#asset-transfer-controls}

資産定義の所有者は、1 つのアカウントによる資産の使い方を制限できます。

| 命令 | 効果 | 別のアカウント用のトークン |
| --- | --- | --- |
| `SetAssetTransferAvailability` | アカウントへの移転とアカウントからの移転をオンまたはオフにする | `CanSetAssetTransferAvailability` |
| `SetAssetTransferBlacklist` | アカウントからの移転をブロックまたは許可する | なし |
| `SetAssetTransferControl` | アカウントから移転できる額に、日、週、または月ごとの上限を設ける | `CanSetAssetTransferDailyLimit`（日次上限のみ） |
| `SetAssetHoldingLimit` | アカウントが保有できる残高に上限を設ける | `CanSetAssetHoldingLimit` |

`SetAssetTransferControl` は、アカウントのすべての上限を置き換えるため、毎回完全な一覧を送信してください。期間は UTC に従います。1 日は午前 0 時、1 週間は月曜日に始まります。

`SetAssetTransferAvailability` には、0 から始まるリビジョン番号が含まれます。先に別の変更が行われていた場合は、リビジョンが一致せず、命令は失敗します。ミントとバーンは、この設定の影響を受けません。

トークンのペイロードについては、[権限トークン](/ja/reference/permissions.md)を参照してください。

## 個人向けの日次上限 {#retail-daily-limits}

1 つのアカウントに対する日次上限では、複数のアカウントを持つ個人を制限できません。個人向けの日次上限は、個人に適用されます。その人のすべてのアカウントが、UTC の 1 日ごとに 1 つの上限額を共有します。

1. `ActivateRetailDailyLimitV1` は、新しい資産定義を、その上限、個人の識別情報の発行者、通貨を発行するアカウントとともに登録します。上限の適用は、UTC の翌日から始まります。
2. 識別情報の発行者が、アカウントが個人に属することを示すステートメントに署名します。`BindRetailIdentityV1` がそれを記録します。この紐づけは、後から変更できません。
3. `RetailMonetaryMovementV1` は、準備金へのミント、個人向けアカウントへの入金、資金の回収、準備金のバーンを行います。

資産は、データスペースに限定された残高と、小数点以下 2 桁を使用しなければなりません。また、そのポリシーで指定されたプライベートデータスペースでのみ機能します。

個人向けのルールを使わずに、1 人のすべてのアカウントを対象とするポリシーを資産に設定することもできます。[命令リファレンス](/ja/reference/instructions.md#assets)の `SetAssetUidPolicyV1` を参照してください。

## サブスクリプション {#subscriptions}

サブスクリプションは、スケジュールに従って契約者に請求します。通常の台帳オブジェクトから構築されます。

- *プラン*は、資産定義のメタデータで、キーは `subscription_plan` です。
- *サブスクリプション*は、コンテンツに `subscription` というキーを持つ NFT です。
- [時間トリガー](/ja/blockchain/triggers.md#time-triggers)が請求処理を実行し、結果を `subscription_invoice` キーに書き込みます。

次のプランは、毎月の初めに 120 単位を請求します。

```json
{
  "provider": "<provider-account-id>",
  "billing": {
    "cadence": {
      "kind": "monthly_calendar",
      "detail": { "anchor_day": 1, "anchor_time_ms": 0 }
    },
    "bill_for": { "period": "next_period", "value": null },
    "retry_backoff_ms": 86400000,
    "max_failures": 3,
    "grace_ms": 604800000
  },
  "pricing": {
    "kind": "fixed",
    "detail": { "amount": "120", "asset_definition": "<asset-definition-base58>" }
  }
}
```

周期には `fixed_period` も指定できます。使用量に基づく料金にするには、`pricing.kind` を `usage` に設定し、`unit_price`、`unit_key`、`asset_definition` を指定します。その後、提供者が期間中の使用量を記録します。

サブスクリプションの状態は、`active`、`paused`、`past_due`、`canceled`、`suspended` のいずれかです。請求に失敗すると、Iroha は `retry_backoff_ms` の後に再試行します。失敗回数が `max_failures` に達すると、サブスクリプションを利用停止にします。

アプリケーションは、次の Torii ルートを使用します。

| ルート | 目的 |
| --- | --- |
| `/v1/subscriptions/plans` | プランを作成または一覧表示する |
| `/v1/subscriptions` | サブスクリプションを作成または一覧表示する |
| `/v1/subscriptions/{subscription_id}` | 1 つのサブスクリプションを読み取る |
| `/v1/subscriptions/{subscription_id}/pause`、`/resume`、`/cancel`、`/keep`、`/usage`、`/charge-now` | サブスクリプションを変更する、または請求する |

`POST` は、未署名のトランザクションを返します。クライアントで署名して送信してください。Torii が秘密鍵を受け取ることは決してありません。CLI コマンドは `iroha app subscriptions` の下にあります。

## NFT の販売オファー {#nft-offers}

NFT の販売オファーは、1 つの [NFT](/ja/blockchain/nfts.md) を固定価格で販売します。既定のエグゼキューターは、これらの命令を拒否します。

| 命令 | 実行者 | 効果 |
| --- | --- | --- |
| `OfferNftV1` | NFT の所有者 | NFT をプロトコルのカストディに移し、価格、有効期限の高さ、任意の予約済みの買い手を公開します。 |
| `BuyNftV1` | 買い手 | 1 つの手順で代金を支払い、NFT を受け取ります。条件は、オファーと正確に一致しなければなりません。 |
| `CancelNftOfferV1` | 売り手。オファーの期限切れ後は誰でも可 | NFT を売り手に戻します。 |

販売オファー中の NFT のコンテンツは変更できません。Iroha にオークションの命令はありません。`GET /v1/nft-offers/capabilities` は `qualified: false` を報告します。これは、このリリースではこの機能を本番環境で使用できるものとして扱っていないことを意味します。

## DeFi レコード {#defi-records}

`DeFiInstructionBox` は、貸付ボールト、証拠金取引市場、取引インテント、および同様の商品のレコードを、アカウントのメタデータに保存します。レコードによって資産が移動、ロック、ミントされることはなく、既定のエグゼキューターはこの命令を拒否します。Iroha には、組み込みの公開交換プールがありません。構築するには、[スマートコントラクト](/ja/blockchain/smart-contracts.md)を記述してください。

## プライベートスワップ {#private-swaps}

プライベートスワップは、2 つの通貨がそれぞれ発行者のプライベートデータスペースにとどまらなければならない場合に、両者を交換します。プールの所有者が両方の通貨を供給し、価格を設定します。支払者は一方のデータスペースで支払い、受取人はもう一方のデータスペースで他方の通貨を受け取ります。第三者には、スワップが特定の名前のプールを使用したことと、どの価格帯を通過したかは見えますが、金額やプールの準備金は見えません。

この機能は、既定では無効です。新しいネットワークはジェネシスブロックで選択でき、稼働中のネットワークはガバナンスを通じて有効にできます。[プライベートスワップの仕様](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_swap.md)を参照してください。

## 関連ドキュメント {#related-docs}

- [資産](/ja/blockchain/assets.md)
- [ネイティブ資産エスクロー](/ja/blockchain/escrow.md)
- [命令リファレンス](/ja/reference/instructions.md#financial-instruments)
- [クエリリファレンス](/ja/reference/queries.md)
- [権限トークン](/ja/reference/permissions.md)
