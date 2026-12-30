---
translation_locale: ja
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# ネイティブ資産エスクロー {#native-asset-escrow}

ネイティブエスクローは、数値資産のための、台帳が管理するカストディの仕組みです。アプリケーションが所有するアカウントに資産を送り、アプリケーションコードによるそのアカウントの保護に頼る代わりに、エスクローの ISI は、価値を決定論的なプロトコルのカストディアカウントに移し、エスクローのライフサイクルをワールドステートに記録します。

ネイティブエスクローは、マーケットプレイスの決済、Aitai 形式のオフチェーン支払いの調整、マイルストーンごとのロック、指定されたアカウントが条件の成立を証明したときに解放される支払いに使用します。すべてのレコードは、公開された台帳の状態です。

## 概念 {#concepts}

| 概念 | 説明 |
| --- | --- |
| `EscrowId` | ハッシュをラップした、呼び出し元が選ぶ識別子。ネットワーク上のすべてのエスクローとロックの間で一意でなければなりません。 |
| `AssetEscrowRecord` | 1 つのエスクローまたはロックのレコード。種類は `Marketplace`、`Lock`、`Conditional` のいずれかです。 |
| カストディアカウント | ネットワーク ID、エスクロー ID、資産定義から導出される、決定論的なプロトコルアカウント。その鍵は誰も保持していません。 |
| 証拠のハッシュ | 証拠のハッシュでは、請求書、判決、メッセージ、ストレージマニフェスト、その他のオフチェーンの証拠を識別できます。証拠のペイロード自体は、エスクローレコードに保存されません。 |

レコードには、売り手、任意の買い手、資産定義、合計額、カストディアカウント、ライフサイクルのステータス、動作の種類、残額、任意の解放の認可主体、任意の有効期限のタイムスタンプ、証拠のハッシュ、条件、タイムスタンプ、任意の解決の詳細が含まれます。

エスクローの金額は、正の数値の資産数量でなければならず、資産定義の数値仕様に一致する必要があります。エスクローまたはロックが有効な間、汎用の資産移転でカストディアカウントから資産を引き出すことはできません。カストディから資産を出す経路は、以下で説明するエスクローの ISI だけです。資産定義は、有効なエスクローが使用している間、登録を解除できません。

## マーケットプレイスエスクロー {#marketplace-escrow}

マーケットプレイスエスクローは、オンチェーンでの資産の解放と、オフチェーンでの支払いまたは配送のワークフローを連携させます。

```mermaid
stateDiagram-v2
    [*] --> Open: OpenAssetEscrow
    Open --> Accepted: AcceptAssetEscrow
    Open --> Cancelled: CancelAssetEscrow
    Accepted --> PaymentSent: MarkEscrowPaymentSent
    Accepted --> Cancelled: CancelAssetEscrow
    Accepted --> Disputed: OpenEscrowDispute
    PaymentSent --> Released: ReleaseAssetEscrow
    PaymentSent --> Disputed: OpenEscrowDispute
    Disputed --> Resolved: ResolveEscrowDispute
```

| ISI | 送信者 | 効果 |
| --- | --- | --- |
| `OpenAssetEscrow` | 売り手 | 売り手の数値資産をプロトコルのカストディにロックし、`Open` のマーケットプレイスレコードを作成します。 |
| `AcceptAssetEscrow` | 買い手 | 買い手を記録し、`Open` を `Accepted` に移行します。売り手は、自分のエスクローを受諾できません。 |
| `MarkEscrowPaymentSent` | 受諾済みの買い手 | 買い手がオフチェーンの支払いを送った後、`Accepted` を `PaymentSent` に移行します。 |
| `ReleaseAssetEscrow` | 売り手 | `PaymentSent` を `Released` に移行し、エスクローの全額を買い手に移転します。 |
| `CancelAssetEscrow` | 売り手 | 支払いが送信済みとして記録される前に、`Open` または `Accepted` を `Cancelled` に移行し、売り手に返金します。 |
| `OpenEscrowDispute` | 売り手または受諾済みの買い手 | `Accepted` または `PaymentSent` を `Disputed` に移行し、証拠のハッシュを追加します。 |
| `ResolveEscrowDispute` | `CanResolveEscrowDispute` を持つアカウント | `Disputed` を `Resolved` に移行し、金額を買い手と売り手に分配します。 |

紛争の解決で指定する金額は負であってはならず、`buyer_amount + seller_amount` はエスクローの金額と等しくなければなりません。一方の取り分が 0 でもかまいませんが、分配の合計は、ロックされた残高の全額と一致する必要があります。

### Rust の例 {#rust-example}

この例では、売り手と買い手のアカウントがすでに存在し、資産定義が数値型として登録されており、売り手に十分な残高があることを前提とします。各アカウントは、自身のトランザクション手数料を支払います。`submit` は、トランザクションが確定した後に戻ります。

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller_client.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition_id,
            Quantity::from(40_u64),
            vec![Hash::new("invoice:2026-001")],
        ),
        fee.clone(),
    )?;

    buyer_client.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer_client.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller_client.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    Ok(())
}
```

結果を読み取るには、[クエリとイベント](#queries-and-events)を参照してください。

## 汎用資産ロック {#generic-asset-locks}

資産ロックは、同じ種類のカストディレコードを使用しますが、買い手と売り手の間のオファーではありません。宛先アカウントのために資金をロックし、必要に応じて、資金の引き出しに別の解放の認可主体を必須とすることができます。

| ISI | 送信者 | 効果 |
| --- | --- | --- |
| `OpenAssetLock` | 資金元のアカウント | 正の金額をロックし、宛先をレコードの買い手として記録し、ステータスを `Locked` に設定します。 |
| `DrawdownAssetLock` | 解放の認可主体。設定されていない場合は宛先 | カストディの残額の一部または全部を宛先に移転します。 |
| `CancelAssetLock` | ロックを作成したアカウント | 有効なロックを取り消し、残額をそのアカウントに返金します。 |
| `ExpireAssetLock` | 期限後は、任意のトランザクションの認可主体 | ブロック時刻が `expires_at_ms` に達するとロックを期限切れにし、残額を開設者に返金します。`expires_at_ms` のないロックは期限切れになりません。 |

`DrawdownAssetLock` と `CancelAssetLock` には、どちらも署名者が想定する残額が含まれます。先に別のトランザクションがロックを変更していた場合は、金額が一致せず、命令は失敗します。したがって、再試行によって二重に支払われることはありません。

`DrawdownAssetLock` は、残額がある間、レコードを `Locked` のまま維持します。残額が 0 になると、ステータスは `DrawnDown` になり、レコードはクローズされます。

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, OpenAssetLock},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_cancel_asset_lock(
    opener_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    // Lock 40 units for the destination, without an expiry time.
    opener_client.submit(
        OpenAssetLock::with_options(
            lock_id,
            asset_definition_id,
            destination,
            Quantity::from(40_u64),
            Some(release_authority),
            None,
            vec![Hash::new("milestone-plan-v1")],
        ),
        fee.clone(),
    )?;

    // Pay 15 of the 40 units. The lock keeps 25.
    release_authority_client.submit(
        DrawdownAssetLock::new(lock_id, Quantity::from(15_u64), Quantity::from(40_u64)),
        fee.clone(),
    )?;

    // Refund the remaining 25 units to the opener.
    opener_client.submit(
        CancelAssetLock::new(lock_id, Quantity::from(25_u64)),
        fee,
    )?;

    Ok(())
}
```

期限付きのロックにするには、開設時に `Some(expires_at_ms)` を渡します。その時刻を過ぎると、どのアカウントでも `ExpireAssetLock::new(lock_id)` を送信できます。

## 条件付きエスクロー {#conditional-escrow}

条件付きエスクローは、アテスターと呼ばれる指定されたアカウントが条件の一覧を確認するまで、資金をロックします。どの当事者も、手動で資金を解放する必要はありません。条件を満たす最後のアテステーションによって、全額が受益者に支払われます。

| ISI | 送信者 | 効果 |
| --- | --- | --- |
| `OpenConditionalEscrow` | 資金元のアカウント | 正の金額をロックし、受益者、条件、有効期限の時刻を記録します。ステータスは `Locked` です。 |
| `AttestEscrowCondition` | 条件で指定されたアテスター | 次の条件の値を記録します。最後の条件で、全額を受益者に解放し、`Released` を設定します。 |
| `ExpireConditionalEscrow` | 期限後は、任意のトランザクションの認可主体 | 全額を開設者に返金し、`Expired` を設定します。 |

<FlowScene name="conditionalEscrow">

1. 開設者が、誰も署名できないカストディアカウントに資金をロックします。
2. 各アテスターが、順番に自分の条件を確認します。
3. 最後の確認により、全額が受益者に支払われます。
4. 先に期限が過ぎた場合は、誰でも開設者への返金を実行できます。

</FlowScene>

条件には次の 2 種類があります。

- `Oracle` は、アテスター 1 つ、シーケンス番号、判定を指定します。判定は、ブール値、テキスト、数量の値を比較する `Equals` か、上限までの数量を受け入れる `QuantityAtMost` のいずれかです。
- `Within` は、エスクローを開設したブロックから数える時間枠を設定します。1 つのエスクローに設定できるのは 1 つまでです。

次のルールが適用されます。

- エスクローには、一意の ID を持つ条件が 1 から 64 個あり、少なくとも 1 つは `Oracle` です。証拠のハッシュは最大 64 個まで含めることができます。
- シーケンス番号は 1 から始まり、欠番はありません。アテスターは、その順序で操作しなければなりません。
- 値が判定に合格しないアテステーションは拒否され、何も変更されません。
- 期限は、`expires_at_ms` と `Within` の時間枠の終了のうち、早いほうです。期限後のアテステーションは拒否されます。
- 開設者は、エスクローを取り消したり変更したりできません。

この例では、倉庫が配達を確認し、その後、検査者が 8 度以下の温度を報告します。

```rust
use std::num::NonZeroU32;

use iroha::{
    blocking::Client,
    data_model::{
        escrow::{
            ConditionalEscrowCondition, ConditionalEscrowOracleCondition,
            ConditionalEscrowPredicate, ConditionalEscrowValue,
        },
        isi::escrow::{AttestEscrowCondition, OpenConditionalEscrow},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn pay_on_delivery(
    buyer_client: &Client,
    warehouse_client: &Client,
    inspector_client: &Client,
    warehouse: AccountId,
    inspector: AccountId,
    supplier: AccountId,
    asset_definition_id: AssetDefinitionId,
    expires_at_ms: u64,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-conditional-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    let conditions = vec![
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "delivered".parse()?,
            attestor: warehouse,
            predicate: ConditionalEscrowPredicate::Equals(ConditionalEscrowValue::Bool(true)),
            sequence: NonZeroU32::new(1).expect("nonzero"),
        }),
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "max_temperature".parse()?,
            attestor: inspector,
            predicate: ConditionalEscrowPredicate::QuantityAtMost(Quantity::from(8_u64)),
            sequence: NonZeroU32::new(2).expect("nonzero"),
        }),
    ];

    buyer_client.submit(
        OpenConditionalEscrow::new(
            escrow_id,
            asset_definition_id,
            supplier,
            Quantity::from(500_u64),
            conditions,
            expires_at_ms,
        ),
        fee.clone(),
    )?;

    warehouse_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "delivered".parse()?,
            ConditionalEscrowValue::Bool(true),
            Some(Hash::new("delivery-note-778")),
        ),
        fee.clone(),
    )?;

    // The last condition passes, so the supplier receives 500 units.
    inspector_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "max_temperature".parse()?,
            ConditionalEscrowValue::Quantity(Quantity::from(6_u64)),
            None,
        ),
        fee,
    )?;

    Ok(())
}
```

条件付きエスクローは、アトミックな決済の 1 つのレグにすることもできます。[金融商品](/ja/blockchain/financial-instruments.md#settlement)を参照してください。

## コントラクトが制御するロック {#contract-controlled-locks}

スマートコントラクトは、そのコントラクトだけが動かせるロックを保持できます。支払者がコントラクトへの呼び出しに署名すると、コントラクトが同じトランザクション内でロックを開設します。その後は、支払者も宛先も、ロックを直接引き出し、取り消し、期限切れにすることはできません。すべての変更は、デプロイ済みの同じコントラクトから行われなければなりません。

Kotodama のコントラクトは、次の関数を使用します。

| 関数 | 効果 |
| --- | --- |
| `ledger::asset_lock::open` | コントラクトが選んだキーのもとで金額をロックします。 |
| `ledger::asset_lock::drawdown` | 残額の一部または全部を宛先に支払います。 |
| `ledger::asset_lock::cancel` | 残額を支払者に返金します。 |
| `ledger::asset_lock::expire` | `expires_at_ms` の後に残額を返金します。 |

`release_until_ms` は、コントラクトが支払いを実行できる最後の時刻を設定します。`cancel_not_before_ms` は、コントラクトが取り消しを実行できる最初の時刻を設定します。どちらも、ロックの開設時に固定されます。`OpenControlledAssetLockV1` など、対応する ISI は、アカウントがコントラクト呼び出しの外から送信すると拒否されます。

## 紛争 {#disputes}

マーケットプレイスエスクローは、`Accepted` または `PaymentSent` から紛争に移行できます。紛争を開始できるのは、レコードに記録された売り手または買い手だけです。解決には `CanResolveEscrowDispute` が必要です。この権限は、解決を行うアカウントに直接付与するか、ロールを通じて継承させます。

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;
use iroha_executor_data_model::permission::escrow::CanResolveEscrowDispute;

fn resolve_disputed_escrow(
    admin_client: &Client,
    buyer_client: &Client,
    court_client: &Client,
    court: AccountId,
    escrow_id: EscrowId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    admin_client.submit(
        Grant::account_permission(Permission::from(CanResolveEscrowDispute), court),
        fee.clone(),
    )?;

    buyer_client.submit(
        OpenEscrowDispute::with_evidence_hashes(
            escrow_id,
            vec![Hash::new("buyer-payment-receipt")],
        ),
        fee.clone(),
    )?;

    // Split the 40 units: 30 to the buyer and 10 to the seller.
    court_client.submit(
        ResolveEscrowDispute::with_evidence_hashes(
            escrow_id,
            Quantity::from(30_u64),
            Quantity::from(10_u64),
            vec![Hash::new("court-judgement-001")],
        ),
        fee,
    )?;

    Ok(())
}
```

## SDK の使用方法 {#sdk-usage}

SDK がカバーするネイティブエスクローの範囲は、それぞれ異なります。Rust には、完全な型付きデータモデルがあります。

| SDK | 使用するインターフェース | 範囲 |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | エスクローとロックのすべての命令、クエリ、イベント。 |
| [Python](#python-asset-locks) | `TransactionDraft` のメソッドと、クライアントの `*_and_wait` ヘルパー | 汎用の資産ロック、条件付きエスクロー、レコードのクエリ。 |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` 関数と、`@iroha/iroha-js/kotodama-compiler` の `compileKotodamaProgram` | 条件付きエスクロー、資産ロックの取り消し、Kotodama コントラクト内でのエスクロー呼び出し。 |
| [Kotlin / JVM](#kotlin-and-jvm) | `org.hyperledger.iroha.sdk.core.model.instructions` の `InstructionTemplate` クラス | マーケットプレイスエスクロー。 |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` と `IrohaSDK.build*Escrow*` ヘルパー | マーケットプレイスエスクローと、資産ロックの取り消し。 |

以下の例では、命令の構築に焦点を当てます。アカウントへの入金、署名の管理、トランザクションの送信は、各 SDK の通常のフローに従います。

### Rust SDK {#rust-sdk}

ネイティブ機能全体への対応や、クエリとイベントのサポートが必要な場合は、Rust SDK を使用してください。上の例では、`iroha::data_model::isi::escrow` を使って、マーケットプレイスでの解放、汎用ロックの引き出し、条件付きの解放、紛争の解決を示しています。

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::OpenAssetEscrow, prelude::*, transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit(
        OpenAssetEscrow::new(escrow_id, asset_definition_id, Quantity::from(10_u64)),
        FeePaymentIntent::authority(Vec::new(), None),
    )?;

    Ok(client
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?)
}
```

`FindAssetEscrowById` には、`CanReadAllLedgerData` 権限が必要です。この権限を持たない売り手または買い手は、自分のレコードに対して `FindAssetEscrowsBySeller` または `FindAssetEscrowsByBuyer` を使用できます。

### Python での資産ロック {#python-asset-locks}

Python SDK は、汎用の資産ロック用に専用のヘルパーを提供します。マイルストーンごとの支払い、解放の認可主体による引き出し、開設者による取り消し、期限切れ時の返金に使用してください。クライアント設定でネットワークを選択し、`fee_payment` で手数料の支払者を設定します。

```python
client.open_asset_lock_and_wait(
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_893_456_000_000,
    fee_payment=fee_payment,
)

client.drawdown_asset_lock_and_wait(
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
    expected_remaining_amount="2500",
    fee_payment=fee_payment,
)

client.expire_asset_lock_and_wait(
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
    fee_payment=fee_payment,
)
```

二者間のロックでは、`release_authority` を省略します。すると、宛先アカウントが `drawdown_asset_lock` を送信できるようになります。引き出しで `expected_remaining_amount` を省略すると、クライアントは先にレコードを読み取り、その時点の値を使用します。`cancel_asset_lock_and_wait` では、この引数が常に必要です。

条件付きエスクローには、`open_conditional_escrow_and_wait`、`attest_escrow_condition_and_wait`、`expire_conditional_escrow_and_wait` を使用します。条件は、`iroha_python.settlement` の `OracleCondition` と `DeadlineCondition` で構築します。

### JavaScript と TypeScript での Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK は、条件付きエスクローの命令を直接構築します。

```js
import {
  buildAttestEscrowConditionInstruction,
  buildOpenConditionalEscrowInstruction,
  newEscrowId,
} from "@iroha/iroha-js";

const escrowId = newEscrowId("order-778");

const open = buildOpenConditionalEscrowInstruction({
  escrowId,
  assetDefinitionId: "<asset-definition-base58>",
  beneficiary: "<supplier-account-id>",
  amount: "500",
  conditions: [
    { id: "delivered", attestor: "<warehouse-account-id>", equals: true },
  ],
  expiresAtMs: 1_893_456_000_000,
});

const attest = buildAttestEscrowConditionInstruction({
  escrowId,
  conditionId: "delivered",
  value: true,
});
```

`buildExpireConditionalEscrowInstruction` は期限後の返金を構築し、`buildCancelAssetLockInstruction` は汎用の資産ロックを取り消します。

マーケットプレイスエスクローでは、`ledger::escrow` を呼び出す Kotodama コントラクトをコンパイルします。

```js
import { compileKotodamaProgram } from "@iroha/iroha-js/kotodama-compiler";

const source = `seiyaku MarketplaceEscrow {
    permission Admin;

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
            // Optional here, in open_dispute, and in resolve_dispute:
            // evidence: <bytes with Norito-encoded evidence hashes>,
        );
    }

    kotoage fn release(Name offer) authorize(Admin) {
        ledger::escrow::release(offer: offer);
    }
}
`;

const result = await compileKotodamaProgram(source, {
  sourceName: "escrow.ko",
});

if (!result.ok) {
  throw new Error(result.diagnostics.map((item) => item.message).join("\n"));
}
```

その他の関数は、`ledger::escrow::accept`、`mark_payment_sent`、`cancel`、`open_dispute`、`resolve_dispute` です。[ネイティブエスクローのサンプル](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)では、マーケットプレイスのライフサイクル全体を扱っています。

コンパイラは各エントリポイントのアクセスメタデータをその操作から生成するため、ソースにアクセスヒントを書く必要はありません。すべての `kotoage` エントリポイントは `authorize(...)` ポリシーを指定します。エントリポイントを呼び出しても、各エスクロー操作に必要な台帳の権限は付与されません。それらの権限は別途チェックされます。

### Kotlin と JVM {#kotlin-and-jvm}

Kotlin/JVM SDK は、ネイティブエスクローをカスタムの命令テンプレートとして表現します。各テンプレートは、必須フィールドを検証し、トランザクションビルダーが使用する正規の引数マップを公開します。

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val escrowId = "<escrow-id>"

val open = OpenAssetEscrowInstruction(
    escrowId = escrowId,
    assetDefinition = "<asset-definition-base58>",
    amount = "42.5",
    evidenceHashes = listOf("<invoice-hash>"),
)
val accept = AcceptAssetEscrowInstruction(escrowId)
val paid = MarkEscrowPaymentSentInstruction(escrowId)
val release = ReleaseAssetEscrowInstruction(escrowId)
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = escrowId,
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("<judgement-hash>"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

Android の Java から呼び出す場合は、Android アーティファクトに含まれる、対応する `NativeEscrowInstructions.*` ビルダーを使用できます。

### Swift と iOS {#swift-and-ios}

Swift SDK は、エスクロー命令を Norito JSON ペイロードとして構築します。`NativeEscrowInstructionBuilders` を直接使用するか、アプリがすでに `IrohaSDK` のインスタンスを保持している場合は、同等の `IrohaSDK.build*Escrow*` ヘルパーを呼び出してください。

```swift
import IrohaSwift

let escrowId = "<escrow-id>"

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: escrowId,
    assetDefinition: "<asset-definition-base58>",
    amount: "42.5",
    evidenceHashes: ["<invoice-hash>"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: escrowId
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: escrowId
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: escrowId
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: escrowId,
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["<judgement-hash>"]
)
```

`NativeEscrowInstructionBuilders.cancelAssetLock` は、汎用の資産ロックを取り消します。紛争の解決者用の権限トークンは、`NativeEscrowPermissions.canResolveEscrowDispute` として利用できます。

## クエリとイベント {#queries-and-events}

エスクローのクエリは、ステータスページ、照合ジョブ、サポートツールに使用します：

| クエリ | 目的 | 実行できる主体 |
| --- | --- | --- |
| `FindAssetEscrowById` | `EscrowId` を指定して、1 つのエスクローまたはロックを読み取ります。 | `CanReadAllLedgerData` の保持者 |
| `FindAssetEscrows` | エスクローとロックのレコードを一覧表示します。 | `CanReadAllLedgerData` の保持者 |
| `FindAssetEscrowsByStatus` | `AssetEscrowStatus` を指定して、レコードを一覧表示します。 | `CanReadAllLedgerData` の保持者 |
| `FindAssetEscrowsBySeller` | 売り手、またはロックを作成したアカウントが開設したレコードを一覧表示します。 | その売り手 |
| `FindAssetEscrowsByBuyer` | 買い手が受諾したマーケットプレイスエスクロー、または宛先に支払うロックと条件付きエスクローを一覧表示します。 | その買い手 |
| `FindAssetEscrowsByAssetDefinitionV1` | 1 つの資産定義を保持するすべてのエスクローを一覧表示します。 | 資産定義の所有者 |

最初の `FindAssetEscrowsByAssetDefinitionV1` クエリの前に、所有者はその資産定義について `InitializeAssetEscrowReadScopeV1` を 1 回送信します。

`EscrowEventFilter` を使うと、エスクロー ID、売り手、買い手、ステータス、イベントセットのマスクを指定して、エスクローとロックのイベントを購読できます。このイベントファミリーには、`Opened`、`Accepted`、`PaymentSent`、`Released`、`Cancelled`、`Expired`、`Disputed`、`Attested`、`Resolved` があります。ロックの引き出しでは、`Released` が発行されます。

## 運用上の注意 {#operational-notes}

- 大きな請求書、チャットログ、判決、監査バンドルはエスクローレコードの外に保存し、そのハッシュを証拠として添付してください。
- アプリケーションでは、安定した方法で `EscrowId` を導出してください。これにより、再試行しても、同じオファーに対して重複したエスクローが作成されることはありません。
- `CanResolveEscrowDispute` は、紛争処理を担当するアカウントまたはロールにのみ付与してください。
- オフチェーンの支払いの検証は、アプリケーションのポリシーとして扱ってください。Iroha が記録するのは、カストディとライフサイクルの遷移です。法定通貨や外部の支払い手段を単独で検証することはありません。
