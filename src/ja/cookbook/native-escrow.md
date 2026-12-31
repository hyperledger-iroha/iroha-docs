---
translation_locale: ja
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# ネイティブ資産エスクロー {#native-asset-escrow}

## 達成できること {#outcome}

マーケットプレイスのエスクローと、宛先が固定された資産ロックのどちらかを選択し、Rust または Python で現在の型付きライフサイクルを実行します。ロックの再試行は毎回、実際に確認した残額に結び付け、JavaScript からネイティブの Kotodama エスクローインターフェースをコンパイルします。

## 前提条件 {#prerequisites}

- 数値資産の定義と、十分な数量を所有する開設者または売り手。
- ステップを送信する当事者ごとに、資金のある単一鍵の I105 アカウント。各当事者は、自分のトランザクションのネットワーク手数料を支払います。
- Iroha のコミット `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` に含まれる、現在の Rust または Python SDK。
- JavaScript のコンパイラーの例では、Node.js 24 に加えて、ローカルでビルドした `@iroha/iroha-js` パッケージと、そのネイティブの `iroha_js_host`。[JavaScript SDK をソースからビルドする手順](/ja/guide/tutorials/javascript.md#build-from-source)に従ってください。ブラウザー向けのビルドでは、ネイティブホストを読み込む代わりに `compilerUrl` を指定する必要があります。
- [Iroha の起動](/ja/get-started/launch-iroha.md)で生成したローカルネットワーク、または当事者が資産を保有している別のネットワーク。資産の所有者は、資産のポリシーで許可されていれば、通常のライフサイクルを使用できます。紛争を解決するには、グローバルな `CanResolveEscrowDispute` 権限が必要です。

マーケットプレイスのエスクローは、売り手、買い手、オフチェーンでの支払い、解放をモデル化します。汎用ロックでは宛先を指定し、必要に応じて別の解放の認可主体も指定します。汎用ロックは、一部の引き出し、取り消し、期限切れに対応しています。

## 手順 {#steps}

### 1. Rust でマーケットプレイスエスクローを完了する {#_1-complete-a-marketplace-escrow-with-rust}

この関数は、実際の型付き ID とクライアントを受け取ります。40 単位のエスクローを開設し、買い手が受諾してオフチェーンでの支払いを通知した後、売り手がカストディを解放します。各送信では、`FeePaymentIntent` を通じて認可主体を手数料の支払者に指定し、`submit` はトランザクションが Applied になった後に戻ります。

```rust
use eyre::{Result, ensure};
use iroha::{
    blocking::Client,
    crypto::Hash,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};

fn complete_marketplace_escrow(
    seller: &Client,
    buyer: &Client,
    escrow_id: EscrowId,
    asset_definition: AssetDefinitionId,
) -> Result<AssetEscrowRecord> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition,
            Quantity::from(40_u64),
            vec![Hash::new("cookbook-fiat-invoice")],
        ),
        fee.clone(),
    )?;
    buyer.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    let record = seller
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?;
    ensure!(record.status == AssetEscrowStatus::Released);
    Ok(record)
}
```

`EscrowId::new(Hash::new("your-offer-name"))` は、名前からエスクロー ID を導出します。カストディアカウントは台帳が管理します。通常の資産移転トークンを付与しても、有効なカストディの資産をエスクローのライフサイクル外で引き出せるようにはなりません。

### 2. Python で汎用ロックを開設し、一部を引き出す {#_2-open-and-partially-draw-a-generic-lock-with-python}

解放の認可主体は、引き出しの前に、署名付きクエリでネイティブのレコードを照会します。その正確な `remaining_amount` を渡すことで、楽観的な並行性制御が働きます。つまり、古い状態に基づく並行リクエストは拒否され、カストディから二重に引き落とされることはありません。

[Python チュートリアル](/ja/guide/tutorials/python.md)と同様に、特定の 1 つのネットワーク用のクライアントを作成します：

```python
import os

from iroha_python import LocalSigningContext, NetworkId, create_torii_client

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    chain_discriminant=753,
)
```

この関数は、そのクライアントと、当事者のアカウント ID および秘密鍵の生のバイト列を受け取ります。SDK は、`escrow_id` のテキストをハッシュ化して、台帳のエスクロー ID を導出します。

```python
import secrets
import time
from decimal import Decimal


def escrow_status(record):
    status = record["status"]
    if isinstance(status, dict):
        return status.get("status", status.get("kind"))
    return str(status)


def open_and_draw_lock(
    *,
    client,
    network_id,
    opener,
    opener_private_key,
    release_authority,
    release_private_key,
    destination,
    asset_definition_id,
):
    escrow_id = f"cookbook_lock_{secrets.token_hex(12)}"

    client.open_asset_lock_and_wait(
        authority=opener,
        private_key=opener_private_key,
        escrow_id=escrow_id,
        asset_definition_id=asset_definition_id,
        destination=destination,
        amount="10",
        release_authority=release_authority,
        expires_at_ms=int(time.time() * 1000) + 3_600_000,
        wait=True,
    )

    before = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )
    client.drawdown_asset_lock_and_wait(
        authority=release_authority,
        private_key=release_private_key,
        escrow_id=escrow_id,
        amount="4",
        expected_remaining_amount=before["remaining_amount"],
        wait=True,
    )
    after = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )

    assert escrow_status(before) == "Locked"
    assert Decimal(str(before["remaining_amount"])) == Decimal("10")
    assert escrow_status(after) == "Locked"
    assert Decimal(str(after["remaining_amount"])) == Decimal("6")
    return escrow_id, after
```

`fee_payment` を渡さない限り、署名アカウントが手数料を支払います。

`expected_remaining_amount` を省略すると、Python SDK が自動的に照会できます。ただし、確認した値を渡せば、署名対象となる経済的な前提条件がアプリケーションコードで明確になります。

Rust のロックの処理では、現在のコンストラクターにも、確認した金額が必要です：

```rust
let before = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
release_authority.submit(
    DrawdownAssetLock::new(
        lock_id,
        Quantity::from(4_u64),
        before.remaining_amount,
    ),
    FeePaymentIntent::authority(Vec::new(), None),
)?;

let current = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
opener.submit(
    CancelAssetLock::new(lock_id, current.remaining_amount),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

`DrawdownAssetLock::new` は 3 つの値を取り、`CancelAssetLock::new` は 2 つの値を取ります。どちらも、ロックが保持する金額が異なる場合はリクエストを拒否します。

### 3. JavaScript から Kotodama のエスクロー機能をコンパイルする {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript は型のないネイティブ命令を発明する必要はありません。現在のコンパイラはブロックチェーン台帳のエスクロービルトインを Kotodama に公開しており、その後のデプロイメントは [スマートコントラクトを構築してデプロイする](./smart-contracts.md) に従います。`open_offer` エントリポイントは `authorize(Admin)` であるため、実行者は呼び出し元に対し、デプロイされたアドレスと `permission: "Admin"` を対象とする `CanUseContractPermission` を保持していることを要求します。

次の内容を `native_escrow.ko` として保存します：

```kotodama
seiyaku NativeEscrowAitai {
    permission Admin;
    error enum EscrowError {
        NonPositiveAmount = 1,
    }

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        require(amount > 0, EscrowError::NonPositiveAmount);
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
        );
    }
}
```

次の内容を `compile-native-escrow.mjs` として保存し、これを使って Node.js からそのソースをそのままコンパイルします：

```js
import { readFile } from 'node:fs/promises'
import { compileKotodamaProgram } from '@iroha/iroha-js/kotodama-compiler'

const source = await readFile('./native_escrow.ko', 'utf8')

const result = await compileKotodamaProgram(source, {
  sourceName: 'native_escrow.ko',
})
if (!result.ok) {
  throw new Error(JSON.stringify(result.diagnostics, null, 2))
}
console.log({
  codeHashHex: result.output.codeHashHex,
  entrypoints: result.output.manifest.entrypoints.map(({ name }) => name),
})
```

前提条件で説明した、ソースからビルドしたパッケージの環境で実行します：

```bash
node ./compile-native-escrow.mjs
```

## 確認する {#verify}

マーケットプレイスのエスクローでは、解放後に `FindAssetEscrowById` と両当事者の資産残高を照会します。レコードは `Released` であり、受諾した買い手を示し、カストディの残りがないことを示していなければなりません。上の Python のロックでは、返された ID を保持し、署名付きクエリを再度実行します：

```python
record = client.get_asset_escrow(
    escrow_id=escrow_id,
    network_id=network_id,
    authority=release_authority,
    private_key=release_private_key,
)
assert escrow_status(record) == "Locked"
assert Decimal(str(record["remaining_amount"])) == Decimal("6")
```

宛先の資産残高も照会し、4 単位増えたことを確認してください。エスクローのレコードと宛先の事後の状態がなければ、トランザクションのレシートだけでは検証は不完全です。

## トラブルシューティング {#troubleshooting}

- 開設時の `Not permitted` は、通常、認可主体が選択した資産をカストディに移転できないことを意味します。紛争の解決には、別のグローバルな `CanResolveEscrowDispute` による制限があります。
- `asset lock remaining amount changed since the drawdown was prepared`（または `...since the cancellation was prepared`）は楽観的同時実行の競合です。レコードを再クエリし、他の引き出し/キャンセルが意図されたものであるかどうかを判断し、新しい状態が受け入れ可能な場合にのみ新しい指示に署名してください。
- 解放の認可主体を信頼して設定したロックから引き出せるのは、その認可主体だけです。資金を受け取る予定だというだけで、宛先がロックを解放することはできません。
- マーケットプレイスでの解放は、受諾され、支払い送信済みの状態になった後にのみ有効です。取り消しができるのは、それより前のライフサイクルの状態に限られます。
- 期限切れの判定には、台帳の正式な時刻が使用されます。ローカルの時計でタイムアウトしたことを、`ExpireAssetLock` が成功する証拠として扱わないでください。
- 手数料に関する失敗の原因は、そのライフサイクルのステップを送信した当事者にあります。買い手、売り手／開設者、解放の権限を持つアカウントに、それぞれ個別に入金してください。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおけるネイティブエスクローの命令モデル](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [固定されたコミットにおけるネイティブエスクローの統合テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [固定されたコミットにおける Python のエスクロークライアントメソッド](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [固定されたコミットにおける Kotodama のネイティブエスクローのサンプル](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [ネイティブ資産エスクロー](/ja/blockchain/escrow.md)
- [代替可能資産](./fungible-assets.md)
- [権限とロール](./permissions-and-roles.md)
