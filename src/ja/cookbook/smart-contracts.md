---
translation_locale: ja
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# スマートコントラクトをビルドしてデプロイする {#build-and-deploy-a-smart-contract}

## 達成できること {#outcome}

小さな Kotodama コントラクトを作成し、手元のコンピューターでテストし、ローカルネットワークにデプロイして呼び出します。このコントラクトは、あいさつの回数を台帳の状態に記録します。

## 前提条件 {#prerequisites}

- コミット `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` の Iroha ソースのチェックアウトと、`PATH` に置かれた、同じビルドの `kagami`、`iroha3d`、`iroha`。[Iroha のインストール](/ja/get-started/install-iroha.md)を参照してください。
- 同じページで用意する `koto` コンパイラー。
- `jq`.

資金のあるアカウントは必要ありません。デプロイ時に、資金のある開発者アカウントを備えたローカルネットワークを `kagami` が作成します。

各ツールの役割分担は次のとおりです：

| ツール | 用途 |
| --- | --- |
| `koto` | 単一の Kotodama ファイルの検査、テスト、フォーマット、コンパイル |
| `kagami contract` | ローカルネットワークへのコントラクトのデプロイと呼び出し |
| `musubi` | パッケージとしてのコントラクトの管理と、Taira または別のネットワークへのデプロイ |
| `iroha contract` | ローカルでのバイトコードのデバッグと、任意のネットワークのコントラクトの読み取り |

## 手順 {#steps}

### 1. コントラクトを作成する {#_1-write-the-contract}

Git リポジトリ内にディレクトリを作成し、次の内容を `contracts/hello.ko` として保存します。これは Iroha リポジトリにある [`hello` の例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko)です：

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| キーワード | 意味 |
| --- | --- |
| `seiyaku` | コントラクト |
| `state` | 台帳が呼び出し間で保持する値 |
| `hajimari` | 最初の状態を設定する関数。1 回だけ実行される |
| `kotoage fn` | トランザクションから呼び出す公開関数。状態を変更できる |
| `view fn` | 状態を読み取るだけの公開関数。トランザクションは不要 |
| `authorize(anyone)` | 関数を呼び出せる人の指定。すべての公開関数に必須 |

Kotodama は、Iroha Virtual Machine（IVM）用のバイトコードにコンパイルされます。WASM や EVM 用のソース言語ではありません。

### 2. テストする {#_2-test-it}

テストは、コントラクトを指定する別のモジュールに記述します。次の内容を `tests/hello.test.ko` として保存します：

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

コントラクトを検査してから、テストを実行します。テストでは、ネットワークを使わずに、コンパイル済みのコントラクトをローカルの IVM で実行します：

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. バイトコードをコンパイルして確認する {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` は自動的にコンパイルを行います。正確なアーティファクトを確認したい場合や、デバッガーでエントリーポイントを 1 つ実行したい場合は、自分でファイルをビルドしてください：

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` ファイルはバイトコードです。マニフェストには、エントリーポイント、その引数、呼び出せる人が記載されます。両方のファイルが引き続きソースと一致することを後で確認するには、`--verify` を付けてコマンドを再実行します。この場合、何も書き込まれません。

### 4. ローカルネットワークにデプロイする {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` は、ソースをコンパイルし、バイトコードをアップロードし、マニフェストを登録して、コントラクトインスタンスを作成します。各トランザクションに手元のコンピューターで署名し、Applied になるまで待ちます。コントラクトには、`universal` データスペースでの名前であるエイリアス `Hello::universal` が付きます。

デプロイが途中で停止した場合は、`kagami contract saved` でそのジャーナルを一覧表示できます。`kagami contract deploy --resume <JOURNAL>` を実行すると、同じ署名済みトランザクションで続行します。

### 5. 初期化して呼び出す {#_5-initialize-and-call-it}

デプロイでは `hajimari` は実行されません。実行するまで、コントラクトは他の呼び出しをすべて拒否します：

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

各呼び出しは、手数料を支払うトランザクションです。`--max-fee` は、支払うことに同意する最大額を設定します。既定値は、ネットワークの手数料用資産で 1000 単位です。`--readback` は、呼び出しが Applied になった後にビューを実行し、その結果を出力します。

引数は 1 つの JSON オブジェクトとして渡します。`int` の値は、`--args '{"step":"2"}'` のように 10 進数の文字列で記述してください。

### 6. Taira にデプロイする {#_6-deploy-to-taira}

`kagami` は自分のネットワークを管理するものです。Taira の場合は、コントラクトを Musubi パッケージに入れてください。パッケージによって、コントラクトがウォレットと、自分が所有するドメインのコントラクトエイリアスに結び付けられます：

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

資金のある通常のアカウントでデプロイでき、運用者による権限の付与は不要です。ドメインには年間の賃料がかかるため、見積もりを確認してください。呼び出し、ビュー、アップグレードについては [Musubi パッケージ](/ja/guide/tutorials/musubi.md)を参照してください。

## 確認する {#verify}

トランザクションを使わずにカウンターを読み取ります：

```bash
kagami contract view Hello::universal --entrypoint count
```

あいさつを 1 回実行した後の結果は `"1"` です。次に、任意のネットワークと任意のクライアント設定で動作する `iroha` CLI を使って、同じコントラクトを読み取ります：

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

エイリアスは、`build/deployment.json` にあるアドレスに解決される必要があります。ネットワークは `kagami localnet down` で停止します。台帳は保持されます。

## トラブルシューティング {#troubleshooting}

- `koto` は、コンパイラーエラーごとにコードを報告します。`koto explain <CODE>` で、その意味と修正方法を確認できます。
- 初期化前に呼び出しが拒否された場合、`hajimari` がまだ実行されていないことを意味します。実行すべき正確なコマンドは、デプロイの出力に表示されます。
- エントリーポイントが `authorize(Increment)` のように権限を宣言している場合、その権限のない呼び出し元は拒否されます。コントラクトの所有者が `CanUseContractPermission` を使って付与します。[スマートコントラクト](/ja/blockchain/smart-contracts.md)を参照してください。
- 資産を動かしたり、他の台帳オブジェクトを変更したりするコントラクトは、専用のアカウントとして動作します。必要な権限と残高は、呼び出し元ではなく、そのアカウントに与えてください。
- `kagami` と `iroha3d` は、同じビルドのものである必要があります。再ビルド後に、保存されている台帳を `localnet up` が拒否する場合は、`kagami localnet reset local` を実行してください。
- `deployment authority lacks CanManageAccountAlias`、または実行者の `authority is not permitted to manage contract alias` は、そのアカウントがそのエイリアスをバインドできないことを意味します。自分が所有するドメイン内のエイリアスを使用するか、そのスコープの所有者から正確なエイリアスの付与、またはそのドメインやデータスペースの付与を受けてください。ローカルネットでは、ジェネシスで付与してください。
- 技術的マニフェストまたは ABI の不一致は、バイトコード、技術的マニフェスト、およびノードソフトウェアのランタイムが同じアーティファクトを説明していないことを意味します。固定されたソースコードのリビジョンで再構築し、その後 `--verify` を付けてビルドを再実行してください。
- ネットワークは名前空間を保護できます。保護された名前空間のコントラクトは、承認されたガバナンス提案によってデプロイされ、直接のデプロイは拒否されます。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおけるコントラクトの例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [固定されたコミットにおける Kotodama ツールチェーンのコマンド](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [固定されたコミットにおける Kagami のガイド](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [固定されたコミットにおけるコントラクトのデプロイの仕様](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [固定されたコミットにおけるコントラクトの統合テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [スマートコントラクト](/ja/blockchain/smart-contracts.md)
- [CLI リファレンス](/ja/get-started/operate-iroha-via-cli.md)
