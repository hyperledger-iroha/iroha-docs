---
translation_locale: ja
translation_source: /blockchain/instructions.md
translation_source_hash: 44b94b9bc18250406873ff94c86d5f69036c0dc08efa65bf3137a5b0b8c2cde5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha 特殊命令 {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

[Iroha の動作の仕組み](/ja/blockchain/iroha-explained)について説明したとき、Iroha 特殊命令（ISI）がワールドステートを変更すると述べました。スマートコントラクトも、同じ命令を通じてワールドステートを変更します。このチュートリアルの言語別ガイドを読んだ方は、`Register<Account>` と `Mint<Quantity, Asset>` という 2 つの命令をすでに見ています。

このページでは、ほとんどのアプリケーションが使用する命令について説明します。[命令リファレンス](/ja/reference/instructions.md)には、すべての命令と、ネットワークが既定でどの命令を受け入れるかが記載されています。

| 命令 | 説明 |
| --------------------------------------------------------- | ------------------------------------------------ |
| [登録／登録解除](#un-register) | ブロックチェーン上の新しいエンティティに ID を与えます。 |
| [Mint/Burn](#mint-burn) | 数値資産をミント／バーンするか、トリガーの残り実行回数を追加／削減します。 |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | ブロックチェーンオブジェクトのメタデータを更新します。 |
| [SetParameter](#setparameter) | チェーン全体のパラメーターを設定します。 |
| [Grant/Revoke](#grant-revoke) | 権限とロールを付与するか、取り消します。 |
| [Transfer](#transfer) | 所有権または資産の価値を移転します。 |
| [ネイティブエスクローと資産ロック](#native-escrow-and-asset-locks) | 数値資産をプロトコルのカストディにロックします。 |
| [金融命令](#financial-instructions) | 売買取引の決済、債券とレポ取引の運用、上限の設定を行います。 |
| [アトミックなプライベート決済](#atomic-private-settlement) | 秘匿プールとアトミックなバンドルを管理します。 |
| [ExecuteTrigger](#executetrigger) | トリガーを実行します。 |
| [Log/Custom/Upgrade](#other-instructions) | ログの記録、ランタイム動作の拡張、またはアップグレードを行います。 |

まず、Iroha 特殊命令の概要として、各命令をどのオブジェクトに対して呼び出せるか、各オブジェクトに対してどの命令を使用できるかを見ていきます。

## 要約 {#summary}

命令ごとに、その命令を実行できるオブジェクトの一覧があります。たとえば、移転のバリアントは、所有できる台帳オブジェクトと数値資産を対象とし、ミントは、数値資産とトリガーの残り実行回数を対象とします。

一部の命令では、宛先を指定する必要があります。たとえば、資産を移転する場合は、どのアカウントに移転するかを必ず指定しなければなりません。一方、何かを登録する場合に必要なのは、登録するオブジェクトだけです。

| 命令 | オブジェクト | 宛先 |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | 通常のドメイン、データスペースエイリアス、アカウントエイリアスの設定 | |
| [登録／登録解除](#un-register) | アカウント、資産定義、NFT、ロール、トリガー、ピア。ドメインは削除のみ | |
| [Mint/Burn](#mint-burn) | 数値資産、トリガーの残り実行回数 | アカウントまたはトリガー |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | [メタデータ](./metadata.md)を持つオブジェクト：ドメイン、アカウント、資産定義、NFT、RWA、トリガー | |
| [SetParameter](#setparameter) | チェーンパラメーター | |
| [Grant/Revoke](#grant-revoke) | [ロール、権限トークン](/ja/blockchain/permissions.md) | アカウントまたはロール |
| [Transfer](#transfer) | ドメイン、資産定義、数値資産、NFT | アカウント |
| [ネイティブエスクローと資産ロック](#native-escrow-and-asset-locks) | 数値資産のエスクロー、資産ロック、条件付きエスクロー | 買い手、宛先、または紛争時の分配先 |
| [金融命令](#financial-instructions) | 決済のレグ、債券、レポ契約、資産移転の制御 | アカウント |
| [アトミックなプライベート決済](#atomic-private-settlement) | ルートごとの秘匿プール、ポリシーのローテーション、確定済みバンドル、中止マーカー | |
| [ExecuteTrigger](#executetrigger) | トリガー | |
| [Log/Custom/Upgrade](#other-instructions) | ログ、エグゼキューター固有のペイロード、エグゼキューターのアップグレード | |

ISI は、対象となる台帳オブジェクトという別の観点から見ることもできます：

| 対象 | 命令 |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| アカウント | アカウントの登録／登録解除、資産の受け取り、アカウントメタデータの更新、権限とロールの付与／取り消し |
| ドメイン | ドメインの設定、ドメインの登録解除、ドメインの所有権の移転、ドメインメタデータの更新 |
| 資産定義 | 定義の登録／登録解除、所有権の移転、メタデータの更新 |
| 資産 | 数量のミント／バーン、数量の移転 |
| エスクロー | ネイティブカストディのレコードを開設、受諾、支払い送信済みとして記録、解放、取り消し、異議申し立て、解決、アテステーション、引き出し、または期限切れにする |
| NFT | NFT の登録／登録解除、所有権の移転、メタデータの更新 |
| RWA | ロットの登録、数量の移転、ホールド／ホールド解除、凍結／凍結解除、償還、統合、メタデータと制御の更新 |
| トリガー | 登録／登録解除、残り実行回数の追加／削減、トリガーの実行、トリガーメタデータの更新 |
| ワールド | ピアとロールの登録／登録解除、パラメーターの設定、エグゼキューターのアップグレード |

## CLI の例 {#cli-examples}

このページの例では、`iroha` バイナリと[ローカルネットワーク](/ja/get-started/launch-iroha.md)のクライアント設定を使います：

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

トランザクションを送信するコマンドには、必ず `--fee-payer` が必要です。値 `authority` は、署名するアカウントが手数料を支払うことを意味します。以下のプレースホルダーは、自分のネットワークの値に置き換えてください：

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

公開 Taira テストネットで例を実行するには、Taira 用のクライアント設定を使い、先にテストネットの XOR を受け取ってください。[Taira でテストネット XOR を入手する](/ja/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)を参照してください。

## EnsureAlias {#ensurealias}

`EnsureAlias` は、ドメインとその Sora Name Service（SNS）リースを作成します。データスペース、所有者、リース期間、見積もりガードを宣言的かつ厳密に結び付けたうえで、必要な状態をすべてアトミックに作成または修復します。認証が必要な `POST /v1/aliases/setup/plan` エンドポイント、または対応する CLI ワークフローを使ってください：

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

インテントとプランには秘密情報が含まれませんが、適用のステップでは、設定済みのアカウントで通常のトランザクションに署名して送信します。プランは、ネットワーク、認可主体、ライブ状態のアンカー、期限に結び付いています。別のネットワークでは決して再利用しないでください。

## 登録／登録解除 {#un-register}

登録と登録解除は、ブロックチェーン上の新しいエンティティに ID を与えるために使う命令です。

登録できるものはすべて `Registrable` であり、かつ `Identifiable` ですが、`Identifiable` であるものがすべて `Registrable` であるとは限りません。ほとんどのものは直接登録しますが、ブロックチェーン上での表現がはるかに多くのデータを持つ場合もあります。セキュリティとパフォーマンスのため、そのようなデータ構造にはビルダー（`NewAccount` など）を使います。また、ピアの登録には、所有証明を伴う専用の命令があります。原則として、登録できるものはすべて登録を解除できますが、これは絶対的なルールではありません。

登録できるのは、アカウント、資産定義、NFT、ピア、ロール、トリガーです。ドメインの設定には `EnsureAlias` を使います。生の `Register::Domain` ペイロードは、ジェネシスとブートストラップ専用です。ピアの登録には、ピアの鍵の所有証明を含む `RegisterPeerWithPop` を使います。エンティティ名の制約については、[命名規則](/ja/reference/naming.md)を参照してください。

RWA ロットは、専用の `RegisterRwa` 命令で作成します。`UnregisterRwa` 命令はありません。ロットが表す数量を償還するには、`RedeemRwa` を使います。既定のエグゼキューターは RWA 命令を拒否するため、ネットワークには、これらの命令を受け入れるエグゼキューターをインストールする必要があります。[現実資産](/ja/blockchain/rwas.md)を参照してください。

::: info

登録済みのアカウントであれば、どれでも別のアカウントを登録できます。Iroha は、アカウントが初めて資産を受け取るときに、そのアカウントを作成することもできます。作成するかどうか、1 つのトランザクションで作成できるアカウントの数、適用される手数料は、ネットワークのアカウント受け入れポリシーが決めます。[アカウント](/ja/blockchain/accounts.md)を参照してください。

:::

::: info

最初の信頼済みピアの集合に含まれていなかったピアを追加するには、そのピアを登録します。

:::

ブロックチェーンオブジェクトの登録方法については、言語別のガイドを使用してください：

| 言語 | ガイド |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | [Iroha CLI](/ja/get-started/operate-iroha-via-cli.md) を使って、ドメインを設定し、アカウントと資産を登録します。 |
| Rust | [Rust チュートリアル](/ja/guide/tutorials/rust.md)を使用します。 |
| Kotlin/Java | [Kotlin/Java チュートリアル](/ja/guide/tutorials/kotlin-java.md)を使用します。 |
| Python | [Python チュートリアル](/ja/guide/tutorials/python.md)を使用します。 |
| JavaScript/TypeScript | [JavaScript/TypeScript チュートリアル](/ja/guide/tutorials/javascript.md)を使用します。 |

通常のドメイン設定を計画して適用し、ドメインが不要になったら登録を解除します：

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

アカウントの登録と登録解除を行います。`BOB` の登録を解除するには、署名者がそのアカウントに対する `CanUnregisterAccount` を持っている必要があります。この権限は `BOB` が付与できます。[登録と権限](/ja/blockchain/accounts.md#registration-and-permissions)を参照してください：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

資産定義の登録と登録解除を行います。ドメインに定義を登録できるのは、そのドメインの所有者だけです：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

NFT の登録と登録解除を行います。NFT の登録では、内容の JSON を標準入力から読み取ります：

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

ロールの登録と登録解除を行います：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

トリガーの登録と登録解除を行います。トリガーの登録には、コンパイル済みの IVM バイトコードか、シリアライズされた命令リストのどちらかが必要です。この例では、CLI で `Log` 命令を作成し、パイプでトリガーの登録に渡します。このトリガーは 1 時間ごとに、合計 24 回起動します：

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

ピアの登録と登録解除を行います。署名者には `CanManagePeers` が必要です。この権限を付与できるのはジェネシスだけで、生成されたローカルネットワークには含まれていません。BLS 鍵と PoP をまだ持っていない場合は、`kagami` で生成してください：

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## ミント／バーン {#mint-burn}

ミントとバーンの対象にできるのは、数値資産と、実行回数に制限があるトリガーです。資産を何回ミントできるかは資産定義で決まり、無制限、1 回のみ、一定の回数、不可のいずれかです。

資産定義の所有者は、任意のアカウントにミントできます。[ミント権限](/ja/reference/permissions.md)を持つアカウントも同様です。バーンできるのは、残高を保有するアカウント、定義の所有者、またはバーン権限を持つアカウントです。資産の数量は負にならないため、資産を `$-1.0` 保有することも、負の数量をバーンしてミントの結果を得ることもできません。

ブロックチェーン資産のミント方法については、言語別のガイドを使用してください：

- [CLI](/ja/get-started/operate-iroha-via-cli.md)
- [Rust](/ja/guide/tutorials/rust.md)
- [Kotlin/Java](/ja/guide/tutorials/kotlin-java.md)
- [Python](/ja/guide/tutorials/python.md)
- [JavaScript/TypeScript](/ja/guide/tutorials/javascript.md)

資産をバーンする例を次に示します：

- [CLI](/ja/get-started/operate-iroha-via-cli.md)
- [Rust](/ja/guide/tutorials/rust.md)

数値資産のミントとバーンを行います：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

トリガーの残り実行回数を追加、削減します：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## 移転 {#transfer}

移転は、アカウント間で所有権または価値を移動します。汎用の移転バリアントは、ドメイン、資産定義、数値資産、NFT を対象とします。RWA の数量の移動には、[現実資産](/ja/blockchain/rwas.md)で説明している専用の `TransferRwa` 命令と `ForceTransferRwa` 命令を使います。

アカウントは、自分の残高を移転できます。別のアカウントが保有する残高を動かすには、[移転権限](/ja/reference/permissions.md)が必要です。資産を移転する例は、[CLI](/ja/get-started/operate-iroha-via-cli.md) または [Rust](/ja/guide/tutorials/rust.md) を参照してください。

数値資産を移転します：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

ドメイン、資産定義、NFT の所有権を移転します：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## ネイティブエスクローと資産ロック {#native-escrow-and-asset-locks}

ネイティブエスクロー命令は、台帳が管理するプロトコルのカストディに数値資産をロックします。マーケットプレイス型の決済、汎用的な資産ロック、条件付きの支払いに使います。

マーケットプレイスのエスクローでは、`OpenAssetEscrow`、`AcceptAssetEscrow`、`MarkEscrowPaymentSent`、`ReleaseAssetEscrow`、`CancelAssetEscrow`、`OpenEscrowDispute`、`ResolveEscrowDispute` を使います。汎用的な資産ロックでは、`OpenAssetLock`、`DrawdownAssetLock`、`CancelAssetLock`、`ExpireAssetLock` を使います。条件付きエスクローでは、`OpenConditionalEscrow`、`AttestEscrowCondition`、`ExpireConditionalEscrow` を使います。

CLI には、これらの ISI 用の型付きコマンドがありません。型付きの SDK ビルダーか、シリアライズされた命令ペイロードを使ってください。ライフサイクルの詳細、権限、クエリ、イベント、Rust の例は、[ネイティブ資産エスクロー](/ja/blockchain/escrow.md)を参照してください。

## 金融向けの命令 {#financial-instructions}

Iroha には、一般的な金融ワークフロー向けのネイティブ命令があります：

- `DvpIsi`、`PvpIsi`、`SettleAtomic` は、複数の残高を 1 ステップで交換します。すべてのレグが移転するか、どれも移転しないかのどちらかです。
- `RepoIsi` とその関連命令は、レポ取引（買い戻し条件付きの取引）の開始、確認、終了を行います。
- `RegisterBond` とその関連命令は、債券を発行し、その利払いと償還を行います。
- `SetAssetTransferAvailability`、`SetAssetTransferControl`、`SetAssetHoldingLimit` を使うと、資産の発行者は、アカウントの移転を一時停止したり、日・週・月ごとの移転額に上限を設けたり、残高に上限を設けたりできます。

それぞれのライフサイクルと認可については、[金融商品](/ja/blockchain/financial-instruments.md)を参照してください。

## アトミックなプライベート決済 {#atomic-private-settlement}

ガバナンスの管理下にあるアトミックなプライベート決済の命令群は、透明なネイティブ AMX とは別のものです。`ActivatePrivateSettlementPoolV1` は、秘匿部分を除去したガバナンスのプロジェクションと正規の起点コミットメントから、ルート単位の秘匿プールを 1 つ確立します。`RegisterAtomicPrivateSettlementPrepareV1` は、委員会がバンドルのコミットに投票する前に、準備済みのバンドルが使う状態をロックします。`FinalizeAtomicPrivateSettlementV1` は、委員会が認証した完全なバンドル 1 つをアトミックに適用します。一方、`AbortAtomicPrivateSettlementV1` は、スポンサーが認可した公開の終了マーカーだけを公開します。

`RotatePrivateSettlementPoolPolicyV1` は、プライバシーガバナンスだけが使えます。この命令は、現在のガバナンスダイジェストとの完全な一致を要求します。ルート、プール、資産の結び付けを示すコミットメント、状態のフロンティア、リプレイ集合、確定済みのレシートを維持したまま、公開リビジョンを 1 つ進め、監査人の鍵にはより新しいエポックを使います。ローテーションは、取り込まれた高さで有効になり、同じルート／プールのレシートと同じ高さに置くことはできません。公開リビジョンの系譜により、ローテーション前に確定したレシートは再起動後も有効です。そのようなレシートと完全に同一のリプレイは、状態を変更せずに拒否されます。準備済みのバンドルがプールに登録されている間は、ローテーションが拒否されます。運用者は、保存済みのカプセルのために古い復号鍵を保持する必要があります。古い鍵を破棄する場合は、その前に、カプセルの再ラップをガバナンスで管理し、テストしておく必要があります。

この経路は、ガバナンスが各データスペースで決済プールを有効化するまで、何も実行しません。また、本番環境での使用は認定されていません。設定、認可主体、監査、復旧、リリースの要件については、[データスペースをまたぐアトミックなプライベート決済を実行する](/ja/get-started/atomic-private-settlement)を参照してください。

## 付与／取り消し {#grant-revoke}

付与と取り消しの命令は、アカウントの[権限とロール](permissions.md)に使います。

`Grant` は、アカウントに単一の権限、または権限のグループ（「ロール」）を付与します。付与は、`Revoke` 命令で取り消されるか、権限が指すオブジェクトの登録が解除されるまで有効です。権限は慎重に付与してください。

アカウントへのロールの付与と取り消しを行います：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

権限トークンの付与と取り消しを行います。権限のコマンドは、標準入力から権限オブジェクトを読み取ります：

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

ロールへの権限の付与と取り消しを行います：

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

これらの命令は、オブジェクトの[メタデータ](/ja/blockchain/metadata.md)を更新します。メタデータエントリを追加または置換するには `SetKeyValue` を、削除するには `RemoveKeyValue` を使います。

メタデータの `set` コマンドは、標準入力から JSON 値を読み取ります：

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

同じパターンを、アカウント、資産定義、NFT、RWA、トリガーでも使えます：

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` は、有効なデータモデルとエグゼキューターが公開する、チェーン全体のパラメーターを変更します。

パラメーターを設定するには、単一のパラメーターを表す JSON オブジェクトを標準入力に渡します。このオブジェクトでは、パラメーターグループと、その中のパラメーターを 1 つ指定します。この例では、ブロックを 512 件のトランザクションに制限します：

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

この命令は、[トリガー](./triggers.md)を実行するために使います。

この方法で実行できるのは、呼び出しで起動するトリガー、つまり `ExecuteTrigger` フィルターを持つトリガーだけです。引数として JSON オブジェクトを渡せます：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## その他の命令 {#other-instructions}

Iroha は、ランタイムおよびエグゼキューターとの統合のために、より低レベルの命令も公開しています：

- `Log`：実行中にログエントリを出力します。
- `CustomInstruction`：エグゼキューター固有の JSON ペイロードを運びます。既定のエグゼキューターは、自身のマルチシグ用ペイロードだけを受け入れます。
- `Upgrade`：IVM バイトコードにコンパイルされた[エグゼキューター](/ja/blockchain/executor.md#replace-the-executor)をインストールします。アカウントには `CanUpgradeExecutor` が必要です。

ping ヘルパーを使って、`Log` 命令を送信します：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

インストール済みのエグゼキューター向けのカスタム命令は、シリアライズした `InstructionBox` として送信します。ペイロードの形式はエグゼキューターごとに異なるため、対応する SDK またはエグゼキューターのツールで命令を生成してください：

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

コンパイル済みの IVM バイトコードファイルから、エグゼキューターをアップグレードします：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
