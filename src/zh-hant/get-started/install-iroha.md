---
translation_locale: zh-hant
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# 安裝 Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

本頁面涵蓋了使用上游 `hyperledger-iroha/iroha` 工作空間的 Iroha 3 工具鏈和二進位制器的當前安裝工作流.

若要直接安裝在主機上，請依照下方的 Rust 步驟操作。若要透過 Docker 執行四個驗證節點，請先參閱[啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md)。

## 1.先決條件 {#_1-prerequisites}

首先安裝這些:

- [rustup](https://www.rust-lang.org/tools/install),因此固定的 `rust-toolchain.toml`工具鏈 (`1.99.1`) 已自動安裝
- `git`
- 選項: Docker 和 Docker Compose 用於當地的多個對等節點快速啟動

## 2. 克隆工作場所 {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### 選用的 Nix 開發環境 {#optional-nix-development-shell}

如果使用 Nix，請從儲存庫根目錄啟動開發環境。Fenix 提供的 Rust 穩定版可能與 `rust-toolchain.toml` 指定的版本不同。這個指令不會修改 `flake.lock`，因此未鎖定的相依項目可能在每次執行時改變。

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

要新增工具，請在 [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) 中找到 `devShells.default`。在 `nativeBuildInputs` 清單內，緊接著 `pkg-config` 另起一行寫入 `jq`。執行 `exit`，重新進入開發環境，再用 `jq --version` 檢查版本。

## 3. 建立工作場所 {#_3-build-the-workspace}

建立一切:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

為了一個較小的操作員集中構建,只編譯主要二進位制:

[建立從源頭](/zh-hant/reference/binaries.md#build-from-source)

由此產生的二進位制字元是以 `target/debug/`或 `target/release/`編寫.

## 4. 檢查安裝的工具 {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

您通常使用的四個二進位制是:

- `iroha3d`用於標準的對等節點守護程式
- `iroha3d_taira` 對於規範 Taira 驗證器啟動器
- `iroha` 對於 CLI 訪問 Torii 和運營商端點
- `kagami` 對於金鑰,創世表和區域網配置檔案

## 5.可選的區域網和 Docker 路徑 {#_5-optional-localnet-and-docker-path}

目前源支援的本地網路流是由 Kagami 生成的.它編寫了對等節點配置,創世構件,客戶端配置,輔助指令碼以及與檢查出來的程式碼匹配的可選組合檔案:

- `kagami localnet up`：建立由 Kagami 啟動並監督的受管理本機網路
- `kagami localnet generate`：產生原生的本機對等節點指令碼
- `kagami docker`為 Docker Compose 從區域網目錄中生成

繼續使用 [啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md).
