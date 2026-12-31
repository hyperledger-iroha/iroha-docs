---
translation_locale: ja
translation_source: /blockchain/trigger-examples.md
translation_source_hash: 6f9f1486ea263d24b9f8a6e8b7cc60ac4cc2809de153aa1f6cc6e9dd7d33cc71
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# イベントトリガーの例 {#event-trigger-example}

この例では、データトリガーをステップごとに設計します。データトリガーは、台帳オブジェクトが変化したときにアクションを実行します。例に出てくるアカウント ID には、ドメインが含まれません。

ネットワークに次のものがあるとします：

- Alice の鍵で制御される正規のアカウント
- Mad Hatter の鍵で制御される正規のアカウント
- `wonderland.universal` の下に `tea` として表示される資産定義
- それぞれのアカウントが保有する、その資産の残高

目標は、Alice の紅茶の残高を監視し、一致するデータイベントが出力されたときに Mad Hatter のアカウントから紅茶を移転するトリガーを登録することです。

## 1. アカウントと資産を準備する {#_1-prepare-accounts-and-assets}

まず、関係するアカウントと資産定義を登録します。アカウント ID は、鍵など、アカウントのコントローラーから導出されます。ドメインは `domain.dataspace` の形式を使います：

```text
domain: wonderland.universal
asset definition projection: tea in wonderland.universal
holder accounts: AccountId(controller=alice_key), AccountId(controller=mad_hatter_key)
```

資産定義には、これとは別に、正規の不透明なアドレスがあります。登録後にそのアドレスを保存するか照会し、トリガーのアクションで使ってください。

## 2. トリガーの認可主体を選択する {#_2-choose-the-trigger-authority}

トリガーの認可主体は、トリガーを実行するときのアカウントです。データトリガーの場合、認可主体によって、トリガーが監視できる対象も決まります。認可主体は、フィルターが指すオブジェクトそのものを所有している必要があります。

Alice の紅茶の残高を監視する場合、認可主体にできるのは次のアカウントです：

- Alice のアカウント（残高を保有しているため）
- `tea` 定義を所有するアカウント

専用のテクニカルアカウントなど、それ以外のアカウントはこの残高を監視できません。例外は、議会から `CanRegisterGlobalDataTrigger` を付与された認可主体です。[データトリガーの範囲](/ja/blockchain/triggers.md#data-trigger-scope-and-capacity)を参照してください。

この例では、`tea` 定義の所有者を使います。このアカウントは Mad Hatter の紅茶を保有していないため、それを移動する権限が必要です。Mad Hatter は、その残高だけを対象とする `CanTransferAsset` を認可主体に付与します。

## 3. 実行可能ペイロードを定義する {#_3-define-the-executable}

実行可能ペイロードは、イベントフィルターが一致したときにトリガーが送信する命令の並びです。この例では、移転が 1 つ含まれます：

```text
Transfer(
  source = AssetId(tea_definition, mad_hatter_account),
  value = Quantity(1),
  destination = alice_account
)
```

最終的なトランザクションペイロードには、SDK の型付きビルダーを使ってください。実行可能ペイロードを構築する前に、正規の ID を解析するか、クエリで取得してください。

## 4. イベントフィルターを定義する {#_4-define-the-event-filter}

関心のあるオブジェクトだけにイベントを絞り込む、データイベントフィルターを使います：

```text
EventFilterBox::Data(
  DataEventFilter for asset changes involving
  AssetId(tea_definition, alice_account)
)
```

資産の追加や削除など、必要なイベントだけに一致させてください。この移転自体も、Alice の残高を変更します。フィルターがその変更にも一致すると、トリガーは深さの上限に達するまで何度も起動し、トランザクション全体が失敗します。ここでは資産の削除だけに一致させるため、紅茶を追加する移転には一致しません。

すべてのデータイベントに一致するフィルターには、`CanRegisterGlobalDataTrigger` が必要です。

## 5. トリガーを登録する {#_5-register-the-trigger}

次のものを指定して、トリガーを登録します：

- 安定した `TriggerId`
- 実行可能な命令の並び
- `Repeats::Indefinitely` または `Repeats::Exactly(n)`
- トリガーの認可主体
- イベントフィルター
- 任意のメタデータ

トリガーの登録自体は、通常のトランザクションです。トリガーの認可主体が署名できます。別のアカウントが署名する場合は、その認可主体に対する `CanRegisterTrigger` が必要です。

## 実行順序 {#execution-order}

データトリガーは、イベントを発生させたトランザクションの中で実行されます：

1. トランザクションの命令が実行され、データイベントを出力します。
2. 各イベントが、登録済みのデータトリガーと照合されます。
3. 一致したトリガーは、すぐに実行されます。その命令がさらにイベントを出力し、別のトリガーを起動することがあります。このように続けて起動できるトリガーの深さは、既定では最大 3 段です。
4. トランザクションとすべてのトリガーは、まとめて成功するか、まとめて失敗します。Mad Hatter に紅茶が残っていなければ、トリガーが失敗し、Alice の残高を変更したトランザクションも失敗します。

トリガーが `Repeats::Exactly(n)` を使う場合、Iroha は最後の実行の後にトリガーを削除します。その前に実行回数をミントで追加するか、トリガーを再度登録してください。
