---
translation_locale: ja
translation_source: /reference/glossary.md
translation_source_hash: 9516ffb8fe005631849cfba38eeb5dc96a05e393634438bf7813ff8fc712d4f8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# 用語集 <!-- omit in toc --> {#glossary}

このドキュメントで使用する用語の簡潔な定義です。各項目には、用語を詳しく説明しているページへのリンクがあります。

- [ネットワークとコンセンサス](#network-and-consensus)
- [ノードのコンポーネント](#node-components)
- [台帳オブジェクト](#ledger-objects)
- [トランザクションとプログラム](#transactions-and-programs)
- [SORA Nexus とアプリケーション](#sora-nexus-and-applications)

## ネットワークとコンセンサス {#network-and-consensus}

### ブロックチェーン台帳 {#blockchain-ledgers}

ブロックチェーン台帳は、多数のコンピューターが共同で保持する記録です。トランザクションはブロックにまとめられ、各ブロックには直前のブロックのハッシュが記載されます。古いブロックを変更するとそのハッシュが変わるため、他のコンピューターが変更に気付きます。

### ピア {#peer}

Iroha におけるピアとは、他の Iroha プロセスやクライアントアプリケーションが接続できる Iroha プロセスのインスタンスのことです。プログラムは `iroha3d` です。1 台のマシンで複数の Iroha ピアをホストできます。

他のブロックチェーンでは、同じ概念をノードと呼ぶことがあります。

ピアは、ホストシステム上のプロセスの場合もあれば、Docker コンテナや Kubernetes ポッドに含まれる場合もあります。

### バリデーター {#validator}

ブロックに投票するピアです。投票せずにチェーンを追跡するピアは*オブザーバー*と呼ばれます。[定足数とオブザーバー](/ja/blockchain/consensus.md#quorum-and-observers)を参照してください。

### ジェネシスブロック {#genesis-block}

ネットワークの最初のブロックです。最初のアカウント、資産、設定を作成します。すべてのピアに、同じ署名済みジェネシスブロックが必要です。[ジェネシスブロック](/ja/guide/configure/genesis.md)を参照してください。

### ネットワーク ID {#network-id}

ジェネシスブロックのハッシュです。署名済みのリクエストとトランザクションに含まれるため、あるネットワーク用の署名が別のネットワークで有効になることはありません。ネットワークには、設定で付けるラベルである*チェーン ID* と、アカウントアドレスのプレフィックスを決める番号である*チェーン識別値*もあります。

### ビザンチン障害耐性（BFT） {#byzantine-fault-tolerance-bft}

一部のバリデーターが故障したり不正に動作したりしても、正しく機能する能力です。`3f + 1` 個のバリデーターからなる委員会は、`f` 個の障害のあるバリデーターを許容します。4 個のうち 1 個、7 個のうち 2 個、10 個のうち 3 個です。

### 定足数 {#quorum}

ステップを完了するために合意が必要なバリデーターの数です。`3f + 1` 個のうち `2f + 1` 個です。

### 高さ {#height}

チェーン内でのブロックの位置です。ジェネシスブロックの高さは 1 です。

### ビュー {#view}

ある高さのブロックについて合意するための 1 回の試行です。

### ビュー変更 {#view-change}

コンセンサスの試行が失敗した場合に行われるプロセスです。順序上の次のバリデーターが、次のビューの[リーダー](#leader)になります。[ビュー変更と復旧](/ja/blockchain/consensus.md#view-changes-and-recovery)を参照してください。

### リーダー {#leader}

1 つのビューでブロックを構築するバリデーターです。すべてのバリデーターが、共有されたランダムデータから、エポックごとに同じ順序を計算します。リーダーの位置は、高さが進むたび、またビューが失敗するたびに、その順序に沿って移動します。

### エポック {#epoch}

バリデーター委員会とランダムシードが固定されている、高さの範囲です。[エポックと選出](/ja/blockchain/consensus.md#epochs-and-elections)を参照してください。

### NPoS {#npos}

Nominated Proof-of-Stake の略です。このモードでは、ステークされたトークンによって、委員会に参加するバリデーターが決まります。許可型モードでは、ネットワークのメンバーが決定します。[ステーキング](/ja/blockchain/staking.md)を参照してください。

## ノードのコンポーネント {#node-components}

### Sumeragi（天皇） {#sumeragi-emperor}

[コンセンサス](/ja/blockchain/consensus.md)を担当する Iroha のモジュールです。

### Torii（ゲート） {#torii-gate}

[ピア](#peer)の HTTP サーバーです。トランザクションとクエリを受け取り、イベントをストリーミングし、ステータス用と運用者用のルートを提供します。[Torii エンドポイント](./torii-endpoints.md)を参照してください。

### Kura（倉庫） {#kura-warehouse}

ブロックの永続ストレージです。Kura は、署名済みブロック、ブロックハッシュ、高さのインデックス、復旧用の補助データ、コミット名簿のメタデータをディスクに保存します。状態のスナップショットが利用できない場合、またはローカルのブロックストアより古い場合、[ワールドステートビュー](#world-state-view-wsv)は Kura のブロックから再構築されます。[Kura のストレージ](/ja/blockchain/world.md#kura-storage)を参照してください。

### ワールドステートビュー（WSV） {#world-state-view-wsv}

ブロックチェーンの現在の状態をメモリ内で表現したものです。WSV には、`World`、コミット済みブロックのハッシュ、トランザクションのインデックス、コンセンサスのトポロジー、クエリで使用される派生インデックスが含まれます。コミット済みブロックによってのみ更新され、[Kura](#kura-warehouse) から再構築できます。[ワールドステートビュー](/ja/blockchain/world.md#world-state-view-wsv)を参照してください。

### Kagami（師、手本、または鏡） {#kagami-teacher-and-exemplar-and-or-looking-glass}

運用者向けのツールです。鍵、ジェネシスブロック、完全なローカルネットワークを作成し、ブロックとスキーマの内容を確認します。[Iroha バイナリの使用](./binaries.md)を参照してください。

### Norito {#norito}

トランザクション、ブロック、ストレージ、およびほとんどの Torii 本文に使用されるバイナリ形式です。[Norito](./norito.md) を参照してください。

### バージョン管理 {#versioning}

Iroha 3 の初回リリースは、正規のブロック通信形式のバージョンを 1 つだけサポートします。`/v1/api/version` エンドポイントは、ジェネシスの適用後に `SignedBlock::WIRE_VERSION` を返し、適用前には利用不可の応答を返します。これはサポートする通信形式を示すものであり、異なるプロトコルのレイアウト間で互換性を交渉したり、ネットワークのアップグレードを承認したりするものではありません。

### マークルツリー（ハッシュツリー） {#merkle-tree-hash-tree}

ハッシュのツリーです。集合全体を送信せずに、1 つの項目が大きな集合に属することを証明します。ブロックヘッダーにはトランザクションのマークルルートが含まれているため、クライアントはトランザクションがブロックに含まれていることを確認できます。詳細は [Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree) を参照してください。

## 台帳オブジェクト {#ledger-objects}

### アカウント {#account}

資産を所有し、トランザクションに署名する主体です。1 つの鍵または鍵のグループによって制御されます。[アカウント](/ja/blockchain/accounts.md)を参照してください。

### アカウント ID と I105 {#account-id-and-i105}

アカウント ID は、アカウントを制御するルールから計算される 50 バイトの値です。I105 はそのテキスト形式で、ネットワークも示します。[I105 アカウントアドレス](./i105.md)を参照してください。

### エイリアス {#alias}

アカウント、資産定義、またはコントラクトを指す読みやすいラベルです。例：`alice@wonderland.universal`。[命名規則](./naming.md)を参照してください。

### ドメイン {#domain}

資産やその他のオブジェクトをまとめる、所有者を持つ名前付きのグループです。完全な名前にはデータスペースが含まれます。例：`wonderland.universal`。[ドメイン](/ja/blockchain/domains.md)を参照してください。

### 資産 {#asset}

ブロックチェーンにおける資産とは、価値のあるものをブロックチェーン上で表現したものです。

資産の詳細は[こちら](/ja/blockchain/assets.md)を参照してください。

### 代替可能資産 {#fungible-assets}

こうした資産は相互に代替できるため、同じ種類の別の資産と簡単に交換できます。たとえば、同じ通貨の単位はどれも同じ価値を持ちます。

### 非代替資産 {#non-fungible-assets}

非代替資産（NFT）は、独自の内容と 1 人の所有者を持つ固有のオブジェクトです。[NFT](/ja/blockchain/nfts.md) を参照してください。

### 現実資産 {#real-world-assets}

現実資産（RWA）のレコードは、倉庫内の商品など、台帳の外にあるものの数量を表します。[RWA](/ja/blockchain/rwas.md) を参照してください。

### ミント可能性 {#mintability}

新しい単位を作成できる回数を定める、資産定義の設定です。無制限、1 回のみ、一定の回数、作成不可のいずれかになります。[ミント可能性](/ja/blockchain/assets.md#mintability)を参照してください。

### メタデータ {#metadata}

アカウント、ドメイン、資産定義、その他のオブジェクトに付加される、名前付きの JSON 値です。[メタデータ](/ja/blockchain/metadata.md)を参照してください。

### 権限とロール {#permission-and-role}

権限は、アカウントに 1 種類の操作を許可します。ロールは、権限をまとめた名前付きのグループです。[権限](/ja/blockchain/permissions.md)を参照してください。

## トランザクションとプログラム {#transactions-and-programs}

### トランザクション {#transaction}

台帳の変更を求める署名済みのリクエストです。命令またはプログラムを含みます。変更はすべて適用されるか、まったく適用されないかのどちらかです。[トランザクション](/ja/blockchain/transactions.md)を参照してください。

### Iroha 特殊命令（ISI） {#iroha-special-instructions-isi}

`Register`、`Mint`、`Transfer` など、台帳の状態を変更する組み込みの操作です。ISI の詳細は[こちら](/ja/blockchain/instructions.md)を参照してください。

### カスタムの Iroha 特殊命令 {#custom-iroha-special-instruction}

ネットワーク独自のエグゼキューターが内容を定義する命令です。エグゼキューターは命令を検査して実行するプログラムで、すべてのピアが同じものを使用する必要があります。

### Iroha クエリ {#iroha-query}

ワールドステートビューを変更せずに読み取るリクエストです。クエリの詳細は[こちら](/ja/blockchain/queries.md)を参照してください。

### イベント {#event}

移転やブロックのコミットなど、台帳で何かが起きたことを知らせる通知です。クライアントはイベントを購読できます。[イベント](/ja/blockchain/events.md)を参照してください。

### スマートコントラクト {#smart-contracts}

台帳に保存され、トランザクションまたはトリガーの中で実行されるプログラムです。[スマートコントラクト](/ja/blockchain/smart-contracts.md)を参照してください。

### Kotodama {#kotodama}

Iroha のスマートコントラクトを記述するための言語です。コンパイラーは、Iroha 仮想マシンで動作する `.to` ファイルを生成します。

### IVM {#ivm}

Iroha 仮想マシンです。処理量に上限を設けてコンパイル済みのコントラクトを実行するため、すべてのバリデーターが同じ結果を得ます。

### トリガー {#triggers}

トリガーは、台帳データの変更、ブロック、時刻、直接の呼び出しといったイベントが発生したときに、命令またはコントラクトを実行します。トリガーの詳細は[こちら](/ja/blockchain/triggers.md)を参照してください。

### Musubi {#musubi}

Kotodama ソースライブラリのパッケージマネージャーです。[Musubi パッケージ](/ja/guide/tutorials/musubi.md)を参照してください。

### Hijiri {#hijiri}

アカウントにリスク値を割り当て、リスクの範囲ごとに手数料の倍率を定義するオンチェーンのレコードです。台帳はこれらのレコードを保存して検査しますが、手数料の計算には使用しません。ピアの順位やコンセンサスの投票にも影響しません。

## SORA Nexus とアプリケーション {#sora-nexus-and-applications}

### データスペース {#data-space}

独自の名前、残高、権限、ポリシーを持つ環境です。[レーンとデータスペース](/ja/blockchain/lanes-and-dataspaces.md)を参照してください。

データスペースは、機関やアプリケーションの状態、権限、ガバナンス、プライバシーとアクセスのポリシー、そしてアプリケーションのための SORA Nexus の環境です。`DataSpaceId` がそれを識別し、データスペースカタログ（`[[nexus.dataspace_catalog]]`）がそれを定義します。レーンはデータスペースカタログのエントリを参照しますが、それを作成することはありません。

データスペースとその[レーン](#lane)は別物です。複数のレーンが一つのデータスペースに対応でき、レーンを追加してもデータスペースは作成されません。たとえば、[SORA Nexus のデフォルト設定](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/defaults/nexus/config.toml)では、`core`、`governance`、`zk` のレーンを `universal` データスペースに割り当てています。

すべてのデータスペースは、ファイナリティがローカルであっても SORA Nexus に接続されています。ローカルファイナリティを持つデータスペースには、独自のルートがあります。これは、独自の署名付きジェネシス、ステート、コンセンサスインスタンスを持つ別個の実行境界です。ジェネシスでは、グローバルチェーンをそのルートの親として指定します。データスペースカタログのエントリだけでは、そのようなルートは作成されません。[マルチレーンコンセンサス](/ja/blockchain/consensus.md#multilane-consensus)を参照してください。

### レーン {#lane}

レーンは、[データスペース](#data-space)のルーティング、配信、認証の仕組みです。レーンカタログ（`[[nexus.lane_catalog]]`）がレーンを定義します。各レーンの `LaneConfig` では、`id` がその `LaneId` で、`dataspace_id` がそのデータスペースの `DataSpaceId` です。データスペースごとにレーンが一つしかないデプロイでも、二つの識別子を入れ替えて使うことはできません。

グローバルチェーンはレーン `0` を直接順序付けします。その他のアクティブなパブリックレーンは順序付けられたバッチを認証し、グローバルチェーンがそれらをマージして共有状態に対して実行します。レーン証明書はステートを変更せず、ステートのファイナリティでもありません。[マルチレーンコンセンサス](/ja/blockchain/consensus.md#multilane-consensus)を参照してください。

`lane_catalog` のエントリは、認証を行うレーンを開始しません。開始するのは、オンチェーンパラメーター `sumeragi_lane_policy` です。[レーンを設定する](/ja/blockchain/lanes-and-dataspaces.md#configure-lanes)を参照してください。

### UAID {#uaid}

`uaid:` とその後に続く 16 進数のハッシュで表記される、ユニバーサルアカウント ID です。1 つのアイデンティティを、複数のデータスペースにあるそのアカウントに結び付けます。[FHE と UAID](/ja/blockchain/sora-nexus-services.md#fhe-and-uaid) を参照してください。

### Kagemusha {#kagemusha}

オフライン支払い用のウォレットです。2 台のデバイスが、ノードに接続せずに価値をやり取りできます。

### Kaigi {#kaigi}

参加者と支払いが台帳に記録される、プライベートな音声通話とビデオ通話です。[Kaigi の認可](/ja/guide/tutorials/kaigi.md)を参照してください。

### SoraFS {#sorafs}

ブロックの外にファイルを保存するストレージです。コンテンツはハッシュで検索され、プロバイダーはコンテンツを保持し続けていることを証明します。[SoraFS](/ja/blockchain/sora-nexus-services.md#sorafs) を参照してください。

### Soracloud {#soracloud}

SORA Nexus のノード上でアプリケーションをホスティングする仕組みです。[Soracloud](/ja/blockchain/sora-nexus-services.md#soracloud) を参照してください。

### SoraNet {#soranet}

どのクライアントがどのサービスと通信しているかを隠すリレーネットワークです。[SoraNet](/ja/blockchain/sora-nexus-services.md#soranet) を参照してください。
