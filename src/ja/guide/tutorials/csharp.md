---
translation_locale: ja
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# と .NET {#c-and-net}

[送金を実行する](/ja/guide/tutorials/index.md#run-the-transfer)

C# SDK は、.NET アプリケーションを Torii に接続します。台帳の状態の読み取り、トランザクションの構築と署名、ファイナリティの待機、イベントのストリーミングに使用できます。ソースは、Iroha リポジトリの `csharp/` ディレクトリにあります。

対象は .NET 10 で、署名に使えるのは Ed25519 の鍵だけです。別の種類の鍵を持つアカウントには、[Rust](/ja/guide/tutorials/rust.md) または [JavaScript](/ja/guide/tutorials/javascript.md) の SDK を使用してください。

## インストール {#install}

.NET 10 SDK が必要です。リポジトリのビルドに使われるバージョンは、`csharp/global.json` で固定されています。ノードと同じリビジョンでリポジトリをクローンしてから、SDK をビルドします：

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

アプリケーションからプロジェクトを参照します：

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### ネイティブライブラリ {#native-library}

通常のトランザクションのエンコードと署名は、SDK がマネージドコードで行います。一部の機能は、代わりにネイティブの `connect_norito_bridge` ライブラリを呼び出します：

- 公開鍵からのアカウント ID の作成
- ドメイン名やメタデータキーなどの名前のエンコード
- プライバシー機能、秘匿ノート、Kaigi の証明

リポジトリのルートで、固定された Rust ツールチェーンを使ってライブラリをビルドします：

```bash
cargo build --locked --release -p connect_norito_bridge
```

次に、`target/release` からアプリケーションのアセンブリと同じ場所にコピーするか、そのディレクトリをシステムのライブラリ検索パスに追加します：

| システム | ファイル |
| --- | --- |
| Linux（x64、Arm64） | `libconnect_norito_bridge.so` |
| macOS（x64、Arm64） | `libconnect_norito_bridge.dylib` |
| Windows（x64） | `connect_norito_bridge.dll` |

ライブラリは、SDK と同じソースリビジョンのものである必要があります。ライブラリがない場合、上記の機能は、見つからないライブラリの名前を示すエラーで失敗します。

## 接続 {#connect}

これらの例は、[ローカルネットワークを準備する](/ja/guide/tutorials/index.md#prepare-a-local-network)で設定した環境変数を読み取ります。

```csharp
using Hyperledger.Iroha;
using Hyperledger.Iroha.Crypto;
using Hyperledger.Iroha.Http;
using Hyperledger.Iroha.Query;
using Hyperledger.Iroha.Torii;
using Hyperledger.Iroha.Transactions;

static string Env(string name) =>
    Environment.GetEnvironmentVariable(name)
    ?? throw new InvalidOperationException($"Set {name}.");

var networkId = NetworkId.Parse(Env("IROHA_NETWORK_ID"));
var seed = Convert.FromHexString(Env("IROHA_PRIVATE_KEY_HEX"));

using var keyPair = Ed25519KeyPair.FromSeed(seed);
var accountId = keyPair.ToAccountAddress().ToI105();

using var credentials = new CanonicalRequestCredentials(accountId, seed);
using var client = new IrohaClient(
    new Uri(Env("IROHA_TORII_URL")),
    new ToriiClientOptions
    {
        NetworkId = networkId,
        CanonicalRequestCredentials = credentials,
    });
```

`client.Torii` は HTTP 呼び出しを担当します。`client.Ledger` は、トランザクションの構築、署名、送信を行います。認証情報は、手数料の見積もりなど、アカウントの署名が必要なリクエストの署名に使われます。

`ToI105()` は、既定のアドレスプレフィックス 753 を使ってアカウント ID を書き出します。Taira テストネットの場合は、プレフィックス 369 を使う `ToI105(AccountAddress.TestChainDiscriminant)` を呼び出してください。`AccountAddress` は `Hyperledger.Iroha.Address` 名前空間にあります。

新しい鍵を作成するには、`Ed25519KeyPair.Generate()` を呼び出し、`ExportPrivateKeySeed()` の結果をシークレットストアに保存します。使い終わったら鍵ペアを破棄（dispose）してください。これにより、鍵ペアが保持するシードのコピーが消去されます。

## 読み取り {#read}

```csharp
var capabilities = await client.Torii.GetNodeCapabilitiesAsync();
Console.WriteLine(
    $"ABI {capabilities.AbiVersion}, data model {capabilities.DataModelVersion}");

await foreach (var balance in client.Torii
    .AccountAssets(accountId)
    .EnumerateAsync(new ListQuery { Limit = 100 }))
{
    Console.WriteLine($"{balance.Asset} {balance.Quantity}");
}
```

`EnumerateAsync` は、ループが次のページに達した時点でそのページをリクエストします。1 ページだけを自分で読み取るには `GetPageAsync` を使います。これは `Items`、`NextCursor`、`Total` を返します。どのコレクションでも同じクエリ型を使えます：

| プロパティまたはメソッド | 行の内容 |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | 登録済みのオブジェクト |
| `AccountAssets(id)`, `AssetHolders(id)` | 1 つのアカウントの残高、または 1 つの資産の残高 |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | コミット済みの履歴（新しい順） |
| `AccountPermissions(id)` | 1 つのアカウントの権限 |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | 金融契約 |
| `ContractActivity`, `ContractEvents` | コントラクトの呼び出しとイベント |

フィルターは、フィールド名から構築します：

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

認証情報を必要としない確認には、`client.Torii.GetHealthAsync()` を使用してください。

## 送信と確認 {#submit-and-confirm}

```csharp
var transaction = client.Ledger
    .BuildTransaction(
        networkId,
        accountId,
        FeePaymentIntent.Authority(Array.Empty<FeeChargeLimit>()))
    .TransferAsset(Env("IROHA_ASSET_DEFINITION"), "1", Env("IROHA_RECIPIENT"));

var signed = await client.Ledger.QuoteAndSignAsync(transaction, seed);
var hash = signed.Transaction.TransactionHashHex;
Console.WriteLine($"Submitting {hash}");

var status = await client.Ledger.SubmitAndWaitAsync(
    signed.Transaction,
    new PipelineSubmitOptions { Timeout = TimeSpan.FromSeconds(60) });
Console.WriteLine($"Applied in block {status.BlockHeight}");
```

`FeePaymentIntent.Authority` は、署名アカウントが手数料を支払うことを示します。空の上限は下書きです。`QuoteAndSignAsync` は、このペイロードの正確な手数料を Torii に問い合わせ、返された上限をペイロードに設定してから署名します。ネットワークが、署名された上限を超えて請求することはありません。

`SubmitAndWaitAsync` は、トランザクションが `Applied` になるまでポーリングします。既定では、1 秒ごとに 30 秒間ポーリングします。タイムアウト後に結果を確認できるよう、送信前にハッシュを保存してください：

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` は、3 つのステップを 1 回の呼び出しで実行します。`SetTimeToLiveMilliseconds` を呼び出さない限り、トランザクションは作成から 100 秒後に期限切れになります。

トランザクションビルダーには、次の操作を行う型付きメソッドがあります：

- 資産、ドメイン、資産定義、または NFT を移転する
- 資産をミントおよびバーンする
- アカウント、ドメイン、資産定義、資産、NFT、トリガーのメタデータを設定および削除する
- トリガーを実行し、その残り実行回数を変更する
- `AddContractCall` でスマートコントラクトを呼び出す
- 資産ロックをキャンセルする、平文のガバナンス投票を変更する、SoraFS のレプリケーション注文を管理する

ドメイン、アカウント、資産定義を登録する型付きメソッドはありません。これらには [CLI](/ja/get-started/operate-iroha-via-cli.md) または別の SDK を使用してください。

## イベントをストリーミングする {#stream-events}

::: warning
ストリームはライブ配信のみです。開く前に発生したイベントはリプレイされないため、送信する前にストリームを開き、再接続後はステータスまたはトランザクション履歴を読み取ってください。イベントは 1 つのノードが観測した内容を伝えるものです。支払いが成功したかどうかの判断には `SubmitAndWaitAsync` を使用してください。
:::

```csharp
using var stop = new CancellationTokenSource(TimeSpan.FromMinutes(1));

var filter = Filter.Field("tx_hash").Eq(hash)
    & Filter.Field("tx_status").In("Approved", "Rejected");

await foreach (var item in client.Torii.StreamPipelineEventsAsync(filter, stop.Token))
{
    if (item is ToriiTransactionEvent update)
    {
        Console.WriteLine($"{update.Hash} {update.Status} {update.RejectionCode}");
        break;
    }
}
```

`StreamEventsAsync` はすべての種類のイベントを返し、`StreamProofEventsAsync` は証明の検証イベントを返します。

## エラーを処理する {#handle-errors}

| 例外 | 意味 |
| --- | --- |
| `ToriiApiException` | Torii がリクエストを拒否しました。`StatusCode`、`Code`、`Message`、`RejectCode` を確認してください。 |
| `ListQueryException`, `FilterSyntaxException` | クエリが無効です。SDK は送信していません。 |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | SDK とノードのリビジョンが異なります。 |
| `ToriiStreamException` | イベントストリームがエラーで終了しました。 |
| 待機中の `InvalidOperationException` | トランザクションが `Rejected` または `Expired` で終了しました。 |
| 待機中の `TimeoutException` | 結果は不明です。ハッシュを確認し、新しいトランザクションを送信しないでください。 |

## サンプルを実行する {#run-the-sample}

リポジトリにはコンソールサンプルが含まれています。ノードから読み取りを行い、移転の手数料を見積もって署名しますが、送信はしません：

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` は、秘匿ノートを償還する方法を示します。

## その他の機能 {#other-features}

SDK は、スポンサー負担の手数料、マルチシグ提案、コントラクトの呼び出しとビュー、エクスプローラーのコレクションとストリーム、エイリアス、テストネットのフォーセット、Sora VPN、SoraFS の評判、光学 QR による転送にも対応しています。

[Kaigi](/ja/guide/tutorials/kaigi.md) への対応は、通話の記録、入金、利用時間の請求に限られます。C# SDK は、通話の音声と映像を暗号化も復号もしません。

各モジュールの API については、[C# SDK の README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) を参照してください。
