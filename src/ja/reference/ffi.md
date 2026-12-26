---
translation_locale: ja
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# 外部関数インターフェース（FFI） {#foreign-function-interfaces-ffi}

Swift、Kotlin、Java、.NET の SDK は、1 つのネイティブライブラリ `connect_norito_bridge` を通じて Iroha の Rust コードを呼び出します。このページでは、ライブラリの役割、各 SDK がライブラリを読み込む方法、および C 互換の独自コードから呼び出す方法を説明します。

ほとんどのアプリケーションは、ライブラリを直接呼び出しません。使用する言語の [SDK](/ja/guide/tutorials/index.md) がある場合は、それを使用してください。

## FFI を使用する理由 {#why-ffi}

外部関数インターフェース（FFI）を使うと、ある言語のコードから別の言語のコードを呼び出せます。Iroha では、わずかな違いがセキュリティ上の問題になる操作について、すべての SDK で同じ Rust 実装を実行するために使用しています：

- アカウントアドレス、ドメイン名、その他の名前の検査
- 命令のエンコードとトランザクションの署名
- プライベートな移転とプライベートな Kaigi 通話のためのゼロ知識証明の作成と検査
- Kagemusha オフラインウォレットの実行

ライブラリを読み込めない SDK は、これらの操作でエラーを報告します。別の実装にフォールバックすることはありません。

## 各 SDK によるネイティブコードの読み込み {#how-each-sdk-loads-native-code}

| SDK | ネイティブライブラリ | 読み込み方法 |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | Swift Package Manager がリンクする静的な `NoritoBridge.xcframework` |
| Kotlin と Java | `connect_norito_bridge` | JNI。Android パッケージに含まれています。ホスト JVM のテストでは、`IROHA_NATIVE_LIBRARY_PATH` のディレクトリから読み取ります。 |
| C# / .NET | `connect_norito_bridge` | P/Invoke。NuGet パッケージに、`linux-x64`、`linux-arm64`、`osx-x64`、`osx-arm64`、`win-x64` 用のビルドが含まれています。 |
| JavaScript / TypeScript | `iroha_js_host` | `npm run build:native` でビルドする Node.js アドオン。ブラウザー用のエントリーポイントでは使用しません。 |
| Python | `iroha_native._crypto` | 別の `iroha-native` ホイールに含まれる Python 拡張モジュール |
| Rust | なし | アプリケーションが Rust クレートを直接使用する |

JavaScript と Python のライブラリは、別の Rust クレートです。以降では `connect_norito_bridge` について説明します。

## ブリッジをビルドする {#build-the-bridge}

SDK およびノードと同じソースリビジョンからビルドしてください：

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

ビルドによって、動的ライブラリ、静的ライブラリ、Rust ライブラリが生成されます。C の宣言は [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h) にあります。Apple プラットフォームでは、Swift Package Manager 用にライブラリをパッケージ化する [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh) を使用してください。

## 最初にバージョンを確認する {#check-the-version-first}

ライブラリとそのヘッダーは、1 つの ABI（アプリケーションバイナリインターフェース）バージョンを共有します。他の呼び出しを行う前に両者を比較し、異なる場合は停止してください：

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

このリビジョンのバージョンは `34` です。番号だけでは関数が存在することの証明にならないため、実行時にライブラリを読み込むプログラムは、必要な各関数も検索する必要があります。

## 呼び出しのルール {#calling-rules}

C 関数は、すべて同じパターンに従います：

- **戻り値。** `0` は成功を意味します。負の数はエラーコードです。コードの名前と、パターンが異なる関数の説明は、ヘッダーに記載されています。
- **入力。** ポインターと長さを渡します。文字列は UTF-8 で、終端のゼロバイトは必要ありません。
- **出力。** ポインターのアドレスと長さのアドレスを渡します。成功すると、ライブラリがバッファーを割り当て、両方に値を設定します。
- **所有権。** 返されたバッファーは呼び出し側が所有し、`connect_norito_free` で解放する必要があります。C の `free` 関数は使用しないでください。
- **非公開データ。** `iroha_privacy_*` 関数から返されたバッファーは、`iroha_privacy_free_buffer` で解放してください。この関数はメモリの消去も行います。

::: warning

ライブラリは、ポインターが有効であることを検査できません。誤った長さ、解放後のバッファーの使用、入力と重なる出力は、未定義の動作になります。

:::

## 例 {#example}

この関数は、1 つのネットワークのアカウントアドレスを検査し、50 バイトのアカウント ID を読み取ります：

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

4 番目の引数は、`network` が期待されるチェーン識別値であることを示します。アドレスが誤っている場合、関数は `-200` を返し、`error` に JSON 形式の説明が格納されます。形式については [I105 アカウントアドレス](./i105.md)を参照してください。

## 一般的な関数 {#common-functions}

| タスク | 関数 |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| アカウントアドレスの読み取りまたは書き込み | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| アカウントを導出する前の公開鍵の検査 | `connect_norito_account_public_key_admit_v1` |
| `domain.dataspace` 形式の名前の検査 | `connect_norito_domain_id_validate_v1` |
| 名前の検査 | `connect_norito_name_validate_v1` |
| エンコード済みトランザクションペイロードへの署名 | `connect_norito_sign_transaction_payload_v1` |
| 署名済みトランザクションの JSON 表示 | `connect_norito_decode_signed_transaction_json_v1` |
| 2 つの Norito レイアウト間での 1 つの命令の変換 | `connect_norito_transcode_instruction_v1` |

[Norito レイアウト](./norito.md)に依存する関数は、レイアウトを引数として受け取ります。値は `CONNECT_NORITO_LAYOUT_CURRENT`（`0`）または `CONNECT_NORITO_LAYOUT_DENSE`（`1`）です。ライブラリがバイト列からレイアウトを推測することはありません。

ヘッダーでは、小口取引の手数料、コミット済みトランザクションの検査、プライベート決済、Kaigi、議会の投票、SoraFS、Kagemusha ウォレットの関数も宣言されています。これらのセキュリティルールについては、[ブリッジの README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) を参照してください。
