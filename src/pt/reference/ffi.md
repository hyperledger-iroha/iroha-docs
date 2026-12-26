---
translation_locale: pt
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Interfaces de funções externas (FFI) {#foreign-function-interfaces-ffi}

Os SDKs para Swift, Kotlin, Java e .NET chamam o código Rust do Iroha por meio de uma única biblioteca nativa, `connect_norito_bridge`. Esta página explica o que a biblioteca faz, como cada SDK a carrega e como chamá-la a partir do seu próprio código compatível com C.

A maioria das aplicações nunca chama a biblioteca diretamente. Use um [SDK](/pt/guide/tutorials/index.md) quando houver um para a sua linguagem.

## Por que usar FFI {#why-ffi}

Uma interface de função estrangeira (FFI) permite que o código em uma linguagem chame código em outra. O Iroha a usa para que todos os SDKs executem a mesma implementação em Rust das operações em que uma pequena diferença seria um problema de segurança:

- verificar endereços de conta, nomes de domínio e outros nomes
- codificar instruções e assinar transações
- criar e verificar provas de conhecimento zero para transferências privadas e chamadas privadas do Kaigi
- executar a carteira offline Kagemusha

Um SDK que não consegue carregar a biblioteca informa um erro para essas operações. Ele não recorre a uma implementação diferente.

## Como cada SDK carrega o código nativo {#how-each-sdk-loads-native-code}

| SDK | Biblioteca nativa | Como é carregada |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | `NoritoBridge.xcframework` estático, vinculado pelo Swift Package Manager |
| Kotlin e Java | `connect_norito_bridge` | JNI. Os pacotes Android a incluem; os testes na JVM do host leem o diretório em `IROHA_NATIVE_LIBRARY_PATH` |
| C# / .NET | `connect_norito_bridge` | P/Invoke. O pacote NuGet contém compilações para `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` e `win-x64` |
| JavaScript / TypeScript | `iroha_js_host` | Addon do Node.js compilado com `npm run build:native`; os pontos de entrada para navegador não o usam |
| Python | `iroha_native._crypto` | Módulo de extensão Python no wheel separado `iroha-native` |
| Rust | Nenhuma | As aplicações usam os crates Rust diretamente |

As bibliotecas de JavaScript e Python são crates Rust separados. O restante desta página aborda `connect_norito_bridge`.

## Compilar a ponte {#build-the-bridge}

Compile-a a partir da mesma revisão do código-fonte que o SDK e o nó:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

A compilação produz uma biblioteca dinâmica, uma biblioteca estática e uma biblioteca Rust. As declarações C estão em [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h). Para plataformas Apple, use [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh), que empacota a biblioteca para o Swift Package Manager.

## Verificar primeiro a versão {#check-the-version-first}

A biblioteca e o cabeçalho dela compartilham uma versão de ABI (interface binária de aplicação). Compare-as antes de qualquer outra chamada e pare se forem diferentes:

```c
#include <stdio.h>
#include "connect_norito_bridge.h"

int main(void) {
    if (connect_norito_bridge_abi_version() != CONNECT_NORITO_BRIDGE_ABI_VERSION) {
        fprintf(stderr, "bridge and header do not match\n");
        return 1;
    }
    return 0;
}
```

A versão nesta revisão é `34`. O número, por si só, não prova que uma função está presente; portanto, um programa que carrega a biblioteca em tempo de execução também deve procurar cada função de que precisa.

## Regras de chamada {#calling-rules}

As funções C seguem o mesmo padrão:

- **Valor de retorno.** `0` significa sucesso. Um número negativo é um código de erro. O cabeçalho indica os códigos e descreve qualquer função que seja diferente.
- **Entrada.** Passe um ponteiro e um comprimento. As strings são UTF-8 e não precisam de um byte zero de terminação.
- **Saída.** Passe o endereço de um ponteiro e o endereço de um comprimento. Em caso de sucesso, a biblioteca aloca um buffer e preenche ambos.
- **Propriedade.** Um buffer retornado pertence a você e deve ser liberado com `connect_norito_free`. Não use a função `free` do C.
- **Dados privados.** Libere os buffers das funções `iroha_privacy_*` com `iroha_privacy_free_buffer`, que também apaga a memória.

::: warning

A biblioteca não consegue verificar se um ponteiro é válido. Um comprimento errado, um buffer usado após a liberação ou uma saída que se sobrepõe a uma entrada causa comportamento indefinido.

:::

## Exemplo {#example}

Esta função verifica um endereço de conta para uma rede e lê o ID de conta de 50 bytes dele:

```c
#include <stdint.h>
#include <string.h>
#include "connect_norito_bridge.h"

int read_account_id(const char *address, uint16_t network, uint8_t account_id[50]) {
    uint8_t *canonical = NULL, *error = NULL;
    unsigned long canonical_len = 0, error_len = 0;
    uint16_t prefix = 0;

    int32_t status = connect_norito_account_address_parse(
        address, strlen(address), network, 1,
        &canonical, &canonical_len, &prefix, &error, &error_len);

    int ok = status == 0 && canonical_len == 50;
    if (ok) {
        memcpy(account_id, canonical, 50);
    }
    connect_norito_free(canonical);
    connect_norito_free(error);
    return ok ? 0 : -1;
}
```

O quarto argumento indica que `network` é o discriminante de cadeia esperado. Se o endereço estiver errado, a função retorna `-200`, e `error` contém uma descrição JSON. Consulte [Endereços de conta I105](./i105.md) para ver o formato.

## Funções comuns {#common-functions}

| Tarefa | Função |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Ler ou escrever um endereço de conta | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| Verificar uma chave pública antes de derivar dela uma conta | `connect_norito_account_public_key_admit_v1` |
| Verificar um nome `domain.dataspace` | `connect_norito_domain_id_validate_v1` |
| Verificar um nome | `connect_norito_name_validate_v1` |
| Assinar uma carga útil de transação codificada | `connect_norito_sign_transaction_payload_v1` |
| Mostrar uma transação assinada como JSON | `connect_norito_decode_signed_transaction_json_v1` |
| Converter uma instrução entre os dois layouts Norito | `connect_norito_transcode_instruction_v1` |

As funções que dependem do [layout Norito](./norito.md) o recebem como argumento: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) ou `CONNECT_NORITO_LAYOUT_DENSE` (`1`). A biblioteca nunca deduz o layout a partir dos bytes.

O cabeçalho também declara funções para taxas de varejo, verificações de transações confirmadas, liquidações privadas, Kaigi, votos do Parlamento, SoraFS e a carteira Kagemusha. O [README da ponte](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) descreve as regras de segurança delas.
