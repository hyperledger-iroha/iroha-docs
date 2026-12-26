# Foreign Function Interfaces (FFI)

The Swift, Kotlin, Java and .NET SDKs call Iroha's Rust code through one native
library, `connect_norito_bridge`. This page explains what the library does, how
each SDK loads it, and how to call it from your own C-compatible code.

Most applications never call the library directly. Use an
[SDK](/guide/tutorials/index.md) when one exists for your language.

## Why FFI

A foreign function interface (FFI) lets code in one language call code in
another. Iroha uses it so that every SDK runs the same Rust implementation of
the operations where a small difference would be a security problem:

- checking account addresses, domain names and other names
- encoding instructions and signing transactions
- creating and checking zero-knowledge proofs for private transfers and private
  Kaigi calls
- running the Kagemusha offline wallet

An SDK that cannot load the library reports an error for these operations. It
does not fall back to a different implementation.

## How Each SDK Loads Native Code

| SDK                     | Native library          | How it is loaded                                                                                              |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift                   | `connect_norito_bridge` | Static `NoritoBridge.xcframework`, linked by Swift Package Manager                                            |
| Kotlin and Java         | `connect_norito_bridge` | JNI. Android packages include it; host JVM tests read the directory in `IROHA_NATIVE_LIBRARY_PATH`            |
| C# / .NET               | `connect_norito_bridge` | P/Invoke. The NuGet package holds builds for `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` and `win-x64` |
| JavaScript / TypeScript | `iroha_js_host`         | Node.js addon built with `npm run build:native`; browser entry points do not use it                           |
| Python                  | `iroha_native._crypto`  | Python extension module in the separate `iroha-native` wheel                                                  |
| Rust                    | None                    | Applications use the Rust crates directly                                                                     |

The JavaScript and Python libraries are separate Rust crates. The rest of this
page covers `connect_norito_bridge`.

## Build the Bridge

Build it from the same source revision as the SDK and the node:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

The build produces a dynamic library, a static library and a Rust library. The C
declarations are in
[`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h).
For Apple platforms, use
[`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh),
which packages the library for Swift Package Manager.

## Check the Version First

The library and its header share one ABI (application binary interface) version.
Compare them before any other call, and stop if they differ:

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

The version in this revision is `34`. The number alone does not prove that a
function is present, so a program that loads the library at run time must also
look up each function that it needs.

## Calling Rules

The C functions follow the same pattern:

- **Return value.** `0` means success. A negative number is an error code. The
  header names the codes and describes any function that differs.
- **Input.** Pass a pointer and a length. Strings are UTF-8 and do not need a
  terminating zero byte.
- **Output.** Pass the address of a pointer and the address of a length. On
  success, the library allocates a buffer and fills in both.
- **Ownership.** You own a returned buffer and must release it with
  `connect_norito_free`. Do not use the C `free` function.
- **Private data.** Release buffers from the `iroha_privacy_*` functions with
  `iroha_privacy_free_buffer`, which also erases the memory.

::: warning

The library cannot check that a pointer is valid. A wrong length, a buffer used
after release or an output that overlaps an input is undefined behaviour.

:::

## Example

This function checks an account address for one network and reads its 50-byte
account ID:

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

The fourth argument says that `network` is the expected chain discriminant. If
the address is wrong, the function returns `-200` and `error` holds a JSON
description. See [I105 account addresses](./i105.md) for the format.

## Common Functions

| Task                                                   | Function                                                                        |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Read or write an account address                       | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| Check a public key before deriving an account from it  | `connect_norito_account_public_key_admit_v1`                                    |
| Check a `domain.dataspace` name                        | `connect_norito_domain_id_validate_v1`                                          |
| Check a name                                           | `connect_norito_name_validate_v1`                                               |
| Sign an encoded transaction payload                    | `connect_norito_sign_transaction_payload_v1`                                    |
| Show a signed transaction as JSON                      | `connect_norito_decode_signed_transaction_json_v1`                              |
| Convert one instruction between the two Norito layouts | `connect_norito_transcode_instruction_v1`                                       |

Functions that depend on the [Norito layout](./norito.md) take it as an
argument: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) or
`CONNECT_NORITO_LAYOUT_DENSE` (`1`). The library never guesses the layout from
the bytes.

The header also declares functions for retail fees, committed transaction
checks, private settlements, Kaigi, Parliament ballots, SoraFS and the Kagemusha
wallet. The
[bridge README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md)
describes their security rules.
