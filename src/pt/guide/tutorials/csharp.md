---
translation_locale: pt
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# e .NET {#c-and-net}

[Executar a transferência](/pt/guide/tutorials/index.md#run-the-transfer)

O SDK para C# conecta aplicações .NET ao Torii. Use-o para ler o estado do livro-razão, montar e assinar transações, aguardar o resultado definitivo e receber eventos em tempo real. O código-fonte está no diretório `csharp/` do repositório do Iroha.

Ele tem como alvo o .NET 10 e assina somente com chaves Ed25519. Para uma conta com outro tipo de chave, use o SDK de [Rust](/pt/guide/tutorials/rust.md) ou de [JavaScript](/pt/guide/tutorials/javascript.md).

## Instalar {#install}

Você precisa do SDK do .NET 10. `csharp/global.json` fixa a versão com a qual o repositório é compilado. Clone o repositório na mesma revisão do seu nó e, em seguida, compile o SDK:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

Referencie o projeto na sua aplicação:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### Biblioteca nativa {#native-library}

O SDK codifica e assina transações comuns em código gerenciado. Alguns recursos, porém, chamam a biblioteca nativa `connect_norito_bridge`:

- criação de um ID de conta a partir de uma chave pública
- codificação de nomes, como nomes de domínio e chaves de metadados
- funções de privacidade, notas confidenciais e provas do Kaigi

Compile a biblioteca com o toolchain Rust fixado, a partir da raiz do repositório:

```bash
cargo build --locked --release -p connect_norito_bridge
```

Em seguida, copie-a de `target/release` para junto dos assemblies da sua aplicação ou adicione esse diretório ao caminho de busca de bibliotecas do sistema:

| Sistema | Arquivo |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

A biblioteca deve vir da mesma revisão do código-fonte que o SDK. Sem ela, os recursos acima falham com um erro que indica a biblioteca ausente.

## Conectar {#connect}

Os exemplos leem as variáveis de ambiente de [Preparar uma rede local](/pt/guide/tutorials/index.md#prepare-a-local-network).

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

`client.Torii` contém as chamadas HTTP. `client.Ledger` monta, assina e envia transações. As credenciais assinam as requisições que precisam de uma assinatura de conta, como uma cotação da taxa.

`ToI105()` escreve o ID da conta com o prefixo de endereço padrão, 753. Para a rede de testes Taira, chame `ToI105(AccountAddress.TestChainDiscriminant)`, que usa o prefixo 369. `AccountAddress` está no namespace `Hyperledger.Iroha.Address`.

Para criar uma nova chave, chame `Ed25519KeyPair.Generate()` e guarde o resultado de `ExportPrivateKeySeed()` em um armazenamento de segredos. Descarte o par de chaves com Dispose quando terminar; isso limpa a cópia da semente que ele mantém.

## Ler {#read}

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

`EnumerateAsync` solicita a próxima página quando o laço chega a ela. Use `GetPageAsync` para ler uma página por conta própria; ele retorna `Items`, `NextCursor` e `Total`. O mesmo tipo de consulta funciona para todas as coleções:

| Propriedade ou método | Linhas |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | objetos registrados |
| `AccountAssets(id)`, `AssetHolders(id)` | saldos de uma conta ou de um ativo |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | histórico confirmado, do mais recente para o mais antigo |
| `AccountPermissions(id)` | permissões de uma conta |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | acordos financeiros |
| `ContractActivity`, `ContractEvents` | chamadas e eventos de contratos |

Um filtro é criado a partir do nome de um campo:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

Use `client.Torii.GetHealthAsync()` para uma verificação que não precisa de credenciais.

## Enviar e confirmar {#submit-and-confirm}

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

`FeePaymentIntent.Authority` indica que a conta que assina paga a taxa. Os limites vazios são um rascunho. `QuoteAndSignAsync` pede ao Torii a taxa exata desta carga útil, coloca nela os limites retornados e assina. A rede nunca cobra mais do que os limites assinados.

`SubmitAndWaitAsync` consulta o status periodicamente até que a transação esteja `Applied`. Por padrão, a consulta ocorre uma vez por segundo durante 30 segundos. Salve o hash antes de enviar, para que você possa verificar o resultado após um timeout:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` executa as três etapas em uma única chamada. Uma transação expira 100 segundos após a criação, a menos que você chame `SetTimeToLiveMilliseconds`.

O construtor de transações tem métodos tipados para estas ações:

- transferir um ativo, um domínio, uma definição de ativo ou um NFT
- cunhar e queimar um ativo
- definir e remover metadados em contas, domínios, definições de ativo, ativos, NFTs e gatilhos
- executar um gatilho e alterar suas repetições
- chamar um contrato inteligente, com `AddContractCall`
- cancelar um bloqueio de ativo, alterar um voto de governança aberto e gerenciar ordens de replicação do SoraFS

Ele não tem um método tipado para registrar um domínio, uma conta ou uma definição de ativo. Para isso, use a [CLI](/pt/get-started/operate-iroha-via-cli.md) ou outro SDK.

## Receber eventos em tempo real {#stream-events}

::: warning
O stream é apenas em tempo real. Ele não reproduz eventos que ocorreram antes da sua abertura; portanto, abra-o antes de enviar e leia o status ou o histórico de transações após uma reconexão. Um evento informa o que um nó viu; use `SubmitAndWaitAsync` para decidir se um pagamento foi bem-sucedido.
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

`StreamEventsAsync` retorna todos os tipos de evento, e `StreamProofEventsAsync` retorna eventos de verificação de provas.

## Tratar erros {#handle-errors}

| Exceção | Significado |
| --- | --- |
| `ToriiApiException` | O Torii rejeitou a requisição. Leia `StatusCode`, `Code`, `Message` e `RejectCode`. |
| `ListQueryException`, `FilterSyntaxException` | A consulta é inválida. O SDK não a enviou. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | O SDK e o nó vêm de revisões diferentes. |
| `ToriiStreamException` | O stream de eventos terminou com um erro. |
| `InvalidOperationException` em uma espera | A transação terminou como `Rejected` ou `Expired`. |
| `TimeoutException` em uma espera | O resultado é desconhecido. Verifique o hash; não envie uma nova transação. |

## Executar o exemplo {#run-the-sample}

O repositório contém um exemplo de console. Ele lê dados do nó e, em seguida, cota e assina uma transferência, mas não a envia:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` mostra como resgatar notas confidenciais.

## Outros recursos {#other-features}

O SDK também abrange taxas patrocinadas, propostas multisig, chamadas de contrato e leituras de contrato sem transação, as coleções e os streams do explorador, aliases, o faucet da rede de testes, a Sora VPN, a reputação do SoraFS e a transferência óptica por QR.

O suporte ao [Kaigi](/pt/guide/tutorials/kaigi.md) se limita a registros de chamadas, depósitos e resgates por uso. O SDK para C# não criptografa nem descriptografa o áudio e o vídeo das chamadas.

Consulte o [README do SDK para C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) para ver a API de cada módulo.
