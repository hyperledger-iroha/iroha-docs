---
translation_locale: ja
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama パッケージ {#musubi-kotodama-packages}

Musubi は、Kotodama ソースパッケージ向けの初回リリースのパッケージマネージャーです。正確なオンチェーン依存関係グラフを解決し、SoraFS のソースアーカイブを認証し、選択したワークスペースをコンパイルしてテストし、正規の CAR アーカイブを作成して、Iroha を通じて不変のリリースを公開します。また、コントラクトターゲットをデプロイして有効化し、そのエントリポイントを呼び出します。言語そのものについては [Kotodama 言語ツアー](/ja/guide/tutorials/kotodama.md)を参照してください。

次のような場合に Musubi を使用してください:

- Kotodama のコントラクトプロジェクトを作成、テスト、デプロイし、呼び出す
- コンパイル済みコントラクト用に、型付きの TypeScript、Swift、Kotlin クライアントを生成する
- 再利用可能な Kotodama ライブラリを公開する
- `Musubi.lock`に正確な有向グラフを固定する
- 最終化された SoraFS アーカイブ暗号コミットメント値から依存元を再構築する
- 1つのパッケージまたは複数パッケージのワークスペースを構築してテストする
- オンチェーンレジストリを通じてパッケージを検査、公開、削除、維持、またはエイリアスする

## パッケージ名 {#package-names}

標準パッケージセレクターは使用します:

```text
namespace/package
```

正確なリリース識別子にバージョンを追加する：

```text
namespace/package@version
```

名前空間の前に先行する `@` はありません。名前空間は、`universal` のようなデータスペースのルートか、`dex.universal` のようなドメインで修飾された名前空間のいずれかです。台帳は、パッケージが請求される前に、その構造上の名前空間を1つの安定したホームデータスペースに結びつけます。

## 技術的マニフェストとロックファイル {#manifest-and-lockfile}

パッケージは閉鎖された初回リリース `Musubi.toml` スキーマを使用します。技術マニフェストは `manifest-version = 1`、Kotodama 版 `"1"`、および IVM ABI バージョン `1` を宣言する必要があります。代替の技術マニフェストや ABI モードはありません。

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

依存関係は、正確なバージョン、キャレットまたはチルダの要件、`1.*` のようなワイルドカード、`>=1.0.0,<2.0.0` のようなカンマ区切りの比較子セットを使用できます。依存関係テーブルのキーは親ローカルのインポートエイリアスです。`package` は常に正規のレジストリセレクターです。

`Musubi.lock` はグラフを正確なジェネシス由来の `NetworkId` と最終化されたレジストリスナップショットにバインドします。選択されたワークスペースルートと不変のリリースノードを記録します。リリース、ソース、インターフェース、アーカイブ、ABI、および正確な依存エッジ暗号コミットメント値を含む。解決されたグラフがそれらを必要とする場合、並列バージョンが許可されます。

## コントラクトプロジェクトを作成する {#create-a-contract-project}

コントラクトの例では、同じ Iroha リビジョンからビルドした `musubi`、`koto`、`iroha` の実行ファイルを呼び出します。以下のパッケージの例と同様に、`cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` を使えば、任意のディレクトリから同じ Musubi CLI を実行できます。

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

デフォルトのコントラクトテンプレートは次のものを作成します:

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

`Counter` seiyaku には、整数カウンター、`hajimari` 有効化フック、宣言済みの `Increment` 権限で保護された `increment` エントリポイント、公開の `current` ビューがあります。四つのテストで、有効化、更新の成功、公称型のコントラクトエラー、権限のない呼び出し元の拒否を検証します。テストのフィクスチャがインスタンス権限とライフサイクル権限を明示的に付与するため、ローカルテストにはウォレット、レジストリ、稼働中のネットワークは不要です。

既存のディレクトリでは `musubi init .` を使用します。既存のソースファイルはそのまま保持されます。`--name` は、ディレクトリから推測されたパッケージ名を上書きします。生成されるマニフェストは次のとおりです:

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

各コントラクトターゲットは一つの `.ko` ソースファイルを指定し、一つのアーティファクトを生成します。テストターゲットはテストファイル、またはテストファイルのディレクトリを指定します。スキャフォールドのテストモジュールは `koto_test { target: "../contracts/counter.ko" }` でコントラクトを選択し、その呼び出しは `arguments: { step: 2 }` のような型付きの引数レコードを渡します。

ローカルビルドは `dev` プロファイルを使用し、アーティファクト、そのマニフェスト、公開インターフェースを `target/kotodama/local/counter/dev/` に書き込みます。`--profile NAME` は別の出力ディレクトリを選択します。デプロイと呼び出しでは `production` でビルドします。プレースホルダーの名前空間 `local` はローカル作業用です。`[package] namespace` に公開権限のあるレジストリ名前空間が指定されるまで、`musubi publish` はこれを拒否します。

## チェック、テスト、検査 {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

ワークスペースでは、`--workspace` ですべてのメンバーを選択し、`-p namespace/package` で一つのパッケージを選択します。`--manifest-path PATH` は、祖先ディレクトリの探索ではなく明示的なマニフェストを指定します。`--format json` はバージョン付きの一つのドキュメントを書き出します。`--format sarif` は `check`、`build`、`test` に適用され、同じ Kotodama 診断を含みます。

Kotodama のリントはデフォルトで警告を出します。`[lints]` テーブルでリント名ごとにレベルを設定します:

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

独自のテーブルを持たないパッケージは、ワークスペースルートのテーブルを使用します。`musubi check`、`build`、`test` は、1 回の実行に限り `--deny-warnings` を受け付けます。`koto explain --list` は診断コードとリントを一覧表示し、`koto explain K5013` はそのうちの一つを説明します。[Kotodama 診断](/ja/reference/kotodama-diagnostics.md)も参照してください。

言語サーバープロトコルに対応したエディタでは、次を起動します:

```bash
musubi lsp --manifest-path Musubi.toml
```

サーバーはビルドと同じパッケージ情報とロック情報を使用します。コントラクトとライブラリのターゲット、未保存のソースとマニフェストのバッファー、診断、ナビゲーション、テストレンズを提供します。共有ソースが複数のコントラクトに属する場合は、`--contract NAME` で意味解析の対象を選択してください。再読み込みで依存関係が変わることはありません。依存関係の変更を保存し、エディタを再読み込みする前に `musubi check` を実行してください。

ローカルの `check`、`build`、`test` では、アカウントアドレスのチェーン判別子はデフォルトで `753` です。ワークスペースのネットワークバインディング、`--network taira` のような組み込みプロファイル、`--config` で指定したクライアント設定、または明示的な `--chain-discriminant` で別の値を選択できます。`--zk` は選択したコントラクトとテストに対して Kotodama の ZK 機能を有効にします。エディタサーバーも同じオプションを受け付けます。

## 型付きクライアントを生成する {#generate-typed-clients}

`musubi build` の後、完全なアーティファクトからクライアントを生成します:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

各ファイルは対応する Iroha SDK とともに使用します。生成処理はアーティファクトを検証し、認証済みの引数スキーマと戻り値スキーマを読み取ります。単独のマニフェストは受け付けられません。異なるパッケージの公称型は区別されたままです。生成された各ビルダーは、正確なコードハッシュ、エントリポイント、スキーマを保持し、検証付きの結果デコーダーを備えた、ビュー、呼び出し、有効化（`hajimari`）、アップグレード（`kaizen`）それぞれに固有のリクエスト型を返します。

ビルダーは署名、手数料の選択、デプロイアドレスの選択を行いません。対応する SDK の操作を選び、ターゲットのアクティブなコードハッシュが生成されたクライアントと一致することを確認してください。Kotodama の `int`、10 進数、数量の値は、SDKs の損失のない数値型を使用します。浮動小数点数に変換しないでください。TypeScript の JSON トランスポートは `DataSpaceId` を JavaScript の安全な整数の範囲内でのみ受け付けますが、Swift と Kotlin は符号なし 64 ビットの全範囲を保持します。

公開エントリポイントから `crypto::private_input` に到達できるコントラクトには、生の秘密ウィットネスを提供するプルーバーまたはローカルテストホストが必要です。ビルドは影響を受けるエントリポイントとともに `W_PROVER_PRIVATE_INPUT` を報告し、本番のコンセンサスホストはそれらのウィットネスを提供できないため、Musubi はそのアーティファクトのデプロイを拒否します。`--zk` だけではこれは発生しません。証明はコンセンサスホストの外部で生成し、公開された証明を検証するコントラクトをデプロイしてください。決定論的な期限、公開エポックシード、完全なコミットメントの例については、[決定性とランダム性](/ja/guide/tutorials/randomness.md)を参照してください。

## ソースライブラリを再利用する {#reuse-source-libraries}

明示的な公開インターフェースを持つライブラリを、コントラクトプロジェクトの隣に作成します:

```bash
cd ..
musubi new arithmetic --template library --export twice
```

ライブラリのマニフェストには次の内容が含まれます:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

`arithmetic/src/lib.ko` 内の生成された TODO 関数を置き換えます:

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

ライブラリは `module` です。関数、定数、構造体、列挙型、エラー列挙型をエクスポートでき、その他の宣言は非公開のままです。モジュールとパッケージの識別情報は、公称型の識別情報の一部として残ります。永続的な状態とライフサイクルフックは `seiyaku` コントラクトターゲットに置きます。

コントラクトプロジェクトに戻り、ローカルの依存関係を追加します:

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

パス依存関係は、一つのワークスペースルートの配下にとどめる必要があります。独立した二つの兄弟パッケージの場合、`--create-workspace` は両方をメンバーとして列挙する親の `Musubi.toml` を書き出します。ネットワークバインディング、デプロイや呼び出しのジャーナル、公開状態をすでに持つパッケージは拒否し、ワークスペースが読み取らなくなったメンバーの `Musubi.lock` を一覧表示するので、それを削除できます。ワークスペースがすでに存在する場合は、その `members` に両方のパッケージを列挙し、`--create-workspace` は省略してください。

依存関係のエイリアスにより、エクスポートされた名前をコントラクトから使えるようになるため、そのソースから `arithmetic::twice(3)` を呼び出せます。エクスポートされていない名前の呼び出しは拒否されます。レジストリ依存関係では、[ローカルワークフロー](#local-workflow)のように、正規のパッケージセレクターとバージョン要件を使用します。

コンパイル済みインターフェースのインポート `import seiyaku "./interfaces/pool.to" as Pool;` は、インポートするパッケージから完全な `.to` アーティファクトを読み取ります。Musubi はそのバイト列をそのまま、パッケージのソースインベントリとコミットメントに含めます。単独の JSON マニフェストはアーティファクトの代わりになりません。[言語ツアー](/ja/guide/tutorials/kotodama.md#typed-contract-calls-and-events)では、インポートしたインターフェースを通じた型付き呼び出しを紹介しています。

## ネットワークをバインドしてデプロイする {#bind-a-network-and-deploy}

クライアント設定がプロジェクトの外部にある、資金のあるアカウントと、そのアカウントが管理できるエイリアスを使用します。[スマートコントラクトを構築してデプロイする](/ja/cookbook/smart-contracts.md#prerequisites)で説明しているとおり、エグゼキューターは、そのエイリアスそのもの、またはその親スコープに対する `CanManageAccountAlias` を要求します。ネットワークとコントラクトターゲットのエイリアスをバインドします:

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

`counter::your-domain.universal` を、自分が所有するドメイン内のエイリアス（`name::domain.dataspace`）に置き換えます。バインディングはネットワーク識別子、アドレスプロファイル、手数料支払者、クライアント設定の参照、ターゲットのエイリアスを記録し、ワークスペースのデフォルトになります。パッケージの名前空間とデプロイのエイリアスは、それぞれ独立に選択します。

デプロイでは、ロックされたソースを再ビルドし、復旧可能な署名付きトランザクション計画を保持し、保存されたアーティファクトとエイリアスを検証した後、コントラクトアドレスを含むレシートを出力します。スキャフォールドが `hajimari` を宣言しているため、新しいインスタンスは有効化されるまで他のすべての呼び出しとビューを拒否します。デプロイの出力には有効化コマンドが表示されるので、そこに以下の手数料上限フラグを追加します。

`increment` を呼び出す前に、インスタンススコープの `Increment` 権限を呼び出し元に付与します。アドレスをデプロイのレシートに記載されたものに置き換えて、この JSON を `increment-permission.json` として保存します:

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

入れ子の `payload` オブジェクトは、示したとおりコンパクトな形式のままにしてください。CLI は正規の JSON 形式ではない権限ペイロードを拒否します。

インスタンスの現在のアカウント所有者、またはその権限そのものをすでに保有するアカウントが、この権限を付与できます。議会による所有は付与の権限を与えません。付与者のクライアント設定と、呼び出し元の正規のアカウント ID を使用してください:

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

次に、コントラクトを有効化して使用します:

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

JSON の `int` 引数は正規の 10 進数文字列なので、`step` は `"1"` です。`--args-file PATH` は同じ名前付き引数オブジェクトをファイルから読み取ります。設定された呼び出し元がまだ保持していない場合、有効化の呼び出しはまず `hajimari` に対する `CanInvokeContractEntrypoint` の自己付与そのものを準備します。呼び出しワークフローが `Increment` を付与することはありません。`musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` は一つのコマンドでデプロイと有効化を行います。このスキャフォールドでは、`Increment` の付与は有効化の後でもかまいません。

状態を変更する呼び出しには、有限の合計手数料の承認が必要です。上記のネットワークバインディングには手数料支払者は記録されていますが手数料の上限は記録されていないため、手数料上限フラグを渡してください。`FEE_ASSET` には課金される資産定義 ID を、`MAX_FEE` には呼び出しとライフサイクルの自己付与をまかなう正の合計上限を設定します。`musubi call` は署名前に現在の状態でシミュレーションを行い、シミュレーションで得たガスに余裕を持たせてガス上限を導出します。`--gas-limit` で明示的に設定することもできます。最初に自身のライフサイクル権限を付与する呼び出しは事前にシミュレーションできないため、`--gas-limit` を指定しない限り 1,500,000 ガスを使用します。

呼び出し元の権限と、コントラクト自身の効果権限は別のものです。呼び出し元に宣言済みの権限を付与しても、コントラクトのアカウントが台帳操作を実行できるようにはなりません。それらの効果には、コントラクト自身が保有する権限が必要です。

`--prepare` はデプロイまたは呼び出しの計画を送信せずに保持し、そのジャーナルを出力します。`musubi deploy --resume JOURNAL` または `musubi call --resume JOURNAL` は、それらの署名済みトランザクションを、再ビルドや再署名をせずにそのまま復旧します。

## Taira SoraFS を取得するように設定 {#configure-taira-sorafs-fetching}

Taira これはこのワークフローのパブリックテストネットです。から始めてください Taira チェックインされたチェーンおよび現在固定されたジェネシス派生ネットワーク識別子を使用したクライアント構成、 次に、プロバイダー固有の認証済みフェッチバインディングを下に追加します。A Taira リセットは〜を変えることができる `NetworkId`; 安定したチェーンから推測するのではなく、署名済みのデプロイメントプロファイルからそれを更新する UUID. アカウント署名用の資料およびプロバイダ運用者キーは、オーナー専用のソフトウェア実行ファイルに保持されなければなりません。

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

パブリックテストネットのルートから Taira の認定プロバイダーを確認してください:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

プロバイダカタログはプロバイダの識別情報と公開された エンドポイントを提供します。選択したプロバイダから一致するオペレーター認証を取得してください。ソフトウェアランタイムはそのキーを使用して制限付きストリームトークンを要求します。トークンは CLI 引数でもロックファイルの内容でもありません。

Taira バリデータピン URL を `url` として使用しないでください。チェックインされたバリデータには埋め込み SoraFS ストレージが無効になっています。それらの `https://taira-validator-{1,2,3,4}.sora.org` エンドポイントはピン登録を受け入れますが、アーカイブの読み取りは選択された承認プロバイダの HTTPS オリジンを使用します。

## ローカルワークフロー {#local-workflow}

上流の Iroha ワークスペースのルートから、パッケージディレクトリを作成するか移動し、Cargo を使って Musubi を実行します:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` は最終的なレジストリグラフを解決し、許可されている場合に `Musubi.lock` を更新し、認証された SoraFS の場所から変更不可能なローカルキャッシュを埋めます。`check`、`build`、`test`、および `package` は、それぞれの作業を行う前に同じグラフとキャッシュのチェックを実行します。

`--locked`を使用して、ロックファイルの変更を拒否します。`--offline`は、レジストリインデックスとすべての必要なアーカイブがすでにキャッシュされている場合にのみ使用してください。`--frozen`はこれら二つの制約を組み合わせます。オフラインキャッシュでミスが発生すると失敗します。Musubi は、未解決のロックファイルを書き込むことは決してありません。

依存関係のソースは、`math::add()` のような修飾された呼び出しを決定論的な内部の Kotodama 名に書き換えることでリンクされます。エクスポートされていない名前への依存関係の呼び出しは拒否されます。インポートしたライブラリは宣言済みのエクスポートだけを公開します。ローカルの `[[contract]]` と `[[test]]` ターゲットは明示的なパッケージターゲットのままです。

## キャッシュの検証と修復 {#cache-verification-and-repair}

パブリックキャッシュコマンドは、レジストリに公開された不変のアーカイブ上で動作します。

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` は信頼された子孫を隔離して破損させ、確定プロバイダーの証拠が許すときに正確なアーカイブを再取得します。プルーニングは、ライブの空でないミューテーションに対して意図的にフェイルクローズです。`--dry-run` を使用して機密候補を検査してください。

## パッケージ化と公開 {#packaging-and-publishing}

アーカイブを書く前にクリーンなポジティブファイルセットを検査し、その後、標準パッケージを作成します:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` は `target/package/<namespace>-<name>-<version>.car` を書きます。CAR は標準パッケージ技術マニフェスト、セマンティックリリース技術マニフェスト、正確な検証ロック、ソースツリーにバインドします。インターフェースの暗号学的ダイジェスト値、および SoraFS アーカイブ暗号学的コミットメント値。初回リリースの CLI には、個別の`pack`、`--car-out`、`--sorafs-manifest-out`、または`--source-plan-out`コマンドはありません。

公開は署名済みで再開可能なネットワークワークフローです。選択された `client.toml` には、必要な `[musubi.publication]` バインディングおよびアカウントと Taira ネットワーク構成が含まれている必要があります。ワークスペースメンバーを正確に1つパッケージしてください:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

操作ジャーナルとシード侵入境界が耐久性があることを確認するために `--detach` を使用してください。耐久性のある操作を `publish --resume <operation-id> --config client.toml` で続行します。より狭い `--recover <operation-id>` パスは再構築のみを行います未使用のプリイングレスジャーナル用の変更不可の補助記録が不足しています。公開 `--dry-run` や一般公開のアップロード代替はありません。ローカルプレフライトのために `package --list` と `package` を実行してください。

## レジストリクエリとライフサイクル {#registry-queries-and-lifecycle}

同じ Taira クライアント構成で、最終的なレジストリを検索して確認してください：

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

ヤンキングは、新しい解決策から不変のリリースを除外しますが、既存の正確なロックは再現可能なままです。まず現在のヤンクリビジョンを読み取り、その後、比較・設定ミューテーションを送信します。

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

同じパッケージ、バージョン、そして新たに読み込まれたリビジョンで `unyank` を使用してその状態を逆にします。パッケージの所有権とメンテナの役割が、公開、取り下げ、メタデータを制御します、およびアーカイブ場所の権限。グローバルエイリアスには独自の価格付き登録、リターゲット履歴、比較・設定リビジョンがあり、パッケージ所有権のショートカットではありません。

## Iroha 表面 {#iroha-surfaces}

Musubi は初回リリースの V1 の指示とクエリを使用します:

|表面|目的|
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |ネームスペースをその安定したホームデータスペースにバインドします。|
| `RegisterMusubiArchiveV1`                            |変更不可能な認証済みソースアーカイブ暗号化コミットメント値を登録する。|
|`AddMusubiArchiveLocationV1`|実績のある SoraFS アーカイブの場所を追加または更新する。|
| `PublishMusubiReleaseV1`                             |パッケージを請求または更新し、1つの不変のリリースを公開する。|
| `SetMusubiReleaseYankV1`                             |正確なリリースの引き抜かれた状態を比較して設定する。|
|`InviteMusubiPackageMaintainerV1`|明示的なパッケージの役割招待フローを開始します。|
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1`    |管理されたグローバルエイリアスを登録または再ターゲットします。|
|`AssertMusubiReleaseDigestV1`|正確で不変のリリース暗号ダイジェスト値を主張してください。|
|`FindMusubiExactPackageV1`|正確なパッケージとその改訂版を1つ読む。|
| `FindMusubiExactReleaseV1`                           |正確なリリーススナップショットを1つ読み取る。|
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |解決するか、最終リリース候補を一覧表示する。|
| `FindMusubiArchiveLocationsV1`                       |確定したプロバイダ支援のアーカイブ場所を読み取ります。|
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1`     |現在のエイリアスのターゲットまたはその不変の履歴を読み取ります。|

Torii は `/v1/musubi/*` の下でアプリルートファミリーを公開します。MCP ツールは現在の `iroha.musubi.queries.*` および `iroha.musubi.instructions.*` の名前を使用します。[Torii エンドポイント](/ja/reference/torii-endpoints.md) および [問い合わせ参照](/ja/reference/queries.md) を参照して、より広範な API マップをご覧ください。
