---
translation_locale: zh-hant
translation_source: /guide/security/index.md
translation_source_hash: d9790d9ca7ea3e55f26c523da8e16d05977fe5effd9496d3368788f498d42fd4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 安全性 {#security}

保護 Iroha 部署的方式，應與保護任何處理敏感資料與價值的系統相同。請保護簽署金鑰、網路存取、節點維運、監控與事故應變。帳本並不會免除這些控制措施的必要性。

## 導覽 {#navigation}

在本節中，您可以了解保護 Iroha 網路的各個層面。若要了解更多資訊，請選擇下列其中一個主題：

- [安全原則](./security-principles.md)：

  保護資料與降低外洩風險的核心原則。

- [虛擬私人網路](./vpn.md)：

  如何在私有部署或聯盟部署中，使用 VPN 限制點對點連線、Torii 與維運人員的存取。

- [維運安全](./operational-security.md)：

  針對存取、監控、事故應變與維運人員工作站的日常控制措施。

- [詐欺監控](./fraud-monitoring.md)：

  如何使用帳本事件、查詢、權限與維運訊號來偵測可疑活動，並保存回應的佐證資料。

- [密碼安全性](./password-security.md)：

  密碼熵、強式密碼的建立方式，以及常見的失敗模式。

- [公開金鑰密碼學](./public-key-cryptography.md)：

  公開金鑰加密、簽章與經過身分驗證的通訊。

  - [產生密碼學金鑰](./generating-cryptographic-keys.md)：

    使用 `kagami` 產生受支援的密碼學金鑰。

  - [儲存密碼學金鑰](./storing-cryptographic-keys.md)：

    使用適合該部署的分層控制措施儲存密碼學金鑰。
