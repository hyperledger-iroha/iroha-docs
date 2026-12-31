---
translation_locale: ja
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# 現実資産 {#real-world-assets}

現実資産（RWA）は、所有権または管理をオンチェーンで追跡する、オフチェーンの資産を表します。Iroha の RWA は、生成された識別子、所有者のアカウント、数量、業務メタデータ、来歴、任意のライフサイクル制御を持つ、登録済みの台帳ロットです。

::: warning

既定のエグゼキューターは、ジェネシスブロックの中でも、すべての RWA 命令を拒否します。これを使うネットワークでは、RWA データを読み取ることはできますが、誰もロットを登録できないため、クエリは何も返しません。RWA を使うには、`RwaInstructionBox` を受け入れる[エグゼキューター](/ja/blockchain/permissions.md#runtime-validators)をネットワークにインストールする必要があります。このページの以降の部分では、そのようなネットワークでの命令の動作を説明します。

:::

既定のエグゼキューターを使うネットワークでオフチェーン資産を表すには、分割可能な数量には[数値資産](/ja/blockchain/assets.md)を、単一の品目には [NFT](/ja/blockchain/nfts.md) を、債務には[債券](/ja/blockchain/financial-instruments.md#bonds)を使ってください。

RWA は、数値資産の残高とは異なります：

- 数値資産は、アカウントが保有する代替可能な残高である
- NFT は、所有者が 1 人だけの、一意のオンチェーンレコードである
- RWA は、業務メタデータ、数量、ホールド、凍結、償還の状態、来歴、コントローラーのポリシーを持つことができるロットである

台帳で、代替可能な残高だけでなく、特定のオフチェーンのロットを表す必要がある場合に、RWA を使ってください。

## RWA ロット {#rwa-lot}

RWA ロットには、次のものが含まれます：

- `id`：生成された正規の RWA 識別子。`<hash>$<domain>` と表示される
- `owned_by`：現在ロットを所有しているアカウント
- `quantity`：ロットが表す未償還の数量
- `spec`：小数点以下の桁数など、数量の仕様
- `primary_reference`：オフチェーンの受領書、証明書、請求書、または登録簿への主な参照
- `status`：業務上のステータスを示すテキスト（任意）
- `metadata`：業務のコンテキストとインデックス作成に使う、コンパクトな JSON フィールド
- `parents`：このロットの導出元となったロット
- `controls`：コントローラーのアカウント、コントローラーのロール、有効化されたコントローラーの操作
- `is_frozen` と `held_quantity`：ランタイムが強制するライフサイクルの状態

オンチェーンのペイロードは、コンパクトに保ってください。大きな法的文書、検査報告書、監査バンドルは WSV の外に保存し、ダイジェスト、URI、SoraFS パス、またはマニフェストへの参照を RWA のメタデータに入れます。

## 識別子 {#identifiers}

`RegisterRwa` は、呼び出し元が選んだ `id` を受け付けず、`owner` フィールドも受け付けません。トランザクションの認可主体が最初の `owned_by` アカウントになり、ランタイムが対象ドメイン内に `RwaId` を生成します。

RWA ID のテキスト形式は次のとおりです：

```text
<generated-hash>$<domain>
```

例：

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

アプリケーションは、業務上の識別子を `primary_reference` または `metadata` に保存し、トランザクションがコミットされた後に、`RwaEvent::Created`、`FindRwas`、`/v1/rwas`、またはエクスプローラーのルートから、生成された `RwaId` を見つけてください。

## ライフサイクル {#lifecycle}

RWA の一般的なワークフローには、次のものがあります：

| 操作 | 動作 |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | 生成された ID を持つロットをドメイン内に作成します。トランザクションの認可主体が `owned_by` になります。 |
| `TransferRwa` | 数量を別のアカウントに移します。全量を移転すると、`owned_by` が変わることがあります。一部だけを移転すると、生成された ID を持つ別の子ロットが作成されます。 |
| `HoldRwa` | 数量をホールドします。設定済みのコントローラーと `hold_enabled` が必要です。 |
| `ReleaseRwa` | 数量のホールドを解除します。設定済みのコントローラーと `hold_enabled` が必要です。 |
| `FreezeRwa` | 所有者の通常の操作をブロックします。設定済みのコントローラーと `freeze_enabled` が必要です。 |
| `UnfreezeRwa` | 所有者の通常の操作を再び有効にします。設定済みのコントローラーと `freeze_enabled` が必要です。 |
| `RedeemRwa` | 数量を流通から恒久的に差し引きます。`redeem_enabled` が true の場合、所有者またはコントローラーが送信できます。 |
| `MergeRwas` | ドメインと仕様が同じ親ロットの数量を、生成された子ロットにまとめます。子ロットには制御がありません。 |
| `ForceTransferRwa` | コントローラーのフローを通じて数量を移します。設定済みのコントローラーと `force_transfer_enabled` が必要です。 |
| `SetRwaControls` | ロットの制御ポリシーを置き換えます。所有者またはコントローラーである必要があります。 |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | ロットのメタデータを更新します。所有者またはコントローラーである必要があります。凍結されたロットでは、コントローラーでなければなりません。 |

ホールド中の数量は、移転、統合、償還、強制移転ができません。ロットが凍結されている間は、コントローラーだけが移転、統合、償還できます。

`UnregisterRwa` 命令はありません。ロットが表す数量が引き渡し、消費、決済されたとき、またはその他の形で流通から除かれたときは、`RedeemRwa` を使ってオフチェーンのロットを廃止します。

## メタデータと制御 {#metadata-and-controls}

メタデータは、アプリケーションがロットを識別し、検証するのに役立つ、コンパクトな事実情報に使ってください：

- 資産クラス、発行者、カストディアン、または登録簿への参照
- 倉庫、保管庫、ISIN、請求書、証明書の識別子
- アテステーションと法的文書のコンテンツハッシュ
- より大きな証拠バンドルの SoraFS パスまたはマニフェストへの参照
- オフチェーンサービスが使う、満期、法域、コンプライアンスのタグ

`RwaControlPolicy` には、次のフィールドがあります：

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

コントローラーのアカウントとロールが実行できるのは、対応するブール値フラグで有効化された操作だけです。このポリシーには、移転の許可リストはありません。

## クエリ、イベント、API {#queries-events-and-apis}

登録済みの RWA ロットを一覧表示するには、[`FindRwas`](/ja/reference/queries.md#assets-nfts-and-rwas) を使います。ライブ更新が必要なアプリケーションは、[`Rwa` データイベント](/ja/blockchain/filters.md#data-event-filters)を購読することで、作成、所有者の変更、分割、統合、償還、凍結、凍結解除、ホールド、ホールド解除、強制移転、制御の変更、メタデータのイベントを受け取れます。

Torii は、`/v1/rwas` や `/v1/rwas/query` などのチェーン状態のルートを公開します。また、該当するルートファミリーが有効な場合は、`/v1/explorer/rwas` や `/v1/explorer/rwas/{rwa_id}` などのエクスプローラールートも公開します。生成されたクライアントでは、ノードが公開するレスポンスの正確な形式について、ライブの [`/openapi.json`](/ja/reference/torii-endpoints.md#common-endpoints) ドキュメントを優先してください。

### Taira で試す {#try-it-on-taira}

公開 Taira に現在、登録済みの RWA ロットがあるかどうかを確認します：

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

ライブの Taira OpenAPI ドキュメントが公開している RWA ルートを一覧表示します：

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

ネットワークにロットがない場合、`items` の出力が空になるのは正常です。登録、移転、ホールド、凍結、償還は、署名済みトランザクションです。

## 試してみる {#try-it}

以下の例では、[共通のセットアップ](/ja/guide/tutorials/python.md#shared-setup)で用意した Python SDK の機能を使います。トランザクションを送信する前に、アカウント ID、秘密鍵、生成されたロット ID を、自分のネットワークの値に置き換えてください。台帳を変更する例は、エグゼキューターが RWA 命令を受け入れるネットワークでのみ動作します。

これらの例は、2 つのヘルパーを共有します。`NETWORK_ID` と `CHAIN_DISCRIMINANT` はネットワークを識別し、`authority_fee_payment` は、署名するアカウントが手数料を支払うようにします：

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### RWA API ルートを確認する {#discover-rwa-api-routes}

この読み取り専用の例では、稼働中の Torii ノードに、アプリ向けのどの RWA ルートが有効になっているかを問い合わせます：

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

一覧が空の場合でも、ノードは他の Torii API を通じて RWA の命令とクエリに対応している可能性があります。ただし、任意の JSON ルートファミリーは公開していません。

### 倉荷証券を登録する {#register-a-warehouse-receipt}

1 つの業務操作を 1 つの署名済みトランザクションにする場合は、ドラフトを使います。業務上の受領番号は `primary_reference` に入れます。台帳の ID は、トランザクションがコミットされた後に生成されます。

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

トランザクションがコミットされたら、アカウントが所有するロットを一覧表示し、生成された RWA ID を見つけます：

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

エクスプローラールートを有効にしているノードは、業務上の参照番号も返せます：

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### 検査証明の検証と手数料の分配 {#verify-an-inspection-and-split-fees}

新しい倉庫証券とエクスプローラーを有効にしたノードを使います。Aliceは一つのトランザクションで作者に `ROSE_ASSET` を 2 単位、仲介者に 1 単位支払い、ロットの全 100 単位をBobに移転します。ネットワーク手数料は別に用意してください。

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

この例では検査員の役割を模擬します。実際の引き渡しでは報告書と署名済みの証明書をチェーン外に保管し、検査員の公開鍵を独立した経路で入手します。クライアントが署名を検証します。台帳には証明書のダイジェストが記録されます。

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

`Applied` の後で、このトランザクションの所有者、ダイジェスト、両方の入金を確認します。タイムアウトした場合は、再試行の前に表示されたハッシュで検索してください。

### 一時的な保留を付けて移転する {#transfer-with-a-temporary-hold}

チェーンが返した、生成済みの RWA ID を使います。この例では、`alice` が所有者であり、`hold_enabled` が有効なコントローラーとしても設定されていることを前提とします。

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

オフチェーンの処理が成功したら、`ReleaseRwa` を送信します：

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### 制御と監査用メタデータを追加する {#add-controls-and-audit-metadata}

制御とメタデータは別のものです。制御はコントローラーのポリシーに使い、メタデータは、アプリケーションや監査人が表示する必要のある事実情報に使ってください：

```python
draft = new_draft(alice)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

submit_draft(draft, alice_pair)
```

### 数量を償還または償却する {#redeem-or-retire-quantity}

ロットが表すオフチェーン資産が引き渡されたとき、消費または廃止されたとき、またはその他の形で流通から除かれたときは、`RedeemRwa` を送信します。これにより、送信した数量がロットから恒久的に差し引かれます。ロットで `redeem_enabled` が有効になっている必要があります。署名者は、所有者またはコントローラーでなければなりません。

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### コンプライアンス審査中に凍結する {#freeze-during-compliance-review}

オフチェーンの審査のために、所有者の通常の操作をブロックする必要がある場合は、`FreezeRwa` を送信します。署名者は、コントローラーでなければなりません。ロットで `freeze_enabled` が有効になっている必要があります。

```python
draft = new_draft(alice)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

submit_draft(draft, alice_pair)
```

審査に合格したら、`UnfreezeRwa` を送信します：

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### 売掛債権 {#invoice-receivable}

請求書を RWA ロットとして表すには、請求書番号を `primary_reference` とメタデータに保存します。登録後は、生成された ID を移転と償還に使います。

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

売掛債権の資金調達または支払いが行われたら、生成された請求書ロットの ID を使います：

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

オフチェーンの決済後、ロットが表す金額を償還します：

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### カーボンクレジットの償却 {#carbon-credit-retirement}

利用済みとして申告されたカーボンクレジットを流通から除くには、`RedeemRwa` を送信します。オフチェーンの証明書または登録簿の証明は、メタデータに保存します：

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### 2 つのロットを統合する {#merge-two-lots}

オフチェーンの 2 つのポジションを 1 つにまとめるときは、ロットを統合します。親ロットは、同じドメインにあり、同じ数量仕様を使っている必要があります。子ロットの ID は、ランタイムが生成します。

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

submit_draft(draft, alice_pair)
```

Python でのトランザクションの完全な例については、[現実資産](/ja/guide/tutorials/python.md#real-world-assets)を参照してください。

## 関連ドキュメント {#related-docs}

- [資産](/ja/blockchain/assets.md)
- [メタデータ](/ja/blockchain/metadata.md)
- [Iroha 特殊命令](/ja/blockchain/instructions.md)
- [クエリ](/ja/reference/queries.md#assets-nfts-and-rwas)
- [Torii エンドポイント](/ja/reference/torii-endpoints.md#app-and-sora-route-families)
