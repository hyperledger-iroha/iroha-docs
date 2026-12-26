---
translation_locale: ja
translation_source: /blockchain/anonymous-transactions.md
translation_source_hash: 2039ee0429d6b59537fc90b4208ad9ff9bf9a813d9fffc2a409466adced8b455
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# 匿名トランザクション {#anonymous-transactions}

Iroha では、プライベートプールを使って、支払いの詳細を公開台帳に載せないようにできます。プールは、アカウント残高の代わりに暗号化されたノートを保持し、各移転には、隠されたノートの収支が一致することを示すゼロ知識証明が付きます。このページでは、どのようなプールがあり、それぞれが何を隠し、何が公開されたままになるのかを説明します。

::: warning 本番環境での使用は認定されていません
ネットワークにプールが存在するのは、そのガバナンスがプールを作成した後だけです。以下のプロトコルはノードに実装されていますが、ビルドで利用できることは、セキュリティ監査を受けたことや、デプロイ環境の準備が整っていることを示すものではありません。それを根拠に、実際の価値を扱う用途で使用しないでください。
:::

## プライベートプール {#private-pools}

ウォレットは移転をローカルで証明し、`SubmitPrivacyProofV1` で送信します。ノードは、指定されたプロトコル用のコンパイル済み検証器を選び、ガバナンスがコミットした制限があれば適用し、証明を検証してからプールを更新します。このとき、使用済みノートのヌリファイアを記録し、新しいノートのコミットメントを追加します。ヌリファイアは、どのノートであるかを示さずに、ノートの二重使用を防ぐ 1 回限りのタグです。

| プロトコル識別子 | 価値の出入り | 隠すように設計された情報 |
| ------------------------------ | ---------------------------------------------------------- | ---------------------------------------------- |
| `orchard-halo2-actions-v1` | プールの準備金を通じた公開の入金と出金 | プール内の金額、送信者、受取人 |
| `iroha-ivm-private-note-stark-v1` | プールの準備金を通じた公開の入金と出金 | プール内の金額、送信者、受取人 |
| `monero-fcmp-plus-plus-v1` | ありません。作成時にガバナンスがノートを設定します。 | 送信者 |
| `pq-masp-stark-v1` | ありません。作成時にガバナンスがノートを設定します。 | 金額、送信者、受取人 |
| `anonymous-pgc-k-out-of-n-v1` | ありません。作成時にガバナンスが暗号化されたアカウントを設定します。 | 公開されたアカウントセットの中での送信者と受取人 |

`ironwood-halo2-actions-v1` は、Orchard 系のもう 1 つのプールです。専用の命令 `SubmitPrivacyIronwoodProofV1` を使用し、すべてのバリデーターが対応するガバナンス管理のランタイムアップグレードによって有効になるまでは、無効です。

準備金を持つプールは、次の 3 つの方法で価値を移動します。

1. **入金**：送信元のアカウントが、ある量の通常の資産を準備金に支払い、プライベートノートを受け取ります。金額は公開されます。
2. **プライベート移転**：プール内でノートが使用され、作成されます。金額は公開されません。
3. **出金**：ノートが使用され、準備金から送信元のアカウントに支払われます。金額は公開されます。

準備金は空の状態から始まるため、プールが入金された額を超えて支払うことはありません。

プールの作成には `CanEnactGovernance` 権限が必要です。使用する命令は、`BootstrapPrivacyOrchardPoolV1`、`BootstrapPrivacyIronwoodPoolV1`、`BootstrapPrivacyPgcAccountsV1`、および残りの 3 つのプロトコル用の `BootstrapPrivacyProofManagedPoolV1` です。

`SubmitPrivacyProofV1` は、残高を変更しない証明も扱います。これには、範囲証明、多項式コミットメント、匿名クレデンシャルの提示があります。

### 公開されたままになる情報 {#what-stays-public}

プライベートプールのトランザクションでは、常に次の情報が台帳に記録されます。

- トランザクションに署名して送信するアカウントと、そのネットワーク手数料
- プロトコル、プール、資産定義
- トランザクションの時刻と、証明の対象となったプールのルート値
- 入力と出力の数。プロトコルが使用する場合は、ヌリファイア、新しいノートのコミットメント、暗号化されたノートも含む
- 入金または出金の金額と方向、および準備金の残高

一部のプロトコルは、さらに多くの情報を公開します。

- プライベートノート、FCMP++、PQ-MASP の各プールは、暗号化されたノートごとに受取人の鍵を公開します。受取人が鍵を再利用すると、それらの支払いが結び付けられます。
- PQ-MASP は、認可鍵のダイジェストを公開します。その鍵を再利用すると、その鍵で行った支出が結び付けられます。
- PGC は、候補となるアカウントのセット全体と、受取人の数を公開します。送信者と受取人は、それらのアカウントの中でのみ隠されます。

これらの情報は、バリデーターや監査人を含め、台帳を読み取れるすべての人に見えます。1 つのアカウントから複数のトランザクションを送信すると、それらは結び付けられます。入金額と出金額が一致する場合も同様です。これらのプロトコルは、ネットワークトラフィックを隠しません。リクエストを受け付けたノードは、それがどこから来たかを観測できます。

### ノードが対応している機能を確認する {#check-what-a-node-supports}

`GET /v1/privacy/capabilities` は、実行中のビルドに含まれるプロトコルを正確に返し、それぞれが利用可能か利用不可かを理由とともに示します。リクエストには、アカウントの署名が必要です。`Available` は、コンパイル済みの検証器についての情報です。プールが存在することや、プロトコルが監査済みであることを示すものではありません。

SDK のメソッド：

| SDK | メソッド |
| ---------- | ----------------------------------------- |
| Rust | `get_privacy_capabilities` |
| Python | `ToriiClient.privacy_capabilities_v1` |
| JavaScript | `getPrivacyExact12CapabilityManifestV1` |
| Swift | `getPrivacyExact12CapabilityManifestV1` |
| Kotlin | `HttpClientTransport.getPrivacyCapabilities` |

データスペース間のプライベート決済については、[アトミックなプライベート決済](/ja/get-started/atomic-private-settlement)を参照してください。

## ウォレットの証明 {#wallet-proofs}

SDK には、秘匿ノート用の独立したローカル証明器も含まれています。データモデルには `Shield`、`ZkTransfer`、`Unshield` の命令がないため、これらの証明は台帳の変更を認可しません。資産定義は秘匿ポリシーモード（`TransparentOnly`、`Convertible`、`ShieldedOnly`）を持つことができますが、そのモードでノートを作成または使用する命令はありません。

型付きの `NetworkId`、`AssetDefinitionId`、所有権を持つ `Zeroizing<[u8; 32]>` の支出鍵を指定して、`iroha_core_zk::confidential::ConfidentialProver` を作成します。1 つまたは 2 つの実際のノートの開示値を、`prove_transfer` または `prove_unshield` にムーブします。

認証済みのルート値と、実際の入力ごとにちょうど 1 つのメンバーシップパスを指定して、`ConfidentialTree::Paths` を使用します。ダミーのノートやパスは必要ありません。パスの方向は、入力のリーフインデックスと一致しなければなりません。

`prove_unshield` では、`None` を指定すると全額の償還になり、`Some(change)` を指定すると、非公開の残額を正確に渡せます。証明器は、正規の回路と鍵を選択し、証明をローカルで検証します。支出鍵と所有する開示値は、ドロップ時に消去されます。失敗は `ConfidentialProverError` で処理してください。

JavaScript については、`ConfidentialProver`、`proveTransfer()`、`proveRedemption()` を使ってローカルで証明を作成する [SDK のウォレットのサンプル](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/README.md#native-privacy-bridge)を参照してください。

Python については、[ウォレットのサンプル](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/python/iroha_python/examples/confidential_redemption.py)を参照してください。`ConfidentialProver` は、トランザクションを送信せずにローカルで証明を作成するための `prove_transfer` と `prove_unshield` を提供します。

証明を作成する前に、お釣りの非公開の開示値を安全に保存してください。新しいリーフインデックスを認証した後、保存した開示値を再構築し、次のヘルパーのいずれかを使用します：`ConfidentialUnshieldOutputV3::into_input`（Rust）、`ConfidentialChange.to_input`（Python）、`ConfidentialChange.asInput`（Swift）、`ConfidentialChangeNote.toInput`（Kotlin）、`ConfidentialChangeNote.ToInput`（[C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md#local-confidential-wallet-proofs)）、`confidentialChangeToInput`（JavaScript）。これらはウォレットの既定のダイバーシファイアを使用するため、使用済みの入力のダイバーシファイアとは異なる場合があります。

## ローカルでの例 {#local-example}

実装リポジトリからサンプルを実行してください。このサンプルは、オペレーティングシステムの乱数を使用し、トランザクションを送信せずにローカルで証明を作成します：

```bash
cargo run -p iroha_core_zk --example confidential_redemption
```

## プライバシーの限界 {#privacy-limits}

このセクションは、ローカルのウォレット証明に適用されます。入力のコミットメントは公開され、支出と、その支出で使用済みになったノートを結び付けます。証明は、ノートの金額、ナンス、支出鍵、マークルパスを隠しますが、公開の償還額は見えたままです。トランザクションの非連結性、アカウントの匿名性、ネットワークの匿名性は提供しません。

アプリケーションは、独自の認可と状態の検査を備えた、プロトコルが所有する実装済みの台帳操作を使用しなければなりません。ローカルで検証した証明だけでは、支出が承認されることも、台帳エントリが作成されることもありません。
