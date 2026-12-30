---
translation_locale: zh-hant
translation_source: /reference/binaries.md
translation_source_hash: c2ff6d525d800bb1629c709f2272a374e0a5fc79222479c0cf7c89c2a8fc5d72
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# 使用 Iroha 二進位程式 {#working-with-iroha-binaries}

Iroha 3 操作員的工作流程圍繞四個主要二進位制:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/irohad)用於執行一個對等節點守護程式
- `iroha3d_taira` 對於規範 Taira 驗證器啟動器
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli)用於 CLI 和操作員指令
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_kagami)用於金鑰,創世,區域網和個人資料

## 建立從源頭 {#build-from-source}

從上游工作空間的根源:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

在 `target/release/` 中,釋放二進製品可使用.

為了檢查指揮面:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## 直接從儲存庫中執行 {#run-directly-from-the-repository}

如果您不想在全球範圍內安裝任何東西,請使用 `cargo run`:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker 影象 {#docker-image}

請參閱 [啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md)，使用同一版本的執行檔，在 Docker 中建置並啟動四個驗證節點。

## 我應該使用哪個二進位程式？ {#which-binary-should-i-use}

- 使用 `iroha3d` 當您在公共 Taira 驗證器版本之外啟動或執行對等節點時.
- 使用 `iroha3d_taira --sora` 僅用於規範的 Taira 驗證器部署;它強制執行 Taira 的鏈,儲存和執行階段簽字元配置檔案.
- 在需要查詢帳本,提交交易或檢查運營商端點時使用 `iroha`.
- 使用 `kagami`當您需要金鑰,創世清單,個人資料捆綁或本地網資產時.
