---
translation_locale: ja
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 6dd64043891b0b87953a5b5eb7e1e6bd73bc99a56ffd23de645480b8069d5f6a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Musubi Kotodama パッケージ {#musubi-kotodama-packages}

Musubi は、Iroha のスマートコントラクト言語 Kotodama 用のパッケージマネージャー兼コントラクトツールです。手元のコンピューターでコントラクトを作成、コンパイル、テストし、ネットワークにデプロイして呼び出します。

Musubi は共有ライブラリも管理します。正確なオンチェーンの依存関係グラフを解決し、SoraFS のソースアーカイブを認証し、正規の CAR アーカイブをビルドして、変更不可能なリリースを Iroha 経由で公開します。

Musubi は、次のような場合に使用します：

- Kotodama コントラクトを作成、テスト、デプロイし、呼び出す
- コンパイル済みコントラクト用に、型付きの TypeScript、Swift、Kotlin クライアントを生成する
- 再利用可能な Kotodama ライブラリを公開する
- 推移的な依存関係のグラフを `Musubi.lock` で正確に固定する
- 確定済みの SoraFS アーカイブコミットメントから、依存関係のソースを再構築する
- 1 つのパッケージ、または複数パッケージのワークスペースをビルドしてテストする
- オンチェーンレジストリを通じて、パッケージの確認、公開、ヤンク（取り下げ）、保守、エイリアスの設定を行う

## Musubi をインストールする {#install-musubi}

Iroha リポジトリのルートで、コマンドをビルドします：

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## コントラクトを作成してテストする {#create-and-test-a-contract}

`musubi new` は、そのまま動作するパッケージを作成します。内容は、カウンターコントラクト、4 つのテスト、README、`.gitignore` です。

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` はエラーを検出し、`test` は手元のコンピューター上の Iroha Virtual Machine でテストを実行し、`build` はバイトコードを `target/kotodama/local/counter/dev/counter.to` に書き込みます。これらのコマンドには、ネットワークもウォレットも必要ありません。

`Counter` seiyaku には、整数カウンター、`hajimari` 有効化フック、宣言済みの `Increment` 権限で保護された `increment` エントリポイント、公開の `current` ビューがあります。四つのテストで、有効化、更新の成功、公称型のコントラクトエラー、権限のない呼び出し元の拒否を検証します。テストのフィクスチャがインスタンス権限とライフサイクル権限を明示的に付与するため、ローカルテストにはウォレット、レジストリ、稼働中のネットワークは不要です。

テストを 1 つだけ実行するには、`musubi test --filter owner_raises_the_count --exact` を使用します。既存のディレクトリにパッケージを作成するには、`musubi init` を使用します。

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

ローカルの `check`、`build`、`test` では、アカウントアドレスのチェーン判別子はデフォルトで `753` です。ワークスペースのネットワークバインディング、`--network taira` のような組み込みプロファイル、`--config` で指定したクライアント設定、または明示的な `--chain-discriminant` で別の値を選択できます。`--zk` は選択したコントラクトとテストに対して Kotodama の ZK 機能を有効にします。エディタサーバーも同じオプションを受け付けます。

公開エントリポイントから `crypto::private_input` に到達できるコントラクトには、生の秘密ウィットネスを提供するプルーバーまたはローカルテストホストが必要です。ビルドは影響を受けるエントリポイントとともに `W_PROVER_PRIVATE_INPUT` を報告し、本番のコンセンサスホストはそれらのウィットネスを提供できないため、Musubi はそのアーティファクトのデプロイを拒否します。`--zk` だけではこれは発生しません。証明はコンセンサスホストの外部で生成し、公開された証明を検証するコントラクトをデプロイしてください。決定論的な期限、公開エポックシード、完全なコミットメントの例については、[決定性とランダム性](/ja/guide/tutorials/randomness.md)を参照してください。

## クライアントコードを生成する {#generate-client-code}

`musubi bindgen` は、コンパイル済みのコントラクトを読み取り、アプリケーション用の型付きリクエストビルダーと結果デコーダーを書き出します：

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language kotlin --out bindings/Counter.kt
```

各ファイルは対応する Iroha SDK とともに使用します。生成処理はアーティファクトを検証し、認証済みの引数スキーマと戻り値スキーマを読み取ります。単独のマニフェストは受け付けられません。異なるパッケージの公称型は区別されたままです。生成された各ビルダーは、正確なコードハッシュ、エントリポイント、スキーマを保持し、検証付きの結果デコーダーを備えた、ビュー、呼び出し、有効化（`hajimari`）、アップグレード（`kaizen`）それぞれに固有のリクエスト型を返します。

ビルダーは署名、手数料の選択、デプロイアドレスの選択を行いません。対応する SDK の操作を選び、ターゲットのアクティブなコードハッシュが生成されたクライアントと一致することを確認してください。Kotodama の `int`、10 進数、数量の値は、SDKs の損失のない数値型を使用します。浮動小数点数に変換しないでください。TypeScript の JSON トランスポートは `DataSpaceId` を JavaScript の安全な整数の範囲内でのみ受け付けますが、Swift と Kotlin は符号なし 64 ビットの全範囲を保持します。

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

## コントラクトをデプロイして呼び出す {#deploy-and-call-a-contract}

次の手順では、`../localnet` にある[ローカルネットワーク](/ja/guide/tutorials/index.md#prepare-a-local-network)を使用します。まず Musubi にウォレットを設定し、コントラクト名に使うドメインを取得します：

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi は、プロジェクトの外にある非公開ディレクトリでウォレットを保管します。公開テストネットの場合は、代わりに `musubi wallet create` と `musubi wallet fund` を使用してください。Taira にアカウントを作成し、フォーセットから資金を入れます。

パッケージをネットワークに結び付け、コントラクトにオンチェーン名を付けてから、デプロイします：

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` は `Musubi.networks.toml` を書き込みます。このファイルにはネットワーク ID とウォレット設定のパスが保存されます。鍵が保存されることはありません。

`deploy` は、`production` プロファイルでコントラクトを再ビルドし、手数料を表示し、トランザクションを送信して、`Applied` になるまで待ちます。カウンターは、初期状態を設定する `hajimari` フックを宣言しています。このフックが実行されるまで、コントラクトは他の呼び出しをすべて拒否します。`--activate` を付けると、デプロイ後にこのフックが実行されます。

`--max-fee` は、フックに対して支払うことに同意する最大額で、単位は `--max-fee-asset` で指定した資産です。上記の ID は、生成されたローカルネットワークの XOR です。コントラクト呼び出しでは、まずガス上限全体に対する手数料（このネットワークでは約 75 XOR）が確保され、その後、実際に使用したガスの分だけが支払われます。このコントラクトでは 1 XOR 未満です。

カウンターを変更できるのは、その `Increment` 権限を持つアカウントだけです。`deploy` が出力したコントラクトアドレスを使って、次の内容を `increment.json` として保存します：

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

`payload` は、空白を入れずに 1 行で記述してください。CLI は[正規の JSON](/ja/blockchain/metadata.md#json-input-for-the-cli) だけを受け付けます。

自分のアカウントに権限を付与し、コントラクトを呼び出して、結果を読み取ります：

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

`int` 引数は、`"1"` のように 10 進数の文字列で記述します。`call` は署名の前に呼び出しをシミュレーションし、シミュレーションが失敗すると停止します。`view` は状態を読み取るもので、費用はかかりません。

呼び出し元の権限と、コントラクト自身の効果権限は別のものです。呼び出し元に宣言済みの権限を付与しても、コントラクトのアカウントが台帳操作を実行できるようにはなりません。それらの効果には、コントラクト自身が保有する権限が必要です。

### 中断したデプロイを復旧する {#recover-an-interrupted-deployment}

`deploy` と `call` は、送信する前に、署名済みトランザクションを `target/` 配下のジャーナルに保存します。コマンドが途中で停止した場合は、そのジャーナルのパスを指定して続行してください：

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

Musubi は同じトランザクションの追跡を続け、新しいトランザクションには署名しません。`--prepare` は送信せずにジャーナルを作成し、`--cancel <JOURNAL>` は一度も送信されていないプランを破棄します。

## ネットワークをバインドしてデプロイする {#bind-a-network-and-deploy}

クライアント設定がプロジェクトの外部にある、資金のあるアカウントと、そのアカウントが管理できるエイリアスを使用します。[スマートコントラクトを構築してデプロイする](/ja/cookbook/smart-contracts.md#troubleshooting)で説明しているとおり、エグゼキューターは、そのエイリアスそのもの、またはその親スコープに対する `CanManageAccountAlias` を要求します。ネットワークとコントラクトターゲットのエイリアスをバインドします:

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

状態を変更する呼び出しには、有限の合計手数料の承認が必要です。上記のネットワークバインディングには手数料支払者は記録されていますが手数料の上限は記録されていないため、手数料上限フラグを渡してください。`FEE_ASSET` には課金される資産定義 ID を、`MAX_FEE` には呼び出しとライフサイクルの自己付与をまかなう正の合計上限を設定します。`musubi call` は署名前に現在の状態でシミュレーションを行い、シミュレーションで得たガスに余裕を持たせてガス上限を導出します。`--gas-limit` で明示的に設定することもできます。最初に自身のライフサイクル権限を付与する呼び出しは事前にシミュレーションできないため、`--gas-limit` を指定しない限り 1,500,000 ガスを使用します。

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
```

JSON の `int` 引数は正規の 10 進数文字列なので、`step` は `"1"` です。`--args-file PATH` は同じ名前付き引数オブジェクトをファイルから読み取ります。設定された呼び出し元がまだ保持していない場合、有効化の呼び出しはまず `hajimari` に対する `CanInvokeContractEntrypoint` の自己付与そのものを準備します。呼び出しワークフローが `Increment` を付与することはありません。`musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` は一つのコマンドでデプロイと有効化を行います。このスキャフォールドでは、`Increment` の付与は有効化の後でもかまいません。

## パッケージ名 {#package-names}

正規のパッケージセレクターは、次の形式です：

```text
namespace/package
```

正確なリリース識別子では、バージョンを付け加えます：

```text
namespace/package@version
```

名前空間の前に `@` は付きません。名前空間は、`universal` のようなデータスペースのルート、または `dex.universal` のようなドメイン修飾付きのデータスペースのいずれかです。パッケージを請求する前に、台帳がこの構造的な名前空間を 1 つの固定されたホームデータスペースに結び付けます。

## マニフェストとロックファイル {#manifest-and-lockfile}

パッケージは、最初のリリースの閉じた `Musubi.toml` スキーマを使用します。マニフェストでは、`manifest-version = 1`、Kotodama のエディション `"1"`、IVM ABI のバージョン `1` を宣言する必要があります。これ以外のマニフェストや ABI のモードはありません。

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

この例はライブラリです。パッケージでは、コントラクトとテストも宣言できます：

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

各コントラクトターゲットは一つの `.ko` ソースファイルを指定し、一つのアーティファクトを生成します。テストターゲットはテストファイル、またはテストファイルのディレクトリを指定します。スキャフォールドのテストモジュールは `koto_test { target: "../contracts/counter.ko" }` でコントラクトを選択し、その呼び出しは `arguments: { step: 2 }` のような型付きの引数レコードを渡します。

`[lints]` テーブルでは、`unused-local = "deny"` のように、コンパイラーの各リントのレベルを設定します。リントの一覧は `koto explain --list` で表示できます。複数のパッケージをまとめてビルドするには、`members` を含む `[workspace]` テーブルを持つ `Musubi.toml` があるディレクトリの下に、それらのパッケージを置きます。

依存関係には、正確なバージョン、キャレットまたはチルダによる要件、`1.*` のようなワイルドカード、`>=1.0.0,<2.0.0` のようなカンマ区切りの比較条件を使用できます。依存関係テーブルのキーは、親パッケージ内だけで有効なインポート用エイリアスです。`package` には、常に正規のレジストリセレクターを指定します。

`Musubi.lock` は、ジェネシスから導出された正確な `NetworkId` と、確定済みのレジストリスナップショットにグラフを結び付けます。選択されたワークスペースのルートと、変更不可能なリリースノードを記録します。これには、リリース、ソース、インターフェース、アーカイブ、ABI、正確な依存関係エッジのコミットメントが含まれます。解決されたグラフで必要な場合は、同じパッケージの複数のバージョンを並行して使用できます。

## Taira SoraFS からの取得を設定する {#configure-taira-sorafs-fetching}

このセクションが必要になるのは、パッケージがレジストリのライブラリに依存する場合だけです。

Taira は、このワークフローで使用する公開テストネットです。チェックイン済みのチェーンと、現在固定されているジェネシス由来のネットワーク ID を持つ Taira のクライアント設定から始め、プロバイダー固有の認証付き取得バインディングを以下のとおり追加します。Taira がリセットされると、`NetworkId` が変わることがあります。変わらないチェーン UUID から推測せず、署名済みのデプロイプロファイルから更新してください。アカウントの署名用の鍵素材とプロバイダーの運用者鍵は、所有者だけが読み取れるランタイムファイルに置いておく必要があります。

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"

[musubi.fetch]
network_id = "<TAIRA_NETWORK_ID>"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Taira がリセットされると、ネットワーク ID が変わります。自分の値を、ネットワークが報告する値および運用者の告知と比較してください。

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

公開テストネットのルートエンドポイントから、Taira が受け入れているプロバイダーを検出します：

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

プロバイダーカタログは、プロバイダーのアイデンティティと公開されているエンドポイントを提供します。対応する運用者の認可は、選択したプロバイダーから取得してください。ランタイムはその鍵を使用して、範囲が制限されたストリームトークンを要求します。トークンは CLI の引数でも、ロックファイルの内容でもありません。

Taira バリデーターのピン URL を `url` として使用しないでください。リポジトリにチェックインされているバリデーターでは、組み込みの SoraFS ストレージが無効になっています。これらのバリデーターの `https://taira-validator-{1,2,3,4}.sora.org` エンドポイントはピンの登録を受け付けますが、アーカイブの読み取りには、受け入れ済みの中から選択したプロバイダーの HTTPS オリジンを使用します。

## ローカルワークフロー {#local-workflow}

ライブラリパッケージを作成し、依存関係を追加して、上のセクションのクライアント設定で各ステップを実行します：

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` は、確定済みのレジストリグラフを解決し、許可されている場合は `Musubi.lock` を更新し、認証済みの SoraFS の場所から変更不可能なローカルキャッシュを満たします。`check`、`build`、`test`、`package` は、それぞれの処理の前に、同じグラフとキャッシュの検査を行います。

ロックファイルの変更をすべて拒否するには、`--locked` を使用します。`--offline` は、レジストリのインデックスと必要なすべてのアーカイブがすでにキャッシュされている場合にのみ使用してください。`--frozen` は、この 2 つの制約を組み合わせたものです。オフラインでキャッシュに見つからない場合は失敗します。Musubi が未解決のロックファイルを書き込むことはありません。

依存関係のソースは、`math::add()` のような修飾された呼び出しを決定論的な内部の Kotodama 名に書き換えることでリンクされます。エクスポートされていない名前への依存関係の呼び出しは拒否されます。インポートしたライブラリは宣言済みのエクスポートだけを公開します。ローカルの `[[contract]]` と `[[test]]` ターゲットは明示的なパッケージターゲットのままです。

## キャッシュの検証と修復 {#cache-verification-and-repair}

公開されているキャッシュコマンドは、レジストリにコミットメントが記録された、変更不可能なアーカイブを操作します：

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` は、信頼済み領域の配下にある破損した項目を隔離し、確定済みのプロバイダーの証拠によって許可される場合は、正確なアーカイブを再取得します。空でない使用中のキャッシュを変更するプルーニングは、意図的に、安全側に倒して拒否する（フェイルクローズ）動作になっています。分類された候補を確認するには、`--dry-run` を使用してください。

## パッケージの作成と公開 {#packaging-and-publishing}

アーカイブを書き込む前に、含める対象として明示されたファイルの一覧に余分なものがないことを確認してから、正規のパッケージをビルドします：

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` は、`target/package/<namespace>-<name>-<version>.car` を書き出します。CAR は、正規のパッケージマニフェスト、セマンティックなリリースマニフェスト、正確な検証用ロック、ソースツリー、インターフェースのダイジェスト、SoraFS のアーカイブコミットメントを結び付けます。最初のリリースの CLI には、`pack`、`--car-out`、`--sorafs-manifest-out`、`--source-plan-out` という個別のコマンドはありません。

公開は、署名を伴う再開可能なネットワークワークフローです。選択した `client.toml` には、アカウントと Taira ネットワークの設定に加えて、必要な `[musubi.publication]` のバインディングが含まれている必要があります：

| キー | 値 |
| --- | --- |
| `seed_ingress_url` | アーカイブを受け取るサービスの HTTPS アドレス |
| `storage_coordinator_url` | アーカイブをピン留めして複製するサービスの HTTPS アドレス |
| `ingress_broker` | 受け入れ済みのイングレスサービスのアカウント ID |
| `seed_provider` | 最初の SoraFS ストレージプロバイダーの ID |
| `expected_policy_revision` | 想定するレジストリポリシーのリビジョン |
| `provider_gateways` | プロバイダーごとの `provider_id`、`url`、`attestation_url` |
| `request_timeout_ms` | リクエストのタイムアウト（省略可能） |
| `namespace_delegation_file` | 名前空間の所有者が公開を許可していることの証明（省略可能） |

これらの値は、レジストリの運用者から入手してください。パッケージの名前空間は台帳に登録されている必要があり、`musubi publish` は仮の名前空間 `local` を拒否します。ワークスペースのメンバーを 1 つだけパッケージ化します：

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

操作ジャーナルとシードイングレスの境界が永続化された時点で制御を戻すには、`--detach` を使用します。永続化された操作を続行するには、`publish --resume <operation-id> --config client.toml` を使用します。より範囲の狭い `--recover <operation-id>` は、イングレス前の手つかずのジャーナルについて、欠けている変更不可能な補助ファイルを再構築するだけです。公開処理には `--dry-run` も、汎用の公開アップロードへのフォールバックもありません。ローカルでの事前検査には、`package --list` と `package` を実行してください。

## レジストリのクエリとライフサイクル {#registry-queries-and-lifecycle}

同じ Taira のクライアント設定を使って、確定済みのレジストリを検索し、内容を確認します：

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

ヤンク（取り下げ）を行うと、変更不可能なリリースが新しい依存関係の解決から除外されます。既存の正確なロックは、引き続き再現できます。まず現在のヤンクのリビジョンを読み取り、次にコンペアアンドセット方式の変更を送信します。リビジョンは、`/v1/musubi/queries/exact-release` クエリの結果にある `revisions.yank` です：

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

その状態を元に戻すには、同じパッケージ、同じバージョン、新たに読み取ったリビジョンを指定して `unyank` を使用します。パッケージの所有権とメンテナーのロールは、公開、ヤンク、メタデータ、アーカイブの場所に関する権限を制御します。グローバルエイリアスには、有料の登録、参照先変更の履歴、コンペアアンドセット方式のリビジョンが独自にあります。パッケージの所有権を簡単に得るための手段ではありません。

`musubi owner` は、パッケージに関わる人を管理します。`invite` で役割を提示し、`accept` で引き受け、`list`、`set-role`、`remove` でメンバーを管理します。所有者はすべてを管理できます。メンテナーには、`--publish`、`--yank`、`--metadata`、`--archive-locations` の 4 つの権限のうち任意のものを与えられます。

## エディターとスクリプト {#editors-and-scripts}

言語サーバープロトコルに対応したエディタでは、次を起動します:

```bash
musubi lsp --manifest-path Musubi.toml
```

サーバーはビルドと同じパッケージ情報とロック情報を使用します。コントラクトとライブラリのターゲット、未保存のソースとマニフェストのバッファー、診断、ナビゲーション、テストレンズを提供します。共有ソースが複数のコントラクトに属する場合は、`--contract NAME` で意味解析の対象を選択してください。再読み込みで依存関係が変わることはありません。依存関係の変更を保存し、エディタを再読み込みする前に `musubi check` を実行してください。

スクリプトでは、`--format json` を指定すると、1 つの JSON ドキュメントが標準出力に書き込まれます。`check`、`build`、`test` は、コードスキャンツール用の `--format sarif` も受け付けます。終了ステータスは失敗の種類を示します：

| ステータス | 意味 |
| --- | --- |
| 0 | 成功 |
| 2 | 使用方法、マニフェスト、またはワークスペースの誤り |
| 3 | ロックファイルの問題 |
| 4 | 依存関係の問題、またはオフラインモードでのファイルの欠落 |
| 5 | レジストリまたはネットワークの障害 |
| 6 | 認可されていない |
| 7 | 無効なパッケージ、アーカイブ、またはキャッシュ |
| 8 | コンパイラーエラー |
| 9 | 公開の失敗 |
| 10 | ファイルエラー |
| 11 | テストの失敗 |
| 70 | 内部エラー |

## Iroha のインターフェース {#iroha-surfaces}

Musubi は、最初のリリースの V1 命令とクエリを使用します：

| インターフェース | 用途 |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |ネームスペースをその安定したホームデータスペースにバインドします。|
| `RegisterMusubiArchiveV1` | 認証済みソースアーカイブの変更不可能なコミットメントを登録する。 |
| `RegisterMusubiProviderBundleAttestationV1` | ストレージプロバイダーがアーカイブを保持していることの証明を記録する。 |
| `AddMusubiArchiveLocationV1` | 証明済みの SoraFS アーカイブの場所を追加または更新する。 |
| `RetireMusubiArchiveLocationV1` | アーカイブの保存場所を廃止する。 |
| `PublishMusubiReleaseV1` | パッケージ名を新たに取得するか既存のパッケージを更新し、変更不可能なリリースを 1 つ公開する。 |
| `SetMusubiReleaseYankV1` | 特定のリリースのヤンク状態をコンペアアンドセット方式で変更する。 |
| `SetMusubiPackageMetadataV1` | パッケージの変更可能なメタデータを変更する。 |
| `InviteMusubiPackageMaintainerV1` | パッケージのロールへの明示的な招待の手続きを開始する。 |
| `RecoverMusubiPackageV1` | ガバナンスを通じてパッケージの管理権を回復する。 |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | ガバナンス管理下のグローバルエイリアスを登録する、またはその参照先を変更する。 |
| `SetMusubiArtifactTakedownV1` | ガバナンスを通じてアーティファクトをブロックまたは復元する。 |
| `AssertMusubiReleaseDigestV1` | 変更不可能なリリースの正確なダイジェストをアサートする。 |
| `FindMusubiExactPackageV1` | 特定のパッケージを 1 つ、そのリビジョンとともに読み取る。 |
| `FindMusubiExactReleaseV1` | 特定のリリースのスナップショットを 1 つ読み取る。 |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | 確定済みのリリース候補を解決または一覧表示する。 |
| `FindMusubiMaintainersV1` | パッケージのメンバーを一覧表示する。 |
| `FindMusubiArchiveLocationsV1` | プロバイダーに裏付けられた確定済みのアーカイブの場所を読み取る。 |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | エイリアスの現在の参照先、またはその不変の履歴を読み取る。 |
| `FindMusubiOrderedPrefixV1` | 名前の先頭部分でパッケージを一覧表示する。 |

Torii は、アプリ用のルート群を `/v1/musubi/*` で公開しています。MCP ツールは、現在の名前である `iroha.musubi.queries.*` と `iroha.musubi.instructions.*` を使用します。より広い範囲の API の一覧は、[Torii エンドポイント](/ja/reference/torii-endpoints.md)と[クエリリファレンス](/ja/reference/queries.md)を参照してください。
