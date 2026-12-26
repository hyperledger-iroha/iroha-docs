---
translation_locale: zh-hant
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 外部函式介面（FFI） {#foreign-function-interfaces-ffi}

Swift、Kotlin、Java 與 .NET SDK 透過單一原生程式庫 `connect_norito_bridge` 呼叫 Iroha 的 Rust 程式碼。本頁說明該程式庫的用途、各 SDK 如何載入它，以及如何從您自己的 C 相容程式碼呼叫它。

大多數應用程式從不直接呼叫該程式庫。如果您使用的語言已有 [SDK](/zh-hant/guide/tutorials/index.md)，應優先採用。

## 為何使用 FFI {#why-ffi}

外部函式介面（FFI）讓一種語言的程式碼可以呼叫另一種語言的程式碼。Iroha 使用它，讓每個 SDK 對於細微差異就會造成安全問題的操作，都執行相同的 Rust 實作：

- 檢查帳戶位址、網域名稱與其他名稱
- 編碼指令與簽署交易
- 為隱私移轉與私密 Kaigi 通話建立及檢查零知識證明
- 執行 Kagemusha 離線錢包

無法載入該程式庫的 SDK 會針對這些操作回報錯誤，而不會退而使用不同的實作。

## 各 SDK 如何載入原生程式碼 {#how-each-sdk-loads-native-code}

| SDK | 原生程式庫 | 載入方式 |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | 靜態的 `NoritoBridge.xcframework`，由 Swift Package Manager 連結 |
| Kotlin 與 Java | `connect_norito_bridge` | JNI。Android 套件已包含該程式庫；主機 JVM 測試會讀取 `IROHA_NATIVE_LIBRARY_PATH` 中的目錄 |
| C# / .NET | `connect_norito_bridge` | P/Invoke。NuGet 套件包含適用於 `linux-x64`、`linux-arm64`、`osx-x64`、`osx-arm64` 與 `win-x64` 的建置版本 |
| JavaScript / TypeScript | `iroha_js_host` | 以 `npm run build:native` 建置的 Node.js 附加元件；瀏覽器進入點不使用它 |
| Python | `iroha_native._crypto` | 獨立的 `iroha-native` wheel 中的 Python 擴充模組 |
| Rust | 無 | 應用程式直接使用 Rust crates |

JavaScript 與 Python 程式庫是各自獨立的 Rust crates。本頁其餘部分說明 `connect_norito_bridge`。

## 建置橋接程式庫 {#build-the-bridge}

以與 SDK 及節點相同的原始碼修訂版建置：

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

建置會產生動態程式庫、靜態程式庫與 Rust 程式庫。C 宣告位於 [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h)。若為 Apple 平台，請使用 [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh)，它會將程式庫封裝供 Swift Package Manager 使用。

## 先檢查版本 {#check-the-version-first}

程式庫及其標頭檔共用一個 ABI（應用程式二進位介面）版本。在進行任何其他呼叫之前，先比較兩者的版本，若不相同則停止：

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

此修訂版中的版本為 `34`。單憑這個數字並不能證明某個函式存在，因此在執行時載入程式庫的程式，還必須查找其所需的每個函式。

## 呼叫規則 {#calling-rules}

C 函式遵循相同的模式：

- **回傳值**：`0` 表示成功。負數是錯誤代碼。標頭檔會列出各錯誤代碼的名稱，並說明任何做法不同的函式。
- **輸入**：傳入指標與長度。字串採用 UTF-8，且不需要結尾的零位元組。
- **輸出**：傳入一個指標的位址與一個長度的位址。成功時，程式庫會配置緩衝區並填入這兩個值。
- **擁有權**：回傳的緩衝區由您擁有，必須以 `connect_norito_free` 釋放。不要使用 C 的 `free` 函式。
- **私密資料**：`iroha_privacy_*` 函式所產生的緩衝區，應以 `iroha_privacy_free_buffer` 釋放，該函式也會抹除記憶體內容。

::: warning

程式庫無法檢查指標是否有效。長度錯誤、在釋放後使用緩衝區，或輸出與輸入重疊，都屬於未定義行為。

:::

## 範例 {#example}

此函式會檢查某個網路的帳戶位址，並讀取其 50 位元組的帳戶 ID：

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

第四個引數表示 `network` 是預期的鏈判別值。如果位址錯誤，函式會回傳 `-200`，而 `error` 會包含 JSON 描述。格式請參閱 [I105 帳戶位址](./i105.md)。

## 常用函式 {#common-functions}

| 工作 | 函式 |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| 讀取或寫入帳戶位址 | `connect_norito_account_address_parse`、`connect_norito_account_address_render` |
| 從公鑰衍生帳戶之前先檢查該公鑰 | `connect_norito_account_public_key_admit_v1` |
| 檢查 `domain.dataspace` 名稱 | `connect_norito_domain_id_validate_v1` |
| 檢查名稱 | `connect_norito_name_validate_v1` |
| 簽署已編碼的交易酬載 | `connect_norito_sign_transaction_payload_v1` |
| 以 JSON 顯示已簽署的交易 | `connect_norito_decode_signed_transaction_json_v1` |
| 在兩種 Norito 配置之間轉換單一指令 | `connect_norito_transcode_instruction_v1` |

取決於 [Norito 配置](./norito.md)的函式會以引數接收配置：`CONNECT_NORITO_LAYOUT_CURRENT`（`0`）或 `CONNECT_NORITO_LAYOUT_DENSE`（`1`）。程式庫絕不會從位元組猜測配置。

標頭檔也宣告了用於零售費用、已提交交易檢查、隱私結算、Kaigi、議會選票、SoraFS 與 Kagemusha 錢包的函式。[橋接程式庫 README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) 說明其安全規則。
