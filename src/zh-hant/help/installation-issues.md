---
translation_locale: zh-hant
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 安裝問題疑難排解 {#troubleshooting-installation-issues}

本節提供 Iroha 3 安裝的疑難排解提示。如果此處未說明您遇到的問題，請透過 [Telegram](https://t.me/hyperledgeriroha) 與我們聯絡。

## 快速檢查 {#quick-checks}

大多數安裝失敗來自下列四種原因之一：

- Rust 工具鏈的版本，比上游工作區所固定的版本舊
- `cargo` 或 `rustc` 解析至與 `rustup` 不同的安裝
- 缺少系統建置工具，例如 C 編譯器、`pkg-config` 或 CMake
- 變更原始碼修訂版之後，留有過時的已產生程式碼片段或本機建置構件

在 Iroha 簽出目錄中，先執行：

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

如果 `cargo metadata` 失敗，請先修正本機工具鏈，再執行 `pnpm refresh:iroha --source /path/to/iroha`，因為重新整理作業可能會叫用 Kagami 來產生目前的資料模型結構描述。

## Rust 工具鏈疑難排解 {#troubleshooting-rust-toolchain}

有時事情不會照計畫進行，特別是如果您的系統很久以前就安裝了 `rust`，卻一直沒有升級。Python 也可能出現類似的問題：XKCD 有一則著名的例子，說明這種情況可能是什麼樣子：

<div class="flex justify-center">

![Python 環境疑難排解漫畫](/img/install-troubles.png)

</div>

### 檢查 Rust 版本 {#check-rust-version}

工作區在 `rust-toolchain.toml` 中將 Rust 版本固定為 1.99.1。在 Iroha 原始碼目錄中執行下列命令，安裝並驗證此版本。

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

如果目前使用的是其他版本，請檢查 `RUSTUP_TOOLCHAIN` 的值和 `rustup override list` 的輸出。

## Python 工具鏈疑難排解 {#troubleshooting-python-toolchain}

在 [Python 用戶端設定](/zh-hant/guide/tutorials/python.md)期間使用 pip 安裝 Python Wheel 套件時，您可能會遇到類似 `iroha_python-*.whl is not a supported wheel on this platform` 的錯誤。

此錯誤表示該 wheel 不適用於您的系統，或 pip 版本過舊而無法辨識。請檢查您是否使用 Python 3.10 以上版本，以及該 wheel 是否針對您的作業系統與 CPU 類型建置。如果 wheel 是從另一台機器複製而來，請在這台機器上重新建置。

如果兩者都符合要求，請在目前啟用的虛擬環境中更新 `pip`。

```bash
python -m pip install --upgrade pip
```

如果問題仍然存在，請[與我們聯絡](/zh-hant/help/)並回報輸出內容。

```bash
python --version
python -m pip --version
```
