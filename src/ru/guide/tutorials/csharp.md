---
translation_locale: ru
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# и .NET {#c-and-net}

[Выполнить перевод](/ru/guide/tutorials/index.md#run-the-transfer)

C# SDK подключает приложения .NET к Torii. Используйте его, чтобы читать состояние реестра, собирать и подписывать транзакции, ждать окончательности и получать события потоком. Исходный код находится в каталоге `csharp/` репозитория Iroha.

Он рассчитан на .NET 10 и подписывает только ключами Ed25519. Для аккаунта с ключом другого типа используйте SDK для [Rust](/ru/guide/tutorials/rust.md) или [JavaScript](/ru/guide/tutorials/javascript.md).

## Установка {#install}

Вам понадобится .NET 10 SDK. Файл `csharp/global.json` закрепляет версию, с которой собирается репозиторий. Клонируйте репозиторий на той же ревизии, что и ваш узел, затем соберите SDK:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

Добавьте в приложение ссылку на проект:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### Нативная библиотека {#native-library}

SDK кодирует и подписывает обычные транзакции в управляемом коде. Некоторые функции вместо этого вызывают нативную библиотеку `connect_norito_bridge`:

- создание ID аккаунта из открытого ключа
- кодирование имён, например имён доменов и ключей метаданных
- функции приватности, конфиденциальные ноты и доказательства Kaigi

Соберите библиотеку закреплённым набором инструментов Rust из корня репозитория:

```bash
cargo build --locked --release -p connect_norito_bridge
```

Затем скопируйте её из `target/release` в каталог со сборками вашего приложения или добавьте этот каталог в системный путь поиска библиотек:

| Система | Файл |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

Библиотека должна быть собрана из той же ревизии исходного кода, что и SDK. Без неё перечисленные выше функции завершаются ошибкой, в которой указана отсутствующая библиотека.

## Подключение {#connect}

Примеры читают переменные окружения из раздела [Подготовка локальной сети](/ru/guide/tutorials/index.md#prepare-a-local-network).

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

`client.Torii` содержит HTTP-вызовы. `client.Ledger` собирает, подписывает и отправляет транзакции. Учётные данные служат для подписи запросов, которым нужна подпись аккаунта, например запроса оценки комиссии.

`ToI105()` записывает ID аккаунта для префикса адреса по умолчанию, 753. Для тестовой сети Taira вызовите `ToI105(AccountAddress.TestChainDiscriminant)`: в этом случае используется префикс 369. `AccountAddress` находится в пространстве имён `Hyperledger.Iroha.Address`.

Чтобы создать новый ключ, вызовите `Ed25519KeyPair.Generate()` и сохраните результат `ExportPrivateKeySeed()` в хранилище секретов. По окончании работы освободите пару ключей вызовом Dispose: это очистит её копию начального значения (seed).

## Чтение {#read}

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

`EnumerateAsync` запрашивает следующую страницу, когда до неё доходит цикл. Чтобы прочитать одну страницу самостоятельно, используйте `GetPageAsync`: он возвращает `Items`, `NextCursor` и `Total`. Один и тот же тип запроса работает для всех коллекций:

| Свойство или метод | Строки |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | зарегистрированные объекты |
| `AccountAssets(id)`, `AssetHolders(id)` | балансы одного аккаунта или одного актива |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | зафиксированная история, сначала новые записи |
| `AccountPermissions(id)` | разрешения одного аккаунта |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | финансовые соглашения |
| `ContractActivity`, `ContractEvents` | вызовы и события контрактов |

Фильтр строится по имени поля:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

Для проверки, которой не нужны учётные данные, используйте `client.Torii.GetHealthAsync()`.

## Отправка и подтверждение {#submit-and-confirm}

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

`FeePaymentIntent.Authority` означает, что комиссию платит подписывающий аккаунт. Пустые лимиты — это черновик. `QuoteAndSignAsync` запрашивает у Torii точную комиссию для этой полезной нагрузки, подставляет в неё полученные лимиты и подписывает. Сеть никогда не списывает больше подписанных лимитов.

`SubmitAndWaitAsync` опрашивает узел, пока транзакция не получит статус `Applied`. По умолчанию опрос идёт раз в секунду в течение 30 секунд. Сохраните хеш до отправки, чтобы после тайм-аута можно было проверить результат:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` выполняет все три шага одним вызовом. Срок действия транзакции истекает через 100 секунд после её создания, если не вызвать `SetTimeToLiveMilliseconds`.

В построителе транзакций есть типизированные методы для следующих действий:

- перевод актива и передача домена, определения актива или NFT
- выпуск и уничтожение актива
- установка и удаление метаданных аккаунтов, доменов, определений активов, активов, NFT и триггеров
- запуск триггера и изменение числа его повторений
- вызов смарт-контракта с помощью `AddContractCall`
- отмена блокировки актива, изменение открытого голоса в управлении и управление заказами репликации SoraFS

Типизированного метода для регистрации домена, аккаунта или определения актива в нём нет. Используйте для этого [CLI](/ru/get-started/operate-iroha-via-cli.md) или другой SDK.

## Потоковое получение событий {#stream-events}

::: warning
Поток передаёт только текущие события. Он не воспроизводит те, что произошли до его открытия, поэтому откройте его до отправки, а после повторного подключения прочитайте статус или историю транзакций. Событие сообщает, что увидел один узел; чтобы решить, успешен ли платёж, используйте `SubmitAndWaitAsync`.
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

`StreamEventsAsync` возвращает события всех типов, а `StreamProofEventsAsync` — события проверки доказательств.

## Обработка ошибок {#handle-errors}

| Исключение | Значение |
| --- | --- |
| `ToriiApiException` | Torii отклонил запрос. Прочитайте `StatusCode`, `Code`, `Message` и `RejectCode`. |
| `ListQueryException`, `FilterSyntaxException` | Запрос недействителен. SDK его не отправил. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | SDK и узел собраны из разных ревизий. |
| `ToriiStreamException` | Поток событий завершился с ошибкой. |
| `InvalidOperationException` при ожидании | Транзакция завершилась со статусом `Rejected` или `Expired`. |
| `TimeoutException` при ожидании | Результат неизвестен. Проверьте хеш; не отправляйте новую транзакцию. |

## Запуск примера {#run-the-sample}

В репозитории есть консольный пример. Он читает данные с узла, затем получает оценку комиссии и подписывает перевод, но не отправляет его:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` показывает, как погашать конфиденциальные ноты.

## Другие возможности {#other-features}

SDK также поддерживает спонсируемые комиссии, предложения с мультиподписью, вызовы контрактов и их функций просмотра, коллекции и потоки обозревателя, псевдонимы, кран тестовой сети, Sora VPN, репутацию SoraFS и оптическую передачу по QR.

Поддержка [Kaigi](/ru/guide/tutorials/kaigi.md) ограничена записями о звонках, внесением средств и требованиями оплаты за использование. C# SDK не шифрует и не расшифровывает звук и видео звонка.

API каждого модуля описан в [файле README для C# SDK](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md).
