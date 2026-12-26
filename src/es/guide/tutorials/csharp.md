---
translation_locale: es
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# y .NET {#c-and-net}

[Ejecutar la transferencia](/es/guide/tutorials/index.md#run-the-transfer)

El SDK de C# conecta aplicaciones .NET con Torii. Úsalo para leer el estado del libro mayor, construir y firmar transacciones, esperar la finalidad y recibir eventos en tiempo real. El código fuente está en el directorio `csharp/` del repositorio de Iroha.

Está destinado a .NET 10 y firma solo con claves Ed25519. Para una cuenta con otro tipo de clave, usa el SDK de [Rust](/es/guide/tutorials/rust.md) o de [JavaScript](/es/guide/tutorials/javascript.md).

## Instalar {#install}

Necesitas el SDK de .NET 10. `csharp/global.json` fija la versión con la que se compila el repositorio. Clona el repositorio en la misma revisión que tu nodo y después compila el SDK:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

Haz referencia al proyecto desde tu aplicación:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### Biblioteca nativa {#native-library}

El SDK codifica y firma las transacciones ordinarias en código administrado. Algunas funciones llaman en su lugar a la biblioteca nativa `connect_norito_bridge`:

- crear un ID de cuenta a partir de una clave pública
- codificar nombres, como los nombres de dominio y las claves de metadatos
- funciones de privacidad, notas confidenciales y pruebas de Kaigi

Desde la raíz del repositorio, compila la biblioteca con la cadena de herramientas de Rust fijada:

```bash
cargo build --locked --release -p connect_norito_bridge
```

Después, cópiala de `target/release` junto a los ensamblados de tu aplicación, o añade ese directorio a la ruta de búsqueda de bibliotecas del sistema:

| Sistema | Archivo |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

La biblioteca debe proceder de la misma revisión del código fuente que el SDK. Sin ella, las funciones anteriores fallan con un error que indica el nombre de la biblioteca que falta.

## Conectarse {#connect}

Los ejemplos leen las variables de entorno de [Preparar una red local](/es/guide/tutorials/index.md#prepare-a-local-network).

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

`client.Torii` contiene las llamadas HTTP. `client.Ledger` construye, firma y envía transacciones. Las credenciales firman las solicitudes que necesitan una firma de cuenta, como una cotización de la comisión.

`ToI105()` escribe el ID de cuenta con el prefijo de dirección predeterminado, 753. Para la red de pruebas Taira, llama a `ToI105(AccountAddress.TestChainDiscriminant)`, que usa el prefijo 369. `AccountAddress` está en el espacio de nombres `Hyperledger.Iroha.Address`.

Para crear una clave nueva, llama a `Ed25519KeyPair.Generate()` y guarda el resultado de `ExportPrivateKeySeed()` en un almacén de secretos. Libera el par de claves cuando termines; así se borra su copia de la semilla.

## Leer {#read}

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

`EnumerateAsync` solicita la página siguiente cuando el bucle llega a ella. Usa `GetPageAsync` para leer una página por tu cuenta; devuelve `Items`, `NextCursor` y `Total`. El mismo tipo de consulta sirve para todas las colecciones:

| Propiedad o método | Filas |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | objetos registrados |
| `AccountAssets(id)`, `AssetHolders(id)` | saldos de una cuenta o de un activo |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | historial confirmado, del más reciente al más antiguo |
| `AccountPermissions(id)` | permisos de una cuenta |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | acuerdos financieros |
| `ContractActivity`, `ContractEvents` | llamadas a contratos y eventos |

Un filtro se construye a partir del nombre de un campo:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

Usa `client.Torii.GetHealthAsync()` para una comprobación que no necesita credenciales.

## Enviar y confirmar {#submit-and-confirm}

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

`FeePaymentIntent.Authority` indica que la cuenta firmante paga la comisión. Los límites vacíos son un borrador. `QuoteAndSignAsync` pide a Torii la comisión exacta de esta carga útil, incluye en ella los límites devueltos y firma. La red nunca cobra más que los límites firmados.

`SubmitAndWaitAsync` consulta el estado de forma periódica hasta que la transacción está en `Applied`. De forma predeterminada, consulta una vez por segundo durante 30 segundos. Guarda el hash antes de enviar para poder comprobar el resultado si se agota el tiempo de espera:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` ejecuta los tres pasos en una sola llamada. Una transacción vence 100 segundos después de su creación, salvo que llames a `SetTimeToLiveMilliseconds`.

El constructor de transacciones tiene métodos tipados para estas acciones:

- transferir un activo, un dominio, una definición de activo o un NFT
- acuñar y quemar un activo
- definir y eliminar metadatos en cuentas, dominios, definiciones de activo, activos, NFT y disparadores
- ejecutar un disparador y cambiar sus repeticiones
- llamar a un contrato inteligente, con `AddContractCall`
- cancelar un bloqueo de activos, cambiar un voto de gobernanza en claro y gestionar órdenes de replicación de SoraFS

No tiene ningún método tipado para registrar un dominio, una cuenta o una definición de activo. Para eso, usa la [CLI](/es/get-started/operate-iroha-via-cli.md) u otro SDK.

## Recibir eventos en tiempo real {#stream-events}

::: warning
El flujo es solo en vivo. No reproduce los eventos anteriores a su apertura, así que ábrelo antes de enviar y lee el estado o el historial de transacciones después de reconectarte. Un evento te dice lo que vio un nodo; usa `SubmitAndWaitAsync` para decidir si un pago se completó correctamente.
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

`StreamEventsAsync` devuelve todos los tipos de evento, y `StreamProofEventsAsync` devuelve los eventos de verificación de pruebas.

## Gestionar errores {#handle-errors}

| Excepción | Significado |
| --- | --- |
| `ToriiApiException` | Torii rechazó la solicitud. Lee `StatusCode`, `Code`, `Message` y `RejectCode`. |
| `ListQueryException`, `FilterSyntaxException` | La consulta no es válida. El SDK no la envió. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | El SDK y el nodo proceden de revisiones distintas. |
| `ToriiStreamException` | El flujo de eventos terminó con un error. |
| `InvalidOperationException` de una espera | La transacción terminó como `Rejected` o `Expired`. |
| `TimeoutException` de una espera | El resultado se desconoce. Comprueba el hash; no envíes una transacción nueva. |

## Ejecutar el ejemplo {#run-the-sample}

El repositorio contiene un ejemplo de consola. Lee del nodo y después cotiza y firma una transferencia, pero no la envía:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` muestra cómo canjear notas confidenciales.

## Otras funciones {#other-features}

El SDK también cubre las comisiones patrocinadas, las propuestas multifirma, las llamadas y vistas de contratos, las colecciones y los flujos del explorador, los alias, el faucet de la red de pruebas, la VPN de Sora, la reputación de SoraFS y la transferencia óptica por QR.

La compatibilidad con [Kaigi](/es/guide/tutorials/kaigi.md) se limita a los registros de llamadas, los depósitos y las reclamaciones de uso. El SDK de C# no cifra ni descifra el audio ni el video de las llamadas.

Consulta el [README del SDK de C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) para ver la API de cada módulo.
