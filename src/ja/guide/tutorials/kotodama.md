---
translation_locale: ja
translation_source: /guide/tutorials/kotodama.md
translation_source_hash: 83878998fdefbaba16d090eb6d1e0549824f3b3c041b9fc9c4afc61bfb45cda0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Kotodama 言語ツアー {#kotodama-language-tour}

Kotodama は、`.ko` ソースを Iroha 仮想マシン（IVM）用の `.to` バイトコードにコンパイルします。`seiyaku` は、名前付きの公開エントリポイント、永続的な状態、明示的なアクセス規則を持つ、デプロイされたコントラクトです。`module` には、パッケージがエクスポートできる再利用可能なソース宣言が含まれます。

個々のソースユニットには `koto` コンパイラを、`Musubi.toml`、依存関係、複数のターゲットを持つプロジェクトには [Musubi](./musubi.md) を使用します。ABI V1 とガスのルールが一致するよう、コンパイラ、SDK、ノードは同じソースリビジョンからビルドしてください。Iroha のチェックアウト内では、コンパイラを `cargo run -p kotodama_toolchain --bin koto --` として実行するか、以下のコマンドが前提としているように、ビルドした `koto` バイナリを `PATH` に追加します。

## 完全なコントラクト {#a-complete-contract}

これを `counter.ko` として保存します:

```kotodama file=counter.ko
seiyaku Counter {
    permission Increment;

    error enum CounterError {
        ZeroStep = 1,
    }

    event Incremented {
        int step,
        int total,
    }

    state int count;

    hajimari() {
        count = 0;
    }

    kotoage fn increment(int step) authorize(Increment) {
        require(step > 0, CounterError::ZeroStep);
        count = count + step;
        emit Incremented {
            step: step,
            total: count,
        };
    }

    view fn current() authorize(anyone) -> int {
        return count;
    }
}
```

チェック、フォーマット、コンパイルを行い、公開インターフェースを確認します:

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

デフォルトのビルドプロファイルは `dev` で、出力は `target/kotodama/dev` 配下に置かれます。`counter.to`、`counter.manifest.json`、そしてソースマップを含む、ハッシュをキーとする付随ファイルです。`.to` アーティファクトは、ノードが受け入れるインターフェースを固定します。そのマニフェストとソースマップにより、ツールはそのアーティファクトに対して呼び出しをエンコードし、失敗の原因を説明できます。

デプロイされたインスタンスは、`hajimari` フックが完了するまで保留状態のままです。フックを実行するアカウントには、デプロイ先のアドレスとフックの正確なセレクターに対応する [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs) 権限が必要です。インスタンスの現在のアカウント所有者は、`increment` を呼び出してよいアカウントに対し、デプロイ済みアドレスの `CanUseContractPermission` として `Increment` を付与できます。この権限をすでに持つアカウントも、別のアカウントに付与できます。`current` は宣言で明示的に `authorize(anyone)` と記述されているため、誰でも呼び出せます。あるデプロイ済みアドレスへの付与は、同一のバイトコードを実行していても、別のアドレスには適用されません。

## ブランドのキーワード {#the-branded-keywords}

ローマ字と漢字の各組は一つのキーワードです。綴りは自由に混在させてかまいません。フォーマッターは記述した綴りをそのまま保持します。

| ローマ字 | 漢字 | コントラクトでの意味 |
| ---------- | -------- | ------------------------------- |
| `seiyaku` | `誓約` | コントラクトの宣言 |
| `kotoage` | `言挙げ` | 状態を変更する公開エントリポイント |
| `hajimari` | `始まり` | 初回有効化フック |
| `kaizen` | `改善` | 置き換えコードの移行フック |

公開の読み取りには `view fn` を、非公開のヘルパーには `fn` を使用します。ビューの純粋性はヘルパー呼び出しを通じてもチェックされます。ライフサイクルフックはランタイムが制御する認可を使用し、ソースに `authorize` 句を持ちません。

エディタは両方の綴りを説明します。ターミナルでも同じ用語集を参照できます:

```sh
koto explain kotoage
koto explain 言挙げ
```

## 宣言と呼び出し {#declarations-and-calls}

宣言では型を先に書きます（`int amount`）。呼び出しでは、宣言されたパラメーターラベルで引数を指定します（`amount: 30`）。非公開関数の呼び出しでは位置引数も使えますが、別のコントラクトへの呼び出しではすべてのラベルが必要です。認可句は `authorize(anyone) -> int` のように戻り値の型の前に置きます。

```kotodama
seiyaku Quotes {
    fn double(int amount) -> int {
        return amount * 2;
    }

    view fn quote(int amount) authorize(anyone) -> int {
        return double(amount: amount);
    }
}
```

`let` は不変の束縛を作成し、`var` は代入を許可します。状態から読み取ったローカルレコードを更新しても、自動的には保存されません。更新したレコードを、そのスカラー状態スロットまたは `StateMap` エントリに書き戻してください。

検査付きの整数には `int`、符号付きの 10 進数値には `decimal`、非負の数量には `quantity` を使用します。算術演算が暗黙のうちにラップアラウンドしたり、浮動小数点に切り替わったりすることはありません。`int` の除算はゼロ方向に切り捨てられます。厳密な結果を表現できない `decimal` または `quantity` の除算は、型付きの数値フォールトで終了します。丸めがアプリケーションの規則に含まれる場合は、明示的な丸め操作を使用してください。JSON API の境界では、これらの数値は 10 進数の文字列です。

## 公称型の列挙型 {#nominal-enums}

有限のアプリケーション値には通常の `enum` を使用します。各バリアントには明示的なゼロ以外のコードがあり、宣言の順序はその識別に影響しません。マッチ式はすべてのバリアントをちょうど一回ずつ網羅しなければなりません。

```kotodama
seiyaku StatusCodes {
    enum Status {
        Active = 1,
        Paused = 7,
    }

    view fn priority(Status status) authorize(anyone) -> int {
        return match status {
            Status::Active => 10,
            Status::Paused => 0,
        };
    }
}
```

異なる宣言の型は、バリアント名やコードが一致していても区別されます。列挙型の値は、レコード、オプション、結果、上限付きリスト、保存された状態に含めることができます。JSON 呼び出しでは、`{"status":"Paused"}` のように正確なバリアント名を使用し、数値コードや修飾されたソース式は拒否されます。署名付きマニフェストは通常の列挙型を `enum_types` に記録し、アプリケーションエラーには独自のカタログがあります。

## 欠落値とアプリケーションエラー {#missing-values-and-application-errors}

`Option<T>` は値がないことを明示します。`StateMap.get(key)` はオプションを返します。アプリケーションの規則に応じて、マッチ式、明示的なデフォルト値、または `.expect(Error::Variant)` を使用してください。`Option::none` は、存在するユニット値とは区別されます。`.unwrap_or(value)` のデフォルト引数は先行評価されますが、`.expect(error)` はエラー式を失敗時にのみ評価します。

`error enum` は、明示的なゼロ以外のコードを持つ公称型のアプリケーション障害を宣言します。`require(condition, Error::Variant)` は条件が偽の場合に処理を中止します。拒否では、正確なエラー型とバリアントが特定されます。`Result<T, E>` を使うと、エントリポイントは回復可能なアプリケーションエラーを返せます。そのエラーペイロードには、通常の列挙型を含む、サポートされている任意の値型を使用できます。`require` や `.expect` で拒否を発生させるには、`error enum` のバリアントが必要です。

公開の状態変更エントリポイントから外側の `Result::err` を返すと、その呼び出しの状態とキューに入った効果が、成功したネストされた呼び出しを含めてロールバックされます。エラー値、消費したガス、読み取りの依存関係は残ります。返される別の値の内部にある `Result` は通常のデータです。非公開のヘルパーは通常の値のセマンティクスを保ちます。

## 権限主体と保管 {#authority-and-custody}

エントリポイント権限は、誰がそのエントリポイントを呼び出せるかを制御します。台帳操作は、実行中のコントラクトのサブジェクトに対して、それぞれ独自の権限もチェックします。`Increment` を付与しても、資金の送金や他人のメタデータの変更を行う権限は付与されません。

`context::authority()` は直接の呼び出し元を識別します。ネストされたコントラクト呼び出しでは、呼び出し元コントラクトのサブジェクトになります。現在のコントラクト自身のサブジェクトには `context::seiyaku_subject()` を使用します。ランタイムは、すでにアクティブなコントラクトアドレスへの呼び出しをビューも含めて拒否し、ネストを 32 回の呼び出しまでに制限します。

アプリケーションのロールには、宣言済みのインスタンス権限を使用します。アプリケーションが共有のチェーン権限を必要とする場合は、明示的な `import permission` でそれを結び付けます。任意の文字列は認可ポリシーにはなりません。

## 型付きのコントラクト呼び出しとイベント {#typed-contract-calls-and-events}

呼び出す予定のコントラクトの完全な `.to` アーティファクトをインポートします。インポートパスはソースファイルからの相対パスで、パッケージが所有するソースインベントリに含まれます。たとえば、`pool.to` をソースの隣に置いた場合は、呼び出し側の `seiyaku` の中で `import seiyaku "pool.to" as Pool;` を宣言します。状態を変更する関数の中でアドレスを束縛し、インポートしたメソッドを呼び出します:

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

コンパイラは、メソッド名、ラベル、引数の型、戻り値の型を、その受け入れ済みアーティファクトに照らしてチェックします。実行時には、アドレスが同じコードハッシュとエントリポイントに解決されなければなりません。そのため、呼び出し先のコードを置き換えた場合は、呼び出し元を新しいアーティファクトに対して再ビルドする必要があります。参照は不透明なので、型なしのセレクターや JSON ペイロードではなく、受け入れ済みのメソッドを使用してください。

ビューは別のビューを呼び出せます。状態を変更するエントリポイントは、ビューまたは状態変更を呼び出せます。ネストされた呼び出しはすべて、呼び出し先のライフサイクルと権限の規則を適用します。ユーザー定義型は、境界を越えても完全な公称型の識別情報を保ちます。`Pool` 自身が宣言した公開型には `Pool::Receipt` を、その `Data` モジュールが宣言した曖昧さのない公開型には `Pool::Data::Receipt` を使用します。依存関係のバージョンが衝突する場合は、正確な識別情報を明示的に束縛します:

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

上記のカウンターは `Incremented` を宣言し、更新が成功した後にそれを発行します。署名付きインターフェースがイベントのスキーマを固定します。コミットされた各発行では、コントラクトアドレス、コードハッシュ、エントリポイント、呼び出し元、スキーマに従ったペイロードが発行順に記録されます。失敗した呼び出しやロールバックされた呼び出しは、その発行を一切公開しません。

## コントラクトをテストする {#test-the-contract}

これを `counter.ko` の隣に `counter.test.ko` として保存します:

```kotodama file=counter.test.ko test
module CounterTests {
    koto_test { target: "counter.ko" }

    fixture people {
        actor("owner");
        actor("stranger");
        grant_seiyaku_lifecycle_permission("owner", "hajimari");
        grant_seiyaku_permission("owner", "Increment");
    }

    #[test(fixture = "people")]
    fn counts_authorized_updates() {
        test::invoke_kotoage_as(actor: "owner", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "owner", kotoage: "increment", arguments: { step: 3 });
        let value = test::invoke_kotoage(kotoage: "current", arguments: {});
        test::assert_eq(actual: value, expected: 3);
        test::expect_reject_as(
            actor: "stranger",
            kotoage: "increment",
            arguments: { step: 1 },
            expected: test::Rejection::PermissionDenied,
        );
        test::expect_reject_as(
            actor: "owner",
            kotoage: "increment",
            arguments: { step: 0 },
            expected: CounterError::ZeroStep,
        );
    }
}
```

```sh
koto test counter.test.ko
koto test coverage counter.test.ko
koto test trace counter.test.ko
```

テストの引数は通常の型付きの値です。`step: 3` は整数であり、カーソルや公称型のレコードは呼び出しを通じてその型を保ちます。コンパイラは、テストを実行する前に、欠落、余分、型の誤り、綴りの誤りがある引数を拒否します。テストモジュール内の非公開ヘルパー関数も `test::` 組み込み関数を呼び出せるため、セットアップを共有できます。コントラクト自身のヘルパーにはこれはできません。

各テストはそれぞれ独自のフィクスチャから開始します。`actor("owner")` は、エイリアスと選択されたチェーン判別子から決定論的にテストアカウントを導出します。これらのアカウントはローカルのテストデータです。有効化は明示的に行います。`hajimari` が完了する前の通常の呼び出しは、ライフサイクルによる拒否を報告します。テストレポートには、ガスとサイクルの数、ソースの位置が含まれます。失敗した `test::assert_eq` は、表示可能な場合は実際の値と期待値も報告します。トレースには、変更されたレジスターと文の位置が、インライン化後のヘルパーの由来も含めて表示されます。

フィクスチャの操作は次のとおりです:

| 操作 | 目的 |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `actor(alias[, account[, seed]])` | 決定論的に導出される、または明示的に識別されるテストアクターを登録します。 |
| `caller(account)` | 最初の呼び出し元を選択します。アクターのエイリアスも使用できます。 |
| `register_account(account)` | 正規のアカウント識別子を投入します。 |
| `register_account_alias(alias, account[, dataspace])` | アカウントにエイリアスを結び付けます。必要に応じてフィクスチャのアカウントを作成します。 |
| `register_domain(domain)` | ドメインを投入します。 |
| `register_asset_definition(asset_definition[, mintability])` | 資産定義を投入します。 |
| `set_balance(account, asset_definition, amount)` | フィクスチャ内のアカウントに資金を入れます。 |
| `set_account_metadata(account, key, value)` | アカウントのメタデータを投入します。 |
| `grant_permission([account,] permission)` | アカウントまたは最初の呼び出し元に台帳の権限を付与します。 |
| `grant_seiyaku_permission(account, permission)` | ターゲットインスタンスで宣言された権限を一つ付与します。 |
| `grant_seiyaku_lifecycle_permission(account, hook)` | 宣言されたライフサイクルフックの一つへのアクセスを付与します。 |
| `grant_seiyaku_effect_permission(permission)` | ターゲットのコントラクトサブジェクトに台帳の権限を付与します。 |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | ターゲットのサブジェクトが、その資産残高を送金できるようにします。グローバル残高の場合は `dataspace` を省略します。 |
| `state_set(path, value)` | ターゲットインスタンスの下に、エンコードされた永続値を一つ投入します。 |
| `upgrade_from("previous.to")` | 投入した以前の状態を検証し、現在のターゲットを置き換えコードとしてステージングします。 |
| `vrf_epoch_seed(epoch, seed)` | 一つの正確なエポックに 32 バイトの VRF シードを設定します。シードを設定していないエポックは存在しないままです。 |
| `public_input(name, value)` | エンコードされた公開入力エンベロープを提供します。 |

移行テストでは、`upgrade_from` の前に古いスカラー値を投入し、以前の完全なアーティファクトをテストのソースインベントリに取り込みます。その後、置き換えコードに対して `kaizen` を呼び出します。互換性のない保存済みスキーマは拒否されます。失敗した移行は保留中の遷移を保持し、その効果をロールバックするため、テストでは修正後の再試行を検証できます。

## 永続的な変更と診断 {#durable-changes-and-diagnostics}

コードを置き換えても、保存された状態は保持されます。アップグレードチェックでは、削除されたフィールドや型が変更された保存済みフィールドは拒否されます。新しく追加したマップは空の状態から始まります。新しく追加したスカラー状態については、移行を完了する前に `kaizen` と有効な初期値が必要です。失敗した移行は、再試行のために遷移を保留のまま残します。デプロイの前に、置き換えコードを以前の完全なアーティファクトと照合してください:

```sh
koto build --upgrade-from previous.to counter.ko
```

コンパイラは、診断コードをそのソース範囲とともに報告し、修正案がある場合はそれも提示します。説明を見るには `koto explain CODE` を使用します。LSP の診断、コマンドラインのチェック、テストのコンパイルは、同じコンパイラを共有しています。

ランタイムフォールトには、閉じた集合に属するフォールトの種類、コードハッシュ、エントリポイントの識別情報、実行位置が含まれます。対応するソースマップにより、命令オフセットをソースの位置に解決できます。ネストされた失敗では、発生元のコントラクトの位置が保持されます。公称型のアプリケーションによる拒否は、VM フォールトとは区別されます。

規範となる仕様は、固定された [Kotodama V1 言語仕様](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md)です。`koto --help` と `koto <command> --help` ですべてのオプションを確認できます。続けて、[Musubi パッケージ](./musubi.md)、[決定性とランダム性のチュートリアル](./randomness.md)、[スマートコントラクトのライフサイクル](../../blockchain/smart-contracts.md)を参照してください。
