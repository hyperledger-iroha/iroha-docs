---
translation_locale: ja
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[送金を実行する](/ja/guide/tutorials/index.md#run-the-transfer)

`iroha-python` は Python SDK です。台帳の状態の読み取り、トランザクションの構築と署名、ファイナリティの待機、イベントのストリーミングに使用できます。Python 3.10 以降が必要です。ノードと同じワイヤ形式を使用するように、ノードと同じソースリビジョンからビルドしてください。

[クイックスタート](#quickstart)はローカルネットワークに対して実行します。後半の例は、`https://taira.sora.org` の公開 Taira を対象としています。読み取り専用のルートであっても、正規のアカウント署名や、対象ネットワークに厳密に結び付いた運用者署名が必要な場合があり、そのような例には個別に印を付けています。状態を変更する例はトランザクションのテンプレートです。送信するには、実在する Taira の認可主体、秘密鍵、型付きの手数料支払いインテント、十分なテストネットの XOR、および対象ルートで求められる認証が必要です。

例は次の順序で使用してください：

| 段階 | 公開 Taira に対して実行できるか | 必要なもの |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| 匿名の読み取り呼び出し | はい | インストール済みの SDK ホイールとネットワークアクセス |
| アカウントまたは運用者の認証が必要な読み取り | 受け入れ済みの自分の ID がある場合のみ | Taira の正確な `NetworkId` と、対応するアカウント鍵または運用者鍵 |
| ローカルでの署名と命令ビルダー | `submit()` まではネットワーク呼び出しなし | ネイティブ拡張と自分の鍵素材 |
| 状態を変更するトランザクションとサービス呼び出し | 資金を持つ自分のアカウントがある場合のみ | 認可主体のアカウント、秘密鍵、Taira の正確な `NetworkId`、型付きの手数料インテント、手数料に使う資産の残高、ルートトークン |
| Connect フレームのコーデック、暗号、GPU ヘルパー | ローカルのみ | ネイティブ拡張。GPU ヘルパーには CUDA 対応のバックエンドも必要 |

## インストール {#install}

Iroha リポジトリのルートで、ノードが実行しているリビジョンから両方のホイールをビルドします。ネイティブホイールには、固定された Rust ツールチェーンが必要です：

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes -r python/iroha_python/requirements-ci.lock
cd python/iroha_native
IROHA_PYTHON_SKIP_RUNTIME_LINK=1 maturin build --release --out ../../dist/python-native
cd ../..
python -m pip install --no-build-isolation python/norito_py python/iroha_torii_client
python -m pip wheel --no-build-isolation --no-deps python/iroha_python -w dist/python-sdk
python -m pip install dist/python-native/*.whl dist/python-sdk/*.whl
```

WebSockets によるストリーミングには、`ws` エクストラでインストールされる `websocket-client` パッケージも必要です。ネイティブのエクスポートが読み込まれることを確認してください：

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

アカウントのコンストラクター、厳密な I105 パーサー、命令ビルダー、署名、暗号処理、SoraFS のネイティブヘルパー、GPU ヘルパー、Connect フレームのコーデックには、ネイティブホイールが必要です。アカウントの検証では、このリリースのすべての鍵アルゴリズムと、完全な重み付きマルチシグポリシーを受け入れます。前後に空白がある値や不正な形式の鍵は拒否します。ネイティブの検証機能がない場合は、明示的に失敗します。別パッケージの `iroha-torii-client` は、ネイティブホイールなしで匿名の HTTP リクエストを実行できますが、アカウント操作にはやはりネイティブホイールが必要です。

## クイックスタート {#quickstart}

このプログラムは、[ローカルネットワークを準備する](/ja/guide/tutorials/index.md#prepare-a-local-network)で設定した変数を使用します。

### 接続する {#connect}

```python
import os

from iroha_python import (
    Ed25519KeyPair,
    F,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
    create_torii_client,
)

CHAIN_DISCRIMINANT = 753

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
pair = Ed25519KeyPair.from_private_key_hex(os.environ["IROHA_PRIVATE_KEY_HEX"])
account_id = pair.account_id(discriminant=CHAIN_DISCRIMINANT)

client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    canonical_request_auth=ToriiCanonicalRequestAuth(
        network_id=network_id.literal,
        account_id=account_id,
        signer=pair.sign,
        public_key=pair.public_key,
    ),
    chain_discriminant=CHAIN_DISCRIMINANT,
)
```

`chain_discriminant` は、アカウント ID がアドレスプレフィックスとして持つ番号です。生成されたローカルネットワークでは 753、Taira では 369 です。

### 読み取り {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### 送信と確認 {#submit-and-confirm}

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=network_id,
        authority=account_id,
        fee_payment=authority_fee_payment(
            charge_limits=[{"kind": "nexus", "asset_definition_id": definition, "max_amount": "1"}]
        ),
        chain_discriminant=CHAIN_DISCRIMINANT,
    )
)
draft.transfer_asset_quantity(
    f"{definition}#{account_id}", "1", os.environ["IROHA_RECIPIENT"]
)

envelope = draft.sign(pair.private_key)
tx_hash = envelope.hash_hex()
print("submitting", tx_hash)

final = client.submit_transaction_envelope_and_wait(envelope, timeout=60)
print("applied in block", final["status"]["block_height"])
```

`quote_and_sign` には HTTPS が必要です。HTTP を使うこのローカルネットワークでは、`charge_limits` で手数料の上限を 1 XOR に設定します。Ed25519 の秘密鍵と `draft.sign` を使い、この上限を含むトランザクションに署名します。

`submit_transaction_envelope_and_wait` は、トランザクションが `Applied` になると戻ります。送信前にハッシュを保存してください。接続が切れた場合や待機がタイムアウトした場合は、新しいトランザクションを送信せず、ステータスをもう一度読み取ってください：

```python
print(client.get_transaction_status(tx_hash))
```

### イベントをストリーミングする {#stream-events}

::: warning
ストリームはライブ配信のみです。開く前に発生したイベントは送信されないため、トランザクションを送信する前に別のスレッドで開いてください。
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### エラーを処理する {#handle-errors}

| 例外 | 意味 |
| --- | --- |
| `ToriiError` | Torii がリクエストを拒否しました。`status`、`code`、`message`、`reject_code` を確認してください。 |
| `ToriiQueryError`, `ListQueryError` | コレクションクエリが無効です。 |
| `TransactionStatusError` | トランザクションが拒否されたか、期限切れになりました。`hash_hex` と `status` を確認してください。 |
| `SseStreamError` | イベントストリームがエラーで終了しました。`code` と `dropped_messages` を確認してください。 |

署名済みトランザクションの送信後に発生したエラーには、`signed_transaction_hash_hex` 属性があります。結果を調べるために使用してください。

## 共通のセットアップ {#shared-setup}

状態を変更するテンプレートでは、この設定を使用してください。送信する前に、すべてのプレースホルダーを、自分のデプロイ環境の Taira の認可主体、秘密鍵、トークン、資産 ID、アカウント ID に置き換えてください。

`authority` はトランザクションに署名するアカウントで、`private_key` はこのアカウントに対応している必要があります。これらの例では、鍵からアカウント ID を導出します。トランザクションは、ジェネシスから導出された Taira の正確な `NetworkId` に結び付けられます。チェーンの UUID はデプロイ環境のラベルであり、トランザクションの識別情報ではありません。手数料には、アプリケーションのメタデータとは独立して、型付きの支払いインテントと正確なライブ見積もりを使用します。以下のプレースホルダーは、誤って送信されないように意図的に無効な値にしています。

Taira がリセットされると、ネットワーク ID が変わります。自分の値を、ネットワークが報告する値および運用者の告知と比較してください。

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

```python
from iroha_python import (
    Ed25519KeyPair,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiClient,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

TORII_URL = "https://taira.sora.org"
# The network_id that the command above prints. It starts with "hash:".
TAIRA_NETWORK_ID = NetworkId.parse("<TAIRA_NETWORK_ID>")
TAIRA_DISCRIMINANT = 369
AUTH_TOKEN = None

# Replace these placeholders with the real signing keys for your accounts.
alice_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<alice-private-key-hex>"))
bob_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<bob-private-key-hex>"))

# The authority string must identify the same account as the private key.
alice = alice_pair.account_id(discriminant=TAIRA_DISCRIMINANT)
bob = bob_pair.account_id(discriminant=TAIRA_DISCRIMINANT)

canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=alice,
    signer=alice_pair.sign,
    public_key=alice_pair.public_key,
)

# An asset definition ID is a Base58 string. A balance adds the owner's account.
ROSE_DEFINITION = "<rose-asset-definition-id>"
ROSE_ASSET = f"{ROSE_DEFINITION}#{alice}"
WONDERLAND = "wonderland.universal"
BADGE_NFT = f"badge${WONDERLAND}"

APP_METADATA = {"source": "python-docs"}
# Torii replaces the empty maxima with an exact, validated live fee quote before
# anything is signed. The payer remains the transaction authority.
BASE_FEE_PAYMENT = authority_fee_payment(charge_limits=[])

client = ToriiClient(
    TORII_URL,
    local_signing_context=LocalSigningContext(TAIRA_NETWORK_ID),
    canonical_request_auth=canonical_auth,
    auth_token=AUTH_TOKEN,
    chain_discriminant=TAIRA_DISCRIMINANT,
)


def submit(*instructions):
    draft = TransactionDraft(
        TransactionConfig(
            network_id=TAIRA_NETWORK_ID,
            authority=alice,
            fee_payment=BASE_FEE_PAYMENT,
            chain_discriminant=TAIRA_DISCRIMINANT,
            metadata=APP_METADATA,
        )
    )
    draft.extend_instructions(instructions)

    # Freeze one payload, obtain its exact fee limits, and sign that same payload.
    envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
    status = client.submit_transaction_envelope_and_wait(envelope)
    return envelope, fee_quote, status
```

`Instruction.*` の呼び出しは、命令のペイロードを構築するだけです。`submit()` の時点で、SDK が最新の手数料の見積もりを取得し、見積もられたとおりのペイロードに署名して Torii に送信し、ステータスを待ちます。

## 手数料とガス {#fees-and-gas}

書き込みトランザクションには、型付きの `FeePaymentIntent` と、手数料に使う資産の残高が必要です。Taira では、公開フォーセットからテストネット XOR を入手できます。Python SDK は、固定された未署名のペイロードを Torii に送信して正確な手数料の見積もりを取得し、見積もりで支払人やペイロードが差し替えられていないことを検証してから、見積もり済みのインテントに署名します。手数料の選択をトランザクションのメタデータに入れないでください。

上の `submit()` ヘルパーは、認可主体が支払うインテントから始まり、その請求上限は意図的に空になっています。`quote_and_sign()` は、署名する前に、最新の見積もりから上限を設定します：

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=authority_fee_payment(charge_limits=[]),
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata={"source": "python-fee-example"},
    )
)
draft.add_instruction(
    Instruction.set_account_key_value(
        alice,
        "python_fee_example",
        "ready",
    )
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
status = client.submit_transaction_envelope_and_wait(envelope)

for limit in fee_quote["intent"]["value"]["charge_limits"]:
    print(limit["asset_definition_id"], limit["max_amount"])
```

書き込みを送信する前に、認可主体のアカウントが手数料用の資産を十分に保有していることを確認してください。資産 ID はネットワークごとに異なります。次は Taira の XOR です：

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

ライブ見積もりの請求対象が `FEE_ASSET_DEFINITION` であることを確認してください。トランザクションがメタデータによってこの資産を選択するわけではありません。

アプリケーションのメタデータは省略可能で、手数料に関する意味は持ちません：

```python
APP_METADATA = {"source": "python-docs"}

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
```

手数料インテントを省略した場合、想定外の資産による見積もりを受け入れた場合、見積もり後にペイロードを変更した場合、または資金のないアカウントで署名した場合は、そのトランザクションを送信しないでください。

## Taira の匿名読み取り {#anonymous-taira-reads}

これらの呼び出しでは、カタログの境界で匿名の読み取りが許可されている Taira のルートを使用します：

```python
public_client = create_torii_client("https://taira.sora.org", chain_discriminant=369)

# Use raw requests for endpoints that do not need a typed wrapper.
status = public_client.request_json("GET", "/status", expected_status=(200,))
parameters = public_client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Collections parse pages and records into dataclasses.
accounts = public_client.accounts.list(limit=1)
domains = public_client.domains.list(limit=1)
definitions = public_client.asset_definitions.list(limit=1, include_total=True)

# These calls inspect live node subsystems without mutating state.
time_now = public_client.get_time_now()

print(status["build"]["version"])
print(parameters["sumeragi"]["block_cadence_ms"])
print(len(accounts.items), len(domains.items), definitions.total)
print(time_now.now_ms)
```

ページに `total` が含まれるのは、リクエストで `include_total=True` を設定した場合だけです。

`/v1/time/status` と、`/v1/sumeragi/*` にあるすべての運用者用スナップショットは、状態を変更しませんが、対象ネットワークに厳密に結び付いた運用者署名が必要です。匿名で取得できるノードステータスのペイロードには `request_json("GET", "/status")` を使用し、コンセンサスやノードローカルの時計の診断には、以下の運用者向けの設定を使用してください。Connect セッションのステータスは別のプロトコルルートであり、そのセッションの管理トークンが必要です。

## 命令ビルダー {#instruction-builders}

SDK は、最もよく使われる命令ファミリーの型付きビルダーを公開しています。その他の命令は、CLI または別の SDK から[インポート](#json-escape-hatch)できます。以下のスニペットは、台帳を変更するトランザクションのテンプレートです。公開 Taira テストネットへの送信には署名アカウントが必要なため、実際には送信していません。

型付きヘルパーがある場合は、それを優先してください。Python の値を正規化し、形式が無効な場合は早い段階で失敗します。`Instruction.from_json` は、Python ヘルパーがない命令バリアントが必要な場合にのみ使用してください。

| 命令ファミリー | Python のインターフェース |
| --- | --- |
| 登録 | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`。`register_domain` はジェネシス／ブートストラップ用ツール専用 |
| 登録解除 | `unregister_trigger` |
| ミント／バーン | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| 移転 | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| メタデータと制御 | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| 権限 | `grant_account_permission`, `revoke_account_permission` |
| RWA のライフサイクル | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| レポ／決済の拡張 | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| ネイティブ資産ロック | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`、およびクライアントの `*_and_wait` ヘルパー |
| 条件付きエスクロー | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`、およびクライアントの `*_and_wait` ヘルパー |
| コントラクト呼び出し | `TransactionDraft.add_contract_call` |
| ロール、NFT の登録、パラメーター、その他のバリアント | エンコード済みの命令を渡した `Instruction.from_json` |

エスクロー形式の条件付き支払いについては、[ネイティブ資産エスクロー](/ja/blockchain/escrow.md#python-asset-locks)を参照してください。Python には、汎用の資産ロックと条件付きエスクローのヘルパーがありますが、マーケットプレイスエスクローのヘルパーはありません。

### ドメインをセットアップしてから、アカウントと資産を登録する {#set-up-domains-then-register-accounts-and-assets}

通常のドメイン作成では、SNS リース、所有者のケイパビリティ、見積もりガード、ドメインの状態をまとめて検査できるように、宣言的なエイリアスプランナーを使用します。SDK またはオンボーディングサービスで、シークレットを含まない `AliasSetupPlanRequestV1` インテントを作成し、`iroha app alias setup plan` と `iroha app alias setup apply` を使用してください。既定のエグゼキューターは、ジェネシス以降の `Instruction.register_domain` を拒否します。

ドメインを準備するプランがコミットされたら、ドメインが所有するオブジェクトを登録します。Taira のような共有ネットワークでは、自分に割り当てられたドメインとアカウントの名前空間を使用してください。

```python
# The domain and its SNS lease already exist before this transaction.
submit(
    Instruction.register_account(bob, {"display_name": "Bob"}),
    Instruction.register_asset_definition(
        ROSE_DEFINITION,
        owning_domain=WONDERLAND,
        balance_scope_policy="Global",
        name="Rose",
        scale=2,
        mintable="Infinitely",
        metadata={"symbol": "ROS"},
    ),
)
```

新しい定義は、トランザクションの認可主体が所有します。`balance_scope_policy` は `Global` または `DataspaceRestricted` です。`mintable` には、データモデルが受け付ける `Infinitely`、`Once`、`Not`、`Limited(n)` のいずれかの値を指定できます。小数点以下の桁数に制約のない数値資産にする場合は、`scale` を省略します。

### 資産をミント、バーン、移転する {#mint-burn-and-transfer-assets}

これらの呼び出しでは、既存の資産 ID を使用します。まず資産定義を登録し、次に、資産を所有するアカウントの具体的な資産 ID を構築してください。形式は `<definition-id>#<account-id>` で、1 つのデータスペースに限定された残高の場合は、その後に `#dataspace:<id>` が続きます。

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### 所有権を移転する {#transfer-ownership}

所有権を移転すると、ドメイン、資産定義、または NFT を管理する主体が変わります。現在の所有者をトランザクションの認可主体として使用してください。

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### メタデータを設定、削除する {#set-and-remove-metadata}

メタデータの値は、JSON としてシリアライズできる必要があります。`TransactionDraft` を使用する場合、`TransactionConfig` の認可主体が既定の対象アカウントになります。

```python
# Values are encoded as JSON metadata under the target account.
submit(
    Instruction.set_account_key_value(
        alice,
        "profile",
        {"display_name": "Alice", "tier": "operator"},
    )
)

# Removing the key deletes the metadata entry from the account.
submit(Instruction.remove_account_key_value(alice, "profile"))
```

高水準のドラフトヘルパーは、既定ではトランザクションの認可主体を対象とします：

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
# With a draft, account metadata methods default to the draft authority.
draft.set_account_key_value("nickname", "Queen Alice")
draft.remove_account_key_value("nickname")
```

### 現実資産 {#real-world-assets}

既定のエグゼキューターは RWA の命令を拒否するため、これらの例には、エグゼキューターがそれらを受け入れるネットワークが必要です。[現実資産](/ja/blockchain/rwas.md)を参照してください。

RWA ヘルパーは、資産固有のメタデータ、来歴、コントローラーポリシーに、JSON としてシリアライズできるペイロードを使用します。`register_rwa` は `id` や `owner` を受け付けません。ランタイムが `RwaId` を生成し、トランザクションの認可主体が最初の所有者になります。

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Register the lot in a domain. Store business identifiers in primary_reference
# or metadata, then query the generated RWA ID after the transaction commits.
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "commodity": "copper",
            "warehouse": "DXB-01",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": True,
            "redeem_enabled": True,
        },
    }
)
```

登録トランザクションがコミットされたら、`FindRwas`、`/v1/rwas`、RWA イベント、またはエクスプローラーのルート群を使って、生成された ID を調べます：

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

以降の操作では、生成された `hash$domain` 形式の ID を使用します：

```python
registered_rwa_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Transfer, hold, release, freeze, and redeem model the lot lifecycle.
draft.transfer_rwa(
    registered_rwa_id,
    quantity="10",
    destination=bob,
)
draft.hold_rwa(registered_rwa_id, quantity="5")
draft.release_rwa(registered_rwa_id, quantity="5")
draft.freeze_rwa(registered_rwa_id)
draft.unfreeze_rwa(registered_rwa_id)
draft.redeem_rwa(registered_rwa_id, quantity="1")

# RWA metadata and controls are separate from account metadata.
draft.set_rwa_key_value(registered_rwa_id, "auditor", "alice")
draft.remove_rwa_key_value(registered_rwa_id, "auditor")
draft.set_rwa_controls(
    registered_rwa_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)

# Merge consumes quantities from parent lots with the same domain and spec. The
# child lot gets a generated ID.
draft.merge_rwas(
    {
        "parents": [
            {"rwa": registered_rwa_id, "quantity": "40"},
            {
                "rwa": "fedcba9876543210fedcba9876543210"
                "fedcba9876543210fedcba9876543210$commodities.universal",
                "quantity": "60",
            },
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {"merge_reason": "same custodian and quality grade"},
    }
)

# Force transfer requires a configured controller and force_transfer_enabled.
draft.force_transfer_rwa(
    registered_rwa_id,
    quantity="1",
    destination=bob,
)
```

全量の移転では、既存のロットの `owned_by` が変わることがあります。一部の移転と統合では、生成された子ロットが作成されます。

### トリガー {#triggers}

実行対象が別の命令列である場合は、トリガー登録ヘルパーを使用します：

```python
# The trigger executable is just another instruction payload.
reward = Instruction.mint_asset_quantity(ROSE_ASSET, "1")

# Time triggers run on a schedule once registered.
register_hourly = Instruction.register_time_trigger(
    "hourly_reward",
    alice,
    [reward],
    start_ms=1_800_000_000_000,
    period_ms=3_600_000,
    repeats=24,
    metadata={"purpose": "docs"},
)
submit(register_hourly)

# Precommit triggers run during the transaction pipeline.
register_precommit = Instruction.register_precommit_trigger(
    "precommit_reward",
    alice,
    [reward],
    repeats=10,
    metadata={"purpose": "pipeline test"},
)
submit(register_precommit)

# Repetition changes and removal are also transactions.
submit(Instruction.mint_trigger_repetitions("hourly_reward", 5))
submit(Instruction.burn_trigger_repetitions("hourly_reward", 1))
submit(Instruction.unregister_trigger("hourly_reward"))
```

`Instruction.execute_trigger(trigger_id, args=...)` で実行できるのは、呼び出し型トリガーだけです。時間トリガーとプリコミットトリガーに対しては、台帳が拒否します。Python には呼び出し型トリガーを登録するヘルパーがないため、[トリガーのレシピ](/ja/cookbook/triggers.md)に示すように CLI で登録してください。

Torii には、登録済みのトリガーを一覧表示するルートはありません。ノードの運用者は、[運用者クライアント](#governance-runtime-and-admin-surfaces)を使って、完了した実行の履歴を読み取れます：

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` は `Success` または `Failure` です。登録済みのトリガーを照会するには、CLI または Rust SDK を使用してください。

### レポ取引と決済の命令 {#repo-and-settlement-instructions}

レポ取引と二者間決済のヘルパーを使うと、Norito ペイロードを手作業で作成せずに、ドメイン固有の命令バリアントを追加できます：

```python
from iroha_python import (
    RepoCashLeg,
    RepoCollateralLeg,
    RepoGovernance,
    SettlementAtomicity,
    SettlementExecutionOrder,
    SettlementLeg,
    SettlementPlan,
)

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # Keep repo and settlement examples bounded by a short TTL.
    ttl_ms=120_000,
    metadata=APP_METADATA,
)
draft = TransactionDraft(config)

CASH = "<cash-asset-definition-id>"
BOND = "<bond-asset-definition-id>"

# Each repo leg describes one side of the financing agreement.
cash = RepoCashLeg(asset_definition_id=CASH, quantity="1000")
collateral = RepoCollateralLeg(
    asset_definition_id=BOND,
    quantity="1050",
    metadata={"isin": "ABC123"},
)
governance = RepoGovernance(
    haircut_bps=1500,
    margin_frequency_secs=86_400,
    allow_early_repayment=True,
)

# Domain-specific draft methods append the corresponding instructions.
draft.repo_initiate(
    agreement_id="daily_repo",
    initiator=alice,
    counterparty=bob,
    cash_leg=cash,
    collateral_leg=collateral,
    rate_bps=250,
    maturity_timestamp_ms=1_900_000_000_000,
    governance=governance,
)

# Later transactions refer to the agreement by its ID. Unwind uses the immutable
# counterparties, legs, and maturity stored on-chain:
#   Instruction.repo_margin_call("daily_repo")
#   Instruction.repo_unwind("daily_repo")

# DVP/PVP settlement plans encode ordering and atomicity for both legs.
delivery = SettlementLeg(
    asset_definition_id=BOND,
    quantity="10",
    from_account=alice,
    to_account=bob,
    metadata={"isin": "ABC123"},
)
payment = SettlementLeg(
    asset_definition_id=CASH,
    quantity="1000",
    from_account=bob,
    to_account=alice,
)
plan = SettlementPlan(
    order=SettlementExecutionOrder.PAYMENT_THEN_DELIVERY,
    atomicity=SettlementAtomicity.ALL_OR_NOTHING,
)

draft.settlement_dvp(
    settlement_id=f"trade_dvp${alice}",
    delivery_leg=delivery,
    payment_leg=payment,
    plan=plan,
    metadata={"desk": "rates"},
)
draft.settlement_pvp(
    settlement_id=f"trade_pvp${bob}",
    primary_leg=payment,
    counter_leg=delivery,
)

envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

決済 ID は `<reference>$<account>` で、アカウントの部分は、その決済で引き落とされるアカウントの 1 つです。送信する前に、引き落とされる他の各アカウントが、正確な条件に対する `CanExecuteSettlement` 権限を認可主体に付与する必要があります。

### JSON による代替手段 {#json-escape-hatch}

Python ヘルパーが利用できない場合は、別のツールで命令を構築してインポートします。`Instruction.from_json` は、CLI が `--emit-instructions` で出力するエンコード形式を受け付けます。これは、エンコード済みの命令を Base64 で表した JSON 文字列です。`Grant`、`Register`、`SetParameter` について手書きした JSON オブジェクトは受け付けません。

```python
import json
import subprocess

# Any `iroha` command that builds instructions works here.
command = ["iroha", "--emit-instructions", "<ledger-command>", "<arguments>"]
output = subprocess.run(command, check=True, capture_output=True, text=True)

instructions = [
    Instruction.from_json(json.dumps(item), chain_discriminant=TAIRA_DISCRIMINANT)
    for item in json.loads(output.stdout)
]
submit(*instructions)
```

`Instruction.from_norito_bytes` は、同じエンコード済みの命令をバイト列として受け付けます。エンコード形式からは命令の内容がわからないため、信頼できるツールからの命令だけをインポートしてください。

トランザクションの境界では、型付きドラフトの経路を維持してください。この経路は、正確な `NetworkId`、手数料の支払いインテント、署名前に見積もりを取るという不変条件を守ります。`TransactionBuilder` を直接使用する場合も、同じ値に加えて、最新の見積もりの明示的な検証が必要です。そのため、アプリケーションコードにとって近道にはなりません。

生成された命令や内容が不透明な命令は、テストデータとして保存する前に、JSON との間で往復変換してください：

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## トランザクションのワークフロー {#transaction-workflows}

署名する前に複数の命令を構築するアプリケーションでは、`TransactionDraft` を使用してください。ドラフトを使うと、`ttl_ms`、`nonce`、メタデータなどのトランザクション単位の設定を 1 か所にまとめ、署名を 1 回で済ませられます：

```python
config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # TTL and nonce are transaction-level properties shared by all instructions.
    ttl_ms=120_000,
    nonce=1,
    metadata=APP_METADATA,
)

draft = TransactionDraft(config)
# Draft methods append instructions but do not submit anything yet. Domain
# setup is a separate alias-planner flow and has already committed here.
draft.register_account(bob, metadata={"role": "user"})
draft.register_asset_definition(
    ROSE_DEFINITION,
    owning_domain=WONDERLAND,
    balance_scope_policy="Global",
    name="Rose",
    scale=2,
    mintable="Infinitely",
)
draft.mint_asset_quantity(ROSE_ASSET, "100")
draft.transfer_asset_quantity(ROSE_ASSET, "25", bob)

# Quoting freezes the draft, validates exact fee limits, and signs that payload.
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
receipt = client.submit_transaction_envelope(envelope)
status = client.wait_for_transaction_status(envelope.hash_hex(), timeout=30)
print(receipt, status)
```

レビュー、監査、またはウォレットへの引き渡しのために、決定論的なマニフェストをエクスポートします：

```python
import json
from pathlib import Path

# Manifests are review artifacts; they are not submitted by themselves.
manifest = draft.to_manifest_dict(include_creation_time=True)
print(json.dumps(manifest, indent=2))

Path("transaction_manifest.json").write_text(
    draft.to_manifest_json(indent=2, include_creation_time=True),
    encoding="utf-8",
)
```

対象のレーンで必要な場合は、署名する前にレーンプライバシー証明を添付します：

```python
# Attach the proof before signing so it is covered by the transaction hash.
draft.add_lane_privacy_merkle_proof(
    commitment_id=7,
    leaf=bytes.fromhex("aa" * 32),
    leaf_index=3,
    audit_path=[bytes.fromhex("bb" * 32), bytes.fromhex("cc" * 32)],
    proof_backend="halo2/ipa",
    proof_bytes=b"...proof bytes...",
    verifying_key_name="lane_privacy_vk",
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
```

## クエリ {#queries}

コレクションは、生の JSON 辞書ではなくデータクラスを返します。どのコレクションにも同じメソッドがあります：

| メソッド | 結果 |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | 1 ページ（`items` と `next_cursor` を含む） |
| `iter(...)` | 一致するすべての行（ページごとに取得） |
| `rows(select=, aggregate=, ...)` | 選択または集計したフィールドを含む JSON オブジェクトの 1 ページ |
| `count(filter)` | 一致する行の数 |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

クライアントには、`accounts`、`domains`、`asset_definitions`、`nfts`、`rwas`、`transactions`、`repo_agreements`、`subscription_plans`、`subscriptions`、`contract_activity`、`contract_events` のコレクションがあります。`transactions` などの履歴コレクションは、新しいものから古いものへの固定の順序で並び、`sort` と `include_total` を拒否します。

Torii エンドポイントに型付きラッパーがない場合は、汎用のリクエストヘルパーを使用します：

```python
from urllib.request import Request, urlopen

# Read raw JSON from an endpoint that has no typed helper.
payload = client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Prometheus exposition is served at `/metrics` when telemetry is `extended`
# or `full`; it is text, not a `/v1` JSON resource.
request = Request(f"{TORII_URL}/metrics", headers={"Accept": "text/plain"})
with urlopen(request, timeout=5) as response:
    metrics = response.read().decode("utf-8")
```

個々のアカウントには、専用のコレクションがあります。正規の I105 アカウント ID を渡してください：

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` は、資産を保有するアカウントを一覧表示します。

## イベント {#events}

`stream_events` は、イベントごとに `TransactionEvent`、`BlockEvent`、`ProofVerifiedEvent` などの型付きレコードを返します。その他の種類は `GenericEvent` として届きます。SSE のイベント名、ID、再試行のヒント、生のペイロードが必要な場合は、`with_metadata=True` を渡します。正規の `/v1/events/sse` フィードはライブ配信のみです。リプレイ用の ID を出力せず、リプレイログも保持しないため、これらのヘルパーにはカーソルや再開用の引数がありません。再接続すると新しいサブスクリプションが始まり、欠落が生じることがあります。台帳の完全な履歴が必要な場合は、既知の高さから `/v1/blocks/stream` を使用してください。

フィルターでは、`tx_status`、`tx_hash`、`tx_block_height`、`tx_lane_id`、`tx_dataspace_id`、`block_status`、`block_height`、`proof_backend`、`proof_call_hash`、`proof_envelope_hash` の各フィールドを使用できます。トリガーイベント用のフィルターはありません。これらの例はライブイベントを待つため、ストリームが有効で、実際にイベントが流れているノードに対して実行してください。

```python
from iroha_python import F, SseStreamError

# Narrow the stream to one proof backend.
try:
    for event in client.stream_events(
        filter=F.proof_backend == "halo2/ipa", with_metadata=True
    ):
        print(event.id, event.event, event.data)
        break
except SseStreamError as error:
    print(error.code, error.dropped_messages, error.replay_available)

for event in client.stream_events(filter=F.tx_status.in_("Approved", "Rejected")):
    print(event.hash, event.status, event.rejection_code)
    break

for event in client.stream_events(filter=F.block_status == "Committed"):
    print(event.status)
    break
```

## 鍵とアドレス {#keys-and-addresses}

SDK は、ネイティブ拡張に組み込まれたすべての署名アルゴリズムについて、ローカルの署名ヘルパーを公開しています。これらのヘルパーは Taira を呼び出しませんが、ネイティブ拡張が必要です：

```python
from iroha_python import (
    ED25519_ALGORITHM,
    derive_confidential_keyset_from_hex,
    derive_keypair_from_seed,
    hash_blake2b_32,
    verify,
)
from iroha_python.address import AccountAddress

# Key derivation and signing are local; no network call is made here.
ed_pair = derive_keypair_from_seed(b"alice", ED25519_ALGORITHM)
signature = ed_pair.sign(b"payload")
assert verify(ED25519_ALGORITHM, ed_pair.public_key, b"payload", signature)

# The account ID is derived only from the controller key.
address = AccountAddress.from_account(
    public_key=ed_pair.public_key,
    algorithm=ED25519_ALGORITHM,
)
print(address.canonical_hex())
print(address.to_i105(0x02F1))

# Confidential key helpers derive local viewing/spending material.
confidential = derive_confidential_keyset_from_hex("01" * 32)
print(confidential.as_hex())
print(hash_blake2b_32(b"payload").hex())
```

`generate_keypair()`、`derive_keypair_from_seed()`、`AccountAddress.from_account()` は、別のアルゴリズムを指定しない限り ML-DSA-65（`ml-dsa`）を使用します。`draft.quote_and_sign()` と `draft.sign()` は Ed25519 の鍵だけを受け付けます。

使用しているホイールが何に対応しているかを確認するには、`supported_crypto_algorithms()` を使用します。汎用ヘルパーは正規のアルゴリズムラベルを使用し、Ed25519、secp256k1、ML-DSA、GOST、BLS、SM2 のうち、組み込まれているアルゴリズムで動作します：

```python
from iroha_python import (
    CryptoKeyPair,
    derive_keypair_from_seed,
    load_keypair,
    parse_private_key_multihash,
    parse_public_key_multihash,
    private_key_multihash,
    public_key_multihash,
    sign,
    supported_crypto_algorithms,
    verify,
)

message = b"iroha multi-algorithm signing"

# Iterate the algorithms compiled into the installed native extension.
for algorithm in supported_crypto_algorithms():
    keypair = derive_keypair_from_seed(f"docs:{algorithm}".encode(), algorithm)
    signature = keypair.sign(message)

    # Both the object method and the generic helper verify the same signature.
    assert keypair.verify(message, signature)
    assert verify(algorithm, keypair.public_key, message, signature)

    # Loading a private key should reconstruct the same public key.
    loaded = load_keypair(keypair.private_key, algorithm)
    assert loaded.public_key == keypair.public_key
    assert sign(algorithm, loaded.private_key, message) != b""

    # Prefixed multihashes carry the algorithm label with the key bytes.
    public_multihash = public_key_multihash(
        algorithm,
        keypair.public_key,
        prefixed=True,
    )
    private_multihash = private_key_multihash(
        algorithm,
        keypair.private_key,
        prefixed=True,
    )

    public_algorithm, public_key = parse_public_key_multihash(public_multihash)
    private_algorithm, private_key = parse_private_key_multihash(private_multihash)
    restored = CryptoKeyPair.from_private_key_multihash(private_multihash)

    # Round-trip checks catch mismatched algorithm labels or key encodings.
    assert public_algorithm == algorithm
    assert public_key == keypair.public_key
    assert private_algorithm == algorithm
    assert private_key == keypair.private_key
    assert restored == keypair
```

### 中国の SM 暗号 {#chinese-sm-cryptography}

Python SDK は、汎用の SM2 ヘルパーと、SM2 専用の簡易ヘルパーの両方を公開しています。対象ネットワークが想定する SM2 識別用 ID を選択するには、ノードの機能通知を使用してください：

```python
from iroha_python import (
    SM2_ALGORITHM,
    SM2_DEFAULT_DISTINGUISHED_ID,
    derive_keypair_from_seed,
    derive_sm2_keypair_from_seed,
    sign,
    sign_sm2,
    verify,
    verify_sm2,
)

capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Use the node's default SM2 distinguishing ID when the node advertises one.
distid = sm.sm2_distid_default if sm else SM2_DEFAULT_DISTINGUISHED_ID

# The SM2-specific helper accepts the distinguishing ID explicitly.
pair = derive_sm2_keypair_from_seed(bytes.fromhex("11" * 32), distid=distid)
message = b"iroha-sm2-example"
signature = pair.sign(message)

assert pair.verify(message, signature)
assert verify_sm2(pair.public_key, message, signature, distid=distid)
assert sign_sm2(pair.private_key, message, distid=distid) != b""

# The generic API works when you only need the canonical `sm2` label.
generic_pair = derive_keypair_from_seed(bytes.fromhex("22" * 32), SM2_ALGORITHM)
generic_signature = sign(SM2_ALGORITHM, generic_pair.private_key, message)
assert verify(SM2_ALGORITHM, generic_pair.public_key, message, generic_signature)

print(pair.public_key_sec1_hex)
print(pair.public_key_multihash)
```

`crypto.sm.enabled` は、ノードが現在のポリシーで SM 系のアルゴリズムを受け入れるかどうかを示します。同じ機能通知には、SM ハッシュのポリシーとアクセラレーションの状態も含まれます。これらは、SM2 専用の処理を有効にするかどうかを判断するときに役立ちます：

```python
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

# `enabled` is the submit-time policy flag, not just local SDK support.
if capabilities.crypto and capabilities.crypto.sm.enabled:
    sm = capabilities.crypto.sm
    print(sm.default_hash)
    print(sm.allowed_signing)
    print(sm.acceleration.policy)
else:
    print("SM crypto is not enabled by this node")
```

デプロイされたノードについては、認証済みの機能ペイロードを信頼できる情報源として扱ってください。`crypto.sm.enabled` が true であり、通知された署名ポリシーで許可されている場合を除き、SM2 で署名したトランザクションを送信しないでください。

### GOST 鍵と耐量子鍵 {#gost-and-post-quantum-keys}

GOST R 34.10-2012 のパラメーターセットと、ML-DSA（`ml-dsa`）の耐量子署名には、汎用の暗号 API を使用してください。同じ鍵ペアオブジェクトで、署名、検証、multihash のエクスポートを処理できます：

```python
from iroha_python import (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
    ML_DSA_ALGORITHM,
    derive_keypair_from_seed,
    verify,
)
from iroha_python.address import AccountAddress

CHAIN_DISCRIMINANT = 0x02F1
message = b"iroha gost and post-quantum example"

GOST_ALGORITHMS = (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
)

# Derive and verify one local keypair for every GOST parameter set.
for crypto_algorithm in GOST_ALGORITHMS:
    keypair = derive_keypair_from_seed(
        f"docs:{crypto_algorithm}".encode(),
        crypto_algorithm,
    )
    signature = keypair.sign(message)

    assert verify(crypto_algorithm, keypair.public_key, message, signature)

    address = AccountAddress.from_account(
        public_key=keypair.public_key,
        algorithm=crypto_algorithm,
    )
    print(crypto_algorithm)
    print(address.canonical_hex())
    print(address.to_i105(CHAIN_DISCRIMINANT))
    print(keypair.prefixed_public_key_multihash)

# ML-DSA follows the same generic signing and address flow.
mldsa_keypair = derive_keypair_from_seed(b"docs:ml-dsa", ML_DSA_ALGORITHM)
mldsa_signature = mldsa_keypair.sign(message)
assert verify(ML_DSA_ALGORITHM, mldsa_keypair.public_key, message, mldsa_signature)
post_quantum_address = AccountAddress.from_account(
    public_key=mldsa_keypair.public_key,
    algorithm=ML_DSA_ALGORITHM,
)
print(post_quantum_address.canonical_hex())
print(post_quantum_address.to_i105(CHAIN_DISCRIMINANT))
print(mldsa_keypair.prefixed_public_key_multihash)
```

GOST と耐量子の処理は、ノードの認証済みで型付きの機能通知に基づいて有効にしてください：

```python
capabilities = client.get_node_capabilities_typed(
    canonical_auth=canonical_auth,
)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Nodes advertise the signing algorithms they will accept for transactions.
allowed = set(sm.allowed_signing if sm else ())

# Local support is not enough; submit only when the node advertises support.
supports_gost = bool(allowed.intersection(GOST_ALGORITHMS))
supports_post_quantum = "ml-dsa" in allowed
supports_sm2 = "sm2" in allowed and bool(sm and sm.enabled)

print(supports_gost, supports_post_quantum, supports_sm2)
```

必要なアルゴリズムをノードが公開していない場合、その鍵はローカルまたはオフラインのワークフローにのみ使用してください。そのアルゴリズムで署名したトランザクションを、そのノードに送信しないでください。

## 設定を使ったクライアントの作成 {#config-aware-client-creation}

アプリケーションがノード設定をファイルから読み取りつつ、環境固有またはテスト固有の上書きも必要とする場合は、`resolve_torii_client_config` を使用します：

```python
import json
from iroha_python import create_torii_client, resolve_torii_client_config

with open("iroha_config.json", "r", encoding="utf-8") as handle:
    raw_config = json.load(handle)

# Override only the fields that vary by environment.
resolved = resolve_torii_client_config(
    config=raw_config,
    overrides={"timeout_ms": 2_000, "max_retries": 5},
)

# Pass the resolved config into the same client constructor used elsewhere.
client = create_torii_client(
    raw_config.get("torii", {}).get("address", TORII_URL),
    resolved_config=resolved,
)
```

## サブスクリプション {#subscriptions}

サブスクリプションの読み取りと下書きのビルダーは、`iroha_python.ToriiClient` が使用する共有の Torii クライアントから継承されています。変更操作はすべて、リクエスト本文に結び付けられた正規のアカウント署名によって受け入れられ、未署名の下書きを返します。Torii が秘密鍵を受け取ることはなく、下書きを代わりに送信することもありません。

```python
# A plan ID is an asset definition ID. A subscription ID is an NFT ID.
PLAN_ID = "<plan-asset-definition-id>"
SUBSCRIPTION_ID = "compute-001$subscriptions.universal"

# The plan defines billing cadence, retry policy, and usage pricing.
usage_plan = {
    "provider": alice,
    "billing": {
        "cadence": {
            "kind": "monthly_calendar",
            "detail": {"anchor_day": 1, "anchor_time_ms": 0},
        },
        "bill_for": {"period": "previous_period", "value": None},
        "retry_backoff_ms": 86_400_000,
        "max_failures": 3,
        "grace_ms": 604_800_000,
    },
    "pricing": {
        "kind": "usage",
        "detail": {
            "unit_price": "0.024",
            "unit_key": "compute_ms",
            "asset_definition": CASH,
        },
    },
}

# The provider authorizes preparation of a plan-registration draft.
plan_draft = client.create_subscription_plan(
    authority=alice,
    plan_id=PLAN_ID,
    plan=usage_plan,
    canonical_auth=canonical_auth,
)

bob_canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=bob,
    signer=bob_pair.sign,
    public_key=bob_pair.public_key,
)

# The subscriber authorizes preparation of a subscription-creation draft.
subscription_draft = client.create_subscription(
    authority=bob,
    subscription_id=SUBSCRIPTION_ID,
    plan_id=PLAN_ID,
    canonical_auth=bob_canonical_auth,
)

# Usage and charge-now operations also return unsigned transaction drafts.
usage_draft = client.record_subscription_usage(
    SUBSCRIPTION_ID,
    authority=alice,
    unit_key="compute_ms",
    delta="3600000",
    canonical_auth=canonical_auth,
)
charge_draft = client.charge_subscription_now(
    SUBSCRIPTION_ID,
    authority=alice,
    canonical_auth=canonical_auth,
)

# Plan and usage drafts carry a complete unsigned transaction.
for prepared in (plan_draft, usage_draft):
    assert prepared.submitted is False
    print(prepared.transaction_payload_b64, prepared.signing_message_b64)

# Creation and lifecycle drafts carry only the instructions.
for prepared in (subscription_draft, charge_draft):
    print(prepared.action, prepared.tx_instructions)
```

プランまたは使用量の下書きの場合は、ペイロードと署名用メッセージをそのまま、対応するアカウントのローカルウォレットに渡します。ウォレットで要求された操作を検証し、署名済みトランザクションを組み立てて、通常のトランザクションパイプラインで送信してください。Python SDK は、署名用メッセージが返されたペイロードの正規ハッシュであることを検証しますが、署名前にトランザクションをデコードして承認する責任はウォレットにあります。Python SDK には、その他の下書きの `tx_instructions` をトランザクションに追加するヘルパーはありません。

## Connect {#connect-1}

Connect URI の構築と解析はローカルで行います。Connect の ID は、SID を正確な `NetworkId`、アプリの公開鍵、ナンスに結び付けます：

```python
from iroha_python.connect import create_connect_session_preview, parse_connect_uri

# Generate consistent SID, key, nonce, and URI values as one bundle.
preview = create_connect_session_preview(
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
parsed = parse_connect_uri(preview.wallet_uri)

assert parsed.sid == preview.sid_base64url
assert parsed.network_id.literal == TAIRA_NETWORK_ID.literal
assert parsed.app_public_key == preview.app_key_pair.public_key
```

この正確なプレビューは、対象のノードが Connect を公開している場合にのみ登録してください。セッションを作成すると、役割別の 4 つのベアラートークンが返されます。セッションごとのステータスルートには管理トークンが必要です。集計ステータスは運用者用のルートです。

```python
from iroha_python import (
    ConnectControlClose,
    ConnectControlOpen,
    ConnectDirection,
    ConnectFrame,
    ConnectPermissions,
    bootstrap_connect_preview_session,
    decode_connect_frame,
    encode_connect_frame,
)

bootstrap = bootstrap_connect_preview_session(
    client,
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
info = bootstrap.session
tokens = bootstrap.tokens
assert info is not None and tokens is not None

session_status = client.request_json(
    "GET",
    "/v1/connect/status",
    params={"sid": info.sid},
    headers={"Authorization": f"Bearer {tokens.management}"},
    expected_status=(200,),
)
print(info.app_uri, session_status)

# Control frames negotiate permissions before encrypted messages are sent.
frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=1,
    control=ConnectControlOpen(
        app_public_key=bootstrap.preview.app_key_pair.public_key,
        network_id=TAIRA_NETWORK_ID,
        permissions=ConnectPermissions(methods=["SIGN_REQUEST_TX"], events=[]),
    ),
)
payload = encode_connect_frame(frame)
assert decode_connect_frame(payload) == frame

# Closing the control channel is explicit and also travels as a frame.
close_frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=2,
    control=ConnectControlClose(
        role="App", code=4100, reason="finished", retryable=False
    ),
)
close_payload = encode_connect_frame(close_frame)
```

ウォレットは、ML-KEM-768 の暗号文を含む `ConnectControlApprove` フレームで応答します。まず、ウォレットの署名を検証してください。次に、プレビューの秘密鍵でセッション鍵を復元し、ステートフルなセッションでメッセージを暗号化します：

```python
from iroha_python import (
    ConnectSession,
    ConnectSessionKeys,
    ConnectSignRequestRawPayload,
)
from iroha_python.connect import verify_connect_approval_signature


def open_session(bootstrap, approval):
    preview = bootstrap.preview
    if not verify_connect_approval_signature(
        network_id=preview.network_id,
        sid=preview.sid_bytes,
        app_public_key=preview.app_key_pair.public_key,
        nonce=preview.nonce,
        wallet_ciphertext=approval.wallet_ciphertext,
        account_id=approval.account_id,
        account_public_key=approval.account_public_key,
        permissions=approval.permissions,
        proof=approval.proof,
        relay_token=bootstrap.tokens.relay,
        algorithm=approval.algorithm,
        signature=approval.signature,
    ):
        raise ValueError("the wallet approval is not valid")

    keys = ConnectSessionKeys.decapsulate(
        private_key=preview.app_key_pair.private_key,
        wallet_ciphertext=approval.wallet_ciphertext,
        sid=preview.sid_bytes,
    )
    return ConnectSession(sid=preview.sid_bytes, keys=keys)


def request_signature(session, message: bytes):
    # Encrypt application payloads after the session is approved.
    encrypted = session.encrypt_app_to_wallet(
        ConnectSignRequestRawPayload(domain_tag="SIGN", payload=message)
    )
    # Keep the counters, so that a restarted app never reuses a sequence number.
    return encrypted, session.snapshot_state().to_dict()
```

## ガバナンス、ランタイム、管理用のインターフェース {#governance-runtime-and-admin-surfaces}

ガバナンスの読み取りには、アカウントの認証が必要です。[共通の設定](#shared-setup)の認可主体と鍵ペアを使い、各ヘルパー呼び出しを、ジェネシスから導出された Taira の正確な `NetworkId` に結び付けます：

```python
# Governance reads return either current settings or typed not-found wrappers.
protected = client.get_protected_namespaces(canonical_auth=canonical_auth)
referendum = client.get_governance_referendum_typed(
    "ref-1", canonical_auth=canonical_auth
)
tally = client.get_governance_tally_typed("ref-1", canonical_auth=canonical_auth)
locks = client.get_governance_locks_typed("ref-1", canonical_auth=canonical_auth)
unlock_stats = client.get_governance_unlock_stats_typed(
    canonical_auth=canonical_auth
)

print(protected, referendum.found)
print(tally.approve, list(locks.locks), unlock_stats.expired_locks_now)

# Account-authenticated runtime reads use the same canonical request proof.
abi = client.get_runtime_abi_active_typed(canonical_auth=canonical_auth)
# The ABI hash itself is a public read.
abi_hash = client.get_runtime_abi_hash_typed()
runtime_metrics = client.get_runtime_metrics_typed(canonical_auth=canonical_auth)
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

print(abi, abi_hash, runtime_metrics)
print(capabilities.abi_version)
```

運用者用の読み取りには、別のクライアントを作成します。許可リストに登録された運用者鍵を実行時に読み込み、Taira の正確な `NetworkId` に結び付けてください。ベアラートークンや `x-api-token` は、この署名の代わりにはなりません：

```python
import os

from iroha_python import Ed25519KeyPair, NetworkId, OperatorSigningContext

operator_pair = Ed25519KeyPair.from_private_key(
    bytes.fromhex(os.environ["IROHA_OPERATOR_PRIVATE_KEY_HEX"])
)
operator_client = create_torii_client(
    TORII_URL,
    operator_signing_context=OperatorSigningContext(
        TAIRA_NETWORK_ID,
        operator_pair,
    ),
)
```

ネットワークは、SORA Parliament がスケジュールする変更セットを通じてランタイムを変更します。クライアントはこれらのオペレーター要求に `OperatorSigningContext` で署名します。一覧取得とリリースの呼び出しはレポートを返します。提案、取り消し、証明の呼び出しは命令の下書きを作成するだけです。返された `tx_instructions` に署名し、別のトランザクションで送信してください。

```python
import json
from pathlib import Path

# The committed selection, its validator committee, and every recorded change set.
upgrades = operator_client.list_runtime_upgrades_typed()
print(upgrades.selection_id_hex, len(upgrades.committee), len(upgrades.items))
# The node's release and whether it executes each committed or scheduled selection.
print(operator_client.get_runtime_release())

# The predecessor is the selection projected for this change set's effective
# height. The proposal supplies endorsements separately (an empty list when the
# root has no provenance policy).
change_set = json.loads(Path("change-set.json").read_text())
endorsements = json.loads(Path("endorsements.json").read_text())
proposal = operator_client.propose_runtime_upgrade_typed(change_set, endorsements)
print(proposal.tx_instructions)

# For a scheduled change set: draft its withdrawal, or have this node sign its
# support with its own validator key.
scheduled = next(
    (item for item in upgrades.items if item.status.kind == "Scheduled"), None
)
if scheduled is not None:
    cancellation = operator_client.cancel_runtime_upgrade_typed(scheduled.id_hex)
    attestation = operator_client.attest_runtime_upgrade_typed(scheduled.id_hex)
```

運用者の署名によって、オンチェーンの権限が付与されることはありません。提案を送信するアカウントには `CanProposeRuntimeChangeSet` が必要です。ノードがアテステーションを行うのは、自身のリリースが実行できる後継の選択に対してだけであり、自身の鍵が委員会のメンバーである間に限られます。有効化のための呼び出しはありません。承認された変更セットは、ネットワーク自身が有効化します。予告期間、リリース署名者の署名、有効化のルールについては、[変更セットの段階](/ja/blockchain/governance.md#stages-of-a-change-set)を参照してください。

## ステータス、コンセンサス、およびネットワークテレメトリ {#status-consensus-and-network-telemetry}

```python
# `/status` is the public node snapshot endpoint on Taira.
status = client.request_json("GET", "/status", expected_status=(200,))
print(status["blocks"], status["txs_approved"])

# Sumeragi and time-status endpoints use the operator client configured above.
sumeragi = operator_client.get_sumeragi_status_typed()
print(sumeragi.height, sumeragi.view, sumeragi.committed_height)

time_now = client.get_time_now()
time_status = operator_client.get_time_status()
for sample in time_status.samples:
    print(sample.peer, sample.last_offset_ms, sample.last_rtt_ms)
print(time_now.now_ms)

# Connect aggregate status is operator-authenticated. Individual sessions use
# `/v1/connect/status?sid=...` with their management bearer token instead.
connect_status = operator_client.get_connect_status_typed()
if connect_status is not None:
    print(connect_status.enabled, connect_status.sessions_active)
```

## SoraFS、UAID、Kaigi のヘルパー {#sorafs-uaid-and-kaigi-helpers}

これらのヘルパーは、対象ノードが対応する SORA Nexus のエンドポイントを公開している場合に利用できます。空のリストも有効な応答として扱ってください。公開 Taira では、経路が有効でも、サンプルのマニフェストや UAID に対応するデータが存在しない場合があります。

```python
# SoraFS status queries are reads scoped by manifest and status. The result is
# the Norito-encoded response.
por_status = client.get_sorafs_por_status(manifest_hex="ab" * 32, status="verified")
print(len(por_status), "bytes")

# UAID helpers inspect wallet and data space bindings for one identifier.
uaid = "uaid:" + "aabb" * 16
bindings = client.get_uaid_bindings_typed(uaid)
print(len(bindings.dataspaces))

for record in client.uaid_manifests(uaid).iter(filter=F.dataspace_id == 11):
    print(record.manifest_hash, record.status)

# Kaigi relay health is an operator snapshot, even though it is read-only.
health = operator_client.get_kaigi_relays_health_typed()
print(health.healthy_total, health.failovers_total)
```

## Norito RPC と GPU のヘルパー {#norito-rpc-and-gpu-helpers}

Norito のバイト列がすでにあり、バイナリの Torii エンドポイントを呼び出す必要がある場合は、`NoritoRpcClient` を使用してください。この例には、前述のトランザクションテンプレートで作成した署名済みエンベロープが必要です：

```python
from iroha_python import NoritoRpcClient, NoritoRpcConfig

# Use the binary RPC client for endpoints that expect Norito bytes.
with NoritoRpcClient(NoritoRpcConfig(TORII_URL, timeout=5.0)) as rpc:
    response_bytes = rpc.call(
        "/v1/pipeline/transactions",
        envelope.signed_transaction_versioned,
    )
    print(len(response_bytes))
```

バックエンドを利用できない場合、CUDA ヘルパーは `None` を返すため、アプリケーションはスカラー実装にフォールバックできます：

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## 現在の対応範囲 {#current-coverage}

Python SDK には、次の用途のヘルパーが含まれています：

- Torii への送信、ステータス、クエリ、管理の処理
- 一般的な ISI とドメイン固有の拡張のための型付き命令ビルダー
- トランザクションのドラフト、マニフェスト、署名、署名済みトランザクションのエンベロープを扱うワークフロー
- ライブのイベントストリームと型付きフィルター。完全な履歴はコミット済みブロックのストリームで取得
- サブスクリプションの読み取りと、未署名のサブスクリプションの下書き
- プライベートな Kaigi 通話と型付き通話のビルダー。[Kaigi](/ja/guide/tutorials/kaigi.md) を参照してください。
- アカウントアドレス、すべてのアルゴリズムに対応した署名ヘルパー、multihash の往復変換、SM2、GOST、ML-DSA、BLS、秘匿鍵の処理
- Connect の URI、セッション、フレーム、暗号化ヘルパー、レジストリの管理
- ガバナンス、ランタイムアップグレード、Sumeragi、ノード管理、SoraFS、UAID、Kaigi のエンドポイントラッパー（ノードがこれらの機能を公開している場合）

Kagemusha のオフライン現金ウォレット、マーケットプレイスエスクローのビルダー、Ed25519 以外の鍵で見積もりと署名を行うヘルパーはありません。

## 上流リポジトリの参照先 {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

固定されたワークスペースリビジョンにおける Python のインターフェースについては、これらのファイルが信頼できる唯一の情報源です。
