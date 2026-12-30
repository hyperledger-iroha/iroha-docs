---
translation_locale: zh-hant
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# 原生資產託管 {#native-asset-escrow}

## 成果 {#outcome}

在市集託管與繫結目的地的資產鎖定之間做出選擇，以 Rust 或 Python 執行目前具型別的生命週期，將每次鎖定重試繫結至您實際觀察到的剩餘數量，並從 JavaScript 編譯原生 Kotodama 託管介面。

## 先決條件 {#prerequisites}

- 一個數值資產定義，以及一個擁有足夠數量的開立者或賣方。
- 每個送出步驟的當事方，都需要一個已注資的單一金鑰 I105 帳戶。各當事方支付自己交易的網路費用。
- 來自 Iroha 提交 `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` 的目前 Rust 或 Python SDK。
- JavaScript 編譯器範例需要 Node.js 24，以及在本機建置的 `@iroha/iroha-js` 套件及其原生 `iroha_js_host`；請依照 [JavaScript SDK 原始碼建置設定](/zh-hant/guide/tutorials/javascript.md#build-from-source)操作。瀏覽器建置必須提供 `compilerUrl`，而不是載入原生主機模組。
- [啟動 Iroha](/zh-hant/get-started/launch-iroha.md) 中產生的本機網路，或各當事方持有該資產的其他網路。如果資產政策允許，資產擁有者可以使用一般的生命週期。裁決爭議需要全域的 `CanResolveEscrowDispute` 權限。

市集託管會為賣方、買方、鏈外付款與釋放建立模型。一般鎖定會指名目的地，並可選擇另外指定釋放授權主體；它們支援部分提取、取消與到期。

## 步驟 {#steps}

### 1. 使用 Rust 完成市集託管 {#_1-complete-a-marketplace-escrow-with-rust}

此函式接收實際的具型別 ID 與用戶端。它會開立 40 單位的託管，讓買方接受並標記已完成鏈下付款，然後讓賣方釋放託管的資產。每次送出都透過 `FeePaymentIntent` 指定由授權主體支付費用，而 `submit` 會在交易成為 Applied 之後回傳。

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

`EscrowId::new(Hash::new("your-offer-name"))` 會從名稱衍生出託管 ID。保管帳戶由帳本管理。即使授予一般的資產移轉權限權杖，也無法在託管生命週期之外提走進行中的託管資產。

### 2. 使用 Python 開立並部分提取通用鎖定 {#_2-open-and-partially-draw-a-generic-lock-with-python}

釋放授權主體會在提取之前查詢已簽署的原生記錄。傳入該確切的 `remaining_amount` 可提供樂觀並行控制：過時的並行請求會遭到拒絕，而不會從託管中重複扣款。

依照 [Python 教學](/zh-hant/guide/tutorials/python.md)所示，為一個確切的網路建立用戶端：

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

此函式接受該用戶端、各當事方的帳戶 ID，以及原始私鑰位元組。SDK 會對 `escrow_id` 文字進行雜湊，藉此衍生帳本的託管 ID。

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

除非您傳入 `fee_payment`，否則由簽署帳戶支付費用。

如果省略 `expected_remaining_amount`，Python SDK 可以自動查詢；但傳入觀察到的值，可讓已簽署的經濟前置條件在應用程式程式碼中清楚可見。

對於 Rust 鎖定流程，目前的建構函式同樣需要觀察到的數量：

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

`DrawdownAssetLock::new` 接受三個值；`CancelAssetLock::new` 接受兩個值。如果鎖定所持有的金額不同，兩者都會拒絕請求。

### 3. 從 JavaScript 編譯 Kotodama 託管介面 {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript 無需自行構造無型別的原生指令。目前編譯器向 Kotodama 公開帳本託管內建函式；部署隨後遵循[建置並部署智慧合約](./smart-contracts.md)。`open_offer` 進入點是 `authorize(Admin)`，因此執行器要求其呼叫者持有針對已部署位址和 `permission: "Admin"` 的 `CanUseContractPermission`。

將此內容儲存為 `native_escrow.ko`：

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

將下列內容儲存為 `compile-native-escrow.mjs`，並用它從 Node.js 編譯該份確切的原始碼：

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

從必要條件中所述以原始碼建置的套件環境執行它：

```bash
node ./compile-native-escrow.mjs
```

## 驗證 {#verify}

對於市集託管，請在釋放之後查詢 `FindAssetEscrowById` 與雙方持有的資產。該記錄必須為 `Released`，指名接受交易的買方，並顯示沒有剩餘的託管數量。對於上述的 Python 鎖定，請保留回傳的 ID，並重複執行已簽署的查詢：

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

另請查詢目的地持有的資產，並確認增加了四個單位。只有交易收據，而沒有託管記錄與目的地在操作後的狀態，並不是完整的驗證。

## 疑難排解 {#troubleshooting}

- 開立時出現 `Not permitted`，通常表示授權主體無法將所選資產移轉至託管。爭議解決另有獨立的全域 `CanResolveEscrowDispute` 門檻。
- `asset lock remaining amount changed since the drawdown was prepared`（或 `...since the cancellation was prepared`）是樂觀並行衝突。請重新查詢記錄，判斷另一個提取/取消是否為預期操作，並僅在新狀態可接受時簽署新指令。
- 只有所設定的釋放授權主體可以提取受信任的鎖定。目的地不能只因為將會收到資金，就釋放該鎖定。
- 市集釋放只有在進入已接受且付款已送出的狀態之後才有效；取消則僅限於較早的生命週期狀態。
- 到期以具權威性的帳本時間為準。不要將本機時鐘的逾時視為 `ExpireAssetLock` 會成功的證明。
- 費用失敗應由送出該生命週期步驟的當事方負責處理。請分別為買方、賣方或開立者，以及釋放授權者注資。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的原生託管指令模型](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [固定提交中的原生託管整合測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [固定提交中的 Python 託管用戶端方法](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [固定提交中的 Kotodama 原生託管範例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [原生資產託管](/zh-hant/blockchain/escrow.md)
- [同質化資產](./fungible-assets.md)
- [權限與角色](./permissions-and-roles.md)
