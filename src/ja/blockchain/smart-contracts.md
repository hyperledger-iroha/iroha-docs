---
translation_locale: ja
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 8e9ef953467e1566f5fdac4714aabcea1189a3caebda11ed2f5104fcba53cbe1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# スマートコントラクト {#smart-contracts}

Iroha トランザクションは`Executable`ペイロードを実行します。現在のデータモデルは以下をサポートしています:

- `Executable::Instructions`：順序付けられた Iroha 命令操作の集合
- `Executable::ContractCall`: デプロイされたコントラクトインスタンスへの参照による技術的呼び出し
- `Executable::Ivm`: Iroha VM バイトコード
- `Executable::IvmProved`: Iroha VM 事前計算された命令オーバーレイと暗号学的コミットメント値を持つバイトコード

Kotodama は Iroha の高レベルスマートコントラクト言語です。`.ko`ソースファイルは決定論的な IVM バイトコードにコンパイルされ、通常はデプロイのために`.to`アーティファクトとして保存されます。Kotodama は IVM のみを対象としています。RISC-V や WebAssembly は対象としていません。

コンパイラの各診断には安定したコードがあり、[Kotodama 診断](/ja/reference/kotodama-diagnostics.md)リファレンスで説明しています。

最初のリリースは ABI バージョン1 のみをサポートします。システムコールおよびポインタ-ABI ポリシーは、アドミッションと実行によって強制される1つの無条件の V1 契約であり、代替のソフトウェア実行モードはありません。

## レコードの扱い方 {#working-with-records}

保存する各エンティティはレコードとして保持します。レコードを一度 `var` 束縛に読み込み、フィールドを更新してから、明示的に保存し直してください。

```kotodama
seiyaku Counters {
    permission CounterAdmin;

    struct Counter {
        int value,
    }

    state StateMap<Name, Counter> Values;
    error enum CounterError {
        Missing = 1,
        AlreadyExists = 2,
    }

    const int STEP = 1;

    fn add(int current, int step) -> int {
        return current + step;
    }

    kotoage fn create(Name id) authorize(CounterAdmin) {
        require(!Values.contains(key: id), CounterError::AlreadyExists);
        Values[id] = Counter { value: 0 };
    }

    kotoage fn increment(Name id) authorize(CounterAdmin) {
        var counter = Values.get(key: id).expect(CounterError::Missing);
        counter.value = add(current: counter.value, step: STEP);
        Values[id] = counter;
    }
}
```

`expect(CounterError::Missing)` は値が存在しない場合にそのエラーで拒否します。マップエントリのフィールドはその場で代入できないため、`Values[id].value = ...` は拒否されます。代わりにレコードをコピーして変更し、保存してください。インスタンススコープの `CounterAdmin` 権限が両方の書き込みを保護します。現在のアカウント所有者、またはその権限そのものを保有するアカウントは、デプロイ済みの `contract` アドレスと `permission: "CounterAdmin"` を指定した `CanUseContractPermission` として、この権限を呼び出し元に付与できます。

## スマートコントラクトを使用する時 {#when-to-use-smart-contracts}

取引を直接表現できる場合は、通常の指示を使用してください:

- オブジェクトを登録または登録解除する
- 資産を発行、破壊、または譲渡する
- メタデータを更新する
- 権限を付与または取り消す
- トリガーを実行する
- オンチェーンパラメータを設定する

取引に静的な命令列として表現するのが不便なパッケージ化されたロジックが必要な場合、またはデプロイされた契約インスタンスを参照によって呼び出す必要がある場合は、スマートコントラクトを使用してください。

## IVM 実行可能ファイル {#ivm-executables}

`Executable::Ivm` は生の IVM バイトコードを運びます。ノードはチェーンに設定されたソフトウェアの実行制限内でそのバイトコードを実行します。バイトコードは小さく決定論的に保つ必要があります；コントラクトはトランザクションの実行の一部であり、そのためコンセンサスに影響を与えます。

`Executable::IvmProved` は証明付きフロー向けに設計されています。これには以下が含まれます:

- IVM バイトコード
- 決定論的命令オーバーレイ
- 実行イベントの暗号コミットメント値
- ガスポリシー暗号化コミットメント値

その証明は、オーバーレイを実行されたバイトコードに結び付けます。ソフトウェア処理のワークフローポリシーに応じて、検証者は証明を検証し、追加の安全確認として実行を再現することができます。

## IVM システムコール {#ivm-syscalls}

IVM バイトコードは、番号付きのシステムコールを通じてホストを呼び出します。以下の ABI バージョン1 のシステムコールは、固定された Iroha ソースから生成されています。

::: details ABI バージョン1 のシステムコール

```generated-reference
ivm-syscalls
```

:::

## 展開されたコントラクトの呼び出し {#deployed-contract-calls}

`Executable::ContractCall` は、アドレスによってデプロイされたコントラクトのインスタンスを呼び出します。コントラクトコードが別途登録されており、トランザクションが毎回バイトコードを持ち運ぶのではなく、参照によって呼び出す必要がある場合に使用します。

## 契約のライフサイクルと所有権 {#contract-lifecycle-and-ownership}

すべてのデプロイ済みアドレスは、コントラクトが非アクティブな間も `ContractLifecycleControlV1` レコードを保持します。このレコードには、初回デプロイの不変の来歴、現在の所有者と保留中の所有者、取り消し可能な議会への委任、アクティブなコードハッシュ、ゼロでない比較交換（compare-and-swap）リビジョン、保持されている緊急ホールドが含まれます。直接デプロイでは、デプロイしたアカウントが所有者となり、デプロイの起点として記録されます。議会によるデプロイでは議会が所有者となり、その提案者、提案内容 ID、成功したガバナンス試行 ID が来歴として記録されます。

保護された名前空間への生のデプロイは拒否されます。そこにあるアドレスは、認証済みの議会デプロイ経路によってのみ作成されます。

ライフサイクルの所有者は、一つのアカウントか議会のどちらかです。アカウント所有者は `OfferContractOwnership` を使用し、`CancelContractOwnershipOffer` でオファーを取り下げることができます。議会が所有者の場合は、認証済みの `OfferOwnership` と `CancelOwnershipOffer` アクションを使用します。保留中のアカウントは `AcceptContractOwnership` で承諾し、保留中の議会は認証済みの `AcceptParliamentOwnership` で承諾します。オファーを承諾すると、議会への委任はすべて解除されます。コントラクトを所有しているアカウント、または未処理のオファーで保留中の所有者になっているアカウントは、登録を解除できません。

アカウント所有者は、コントラクトの有効化または無効化を議会に許可し、後でその委任を取り消すことができます。ただし、委任によって議会が所有権を移転したり、委任内容を変更したりすることはできません。議会が所有するコントラクトの変更と議会による承諾は、認証済みのガバナンス効果を通じて実施されます。

生の `ActivateContractInstance` および `DeactivateContractInstance` の指示は、現在のアカウント所有者のみが利用できます。それらはレコードの正確な `expected_revision` を保持する必要があります。古いまたはゼロの改訂では閉じることに失敗します。生のアクティベーションではライフサイクルレコードを作成できず、`active_code_hash`を変更する前に登録されたアーティファクト、技術マニフェスト、ABI を検証します。無効化はアクティブなコードの暗号ハッシュをクリアしますが、所有権と出所は保持します。すべてのライフサイクル遷移が成功すると、リビジョンが進み、完全なポスト状態が出力されます。

アクティベーションは、ステージ1のマニフェストで宣言されたライフサイクルフックもステージングできます。技術マニフェストに `EntryPointKind::Hajimari` エントリポイント (`hajimari`/`始まり`) を含む最初のアクティベーションは、`Hajimari` をステージングします。技術マニフェストに `EntryPointKind::Kaizen` エントリポイント (`kaizen`/`改善`) を含むコードにアクティブなアドレスを再バインドすると、`Kaizen` ステージが発生します。バインディングは直ちに変更されますが、契約はまだ準備ができていません:正確なステージされたフックが成功するまで、すべての `Kotoage` および `View` の技術的呼び出しは拒否されます。フックが保留中の場合、別のアクティベーションも拒否されます。

ステージングされたフックは、同じコントラクトアドレスと新しいコードハッシュに対して `Executable::ContractCall` で呼び出します。その際、正確な `hajimari` または `kaizen` エントリポイントと、マニフェストで宣言された引数を使用します。呼び出し元は、そのフックについてアドレスとセレクターでスコープされた `CanInvokeContractEntrypoint` 権限を保有している必要があります。所有権だけでは呼び出しは許可されません。この権限は、現在のアカウントのライフサイクル所有者、その権限そのものの保有者、スマートコントラクトのコード管理者、またはジェネシスが付与できます。保留中のマーカーには、ランタイムが生成する決定論的な `transition_id` と新しい `code_hash` が含まれます。`Kaizen` マーカーには `previous_code_hash` も含まれます。クライアントが `transition_id` を計算したり送信したりすることはありません。フックが成功するとマーカーはアトミックに消費され、失敗した場合は後で再試行できるよう保留のまま残ります。

緊急区分の議会提案は、現在のリビジョン、コードハッシュ、ゼロでないインシデントダイジェストを拘束する場合、最大 3,600 ブロックのホールドを課すことができます。その Policy Jury 証明書には、元の議席の 3 分の 2 以上の Aye 票が必要です。ホールドはコード、所有権、委任を一切変更しません。直接呼び出しとトリガーによる呼び出しは、ホールドが課された高さから有効期限の高さの直前までブロックされます（有効期限の高さは含みません）。期限が切れると実行は再開されますが、ホールドの記録は消えません。記録を消去する前に、認証済みの `CompleteEmergencyHoldRetrospective` アクションで、正確なホールド ID とダイジェスト、およびゼロでない調査結果ルートを後から拘束する必要があります。この事後レビューが未完了の間は、別のホールドを課すことはできません。

アプリ API が有効になっているとき、保持されている状態を `GET /v1/gov/contracts/{contract_address}` で読み取ります。その `found` フィールドは、ライフサイクルの記録が存在することを意味しており、アドレスに現在アクティブなコードがあることを意味するわけではありません。

## 運用ガイダンス {#operational-guidance}

- 契約を決定論的に保つこと。契約の挙動は、ローカルシステムの時計時間、ホストのファイルシステムの状態、ネットワークリクエスト、または他のピアローカルの入力に依存してはなりません。
- ペイロードはコンパクトに保つ。大きなバイトコードはトランザクションのサイズとブロックの伝播コストを増加させる。
- 簡単なブロックチェーン台帳の変更にはタイプされた指示を好む。それらは監査がしやすく、実行するのも安価である。
- 契約のアップグレードおよび登録権限を高リスクの運用管理として扱う。

参照：

- [指示](/ja/blockchain/instructions.md)
- [トリガー](/ja/blockchain/triggers.md)
- [権限](/ja/blockchain/permissions.md)
- [データモデルスキーマ](/ja/reference/data-model-schema.md)
