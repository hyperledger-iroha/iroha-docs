---
translation_locale: zh-hant
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 安裝 Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

本頁說明如何使用上游的 `hyperledger-iroha/iroha` 工作區，安裝 Iroha 3 工具鏈與二進位檔的目前流程。

若要直接安裝在主機上，請依照下方的 Rust 步驟操作。若要透過 Docker 執行四個驗證節點，請先參閱[啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md#docker-kit)。

## 1. 先決條件 {#_1-prerequisites}

請先安裝以下項目：

- [rustup](https://www.rust-lang.org/tools/install)，用於自動安裝 `rust-toolchain.toml` 中固定的工具鏈（`1.99.1`）
- `git`
- 選用：在 Linux 上安裝 Docker 與 Compose v2，以使用容器化的本機網路
- 選用：Python 3.11 或更新版本以及 [ripgrep](https://github.com/BurntSushi/ripgrep)，用於貢獻者檢查

## 2. 複製工作區 {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

在簽出目錄中執行 `make doctor`，即可列出所有缺少的項目，以及安裝各項目的命令。

### 選用的 Nix 開發環境 {#optional-nix-development-shell}

如果使用 Nix，請從儲存庫根目錄啟動開發環境。Fenix 提供的 Rust 穩定版可能與 `rust-toolchain.toml` 指定的版本不同。這個指令不會修改 `flake.lock`，因此未鎖定的相依項目可能在每次執行時改變。

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

要新增工具，請在 [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281) 中找到 `devShells.default`。在 `nativeBuildInputs` 清單內，緊接著 `pkg-config` 另起一行寫入 `jq`。執行 `exit`，重新進入開發環境，再用 `jq --version` 檢查版本。

## 3. 建置工作區 {#_3-build-the-workspace}

一併建置常駐程式、命令列用戶端與網路工具，然後將它們加入 `PATH`：

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` 會啟動並檢查與其位於同一目錄的 `iroha3d`，因此兩者應從同一個簽出目錄建置。

若要處理合約套件，還需建置 Kotodama 工具：

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

若要取得最佳化的二進位檔，請加上 `--release`，並改用 `target/release`：

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

產生的二進位檔會寫入 `target/debug/` 或 `target/release/`。

`cargo build --workspace` 會編譯所有 crate，大約需要 20 分鐘。只有在開發 Iroha 本身時才需要執行。

## 4. 驗證已安裝的工具 {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
iroha tools version
```

通常會使用的二進位檔如下：

| 二進位檔 | 用途 |
| --- | --- |
| `iroha3d` | 執行對等節點 |
| `iroha3d_taira` | 以固定的網路配置執行 Taira 驗證節點 |
| `iroha` | 讀取帳本、送出交易，以及查詢維運端點 |
| `kagami` | 啟動本機網路、部署合約，以及建立金鑰與創世區塊 |
| `musubi` | 建置、測試、部署及呼叫 Kotodama 合約套件 |
| `koto` | 檢查、編譯、測試及格式化獨立的 Kotodama 原始檔 |

## 5. 選用的本機網路與 Docker 途徑 {#_5-optional-localnet-and-docker-path}

Kagami 會建立與簽出程式碼相符的本機網路：

- `kagami localnet up` 會為您啟動並管理一個四驗證節點網路
- `kagami localnet generate` 會將對等節點設定檔、已簽署的創世區塊、用戶端設定檔，以及啟動與停止指令碼寫入您選擇的目錄
- `kagami docker` 會為產生的目錄寫入 Docker Compose 檔案

接著請繼續閱讀[啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md)。
