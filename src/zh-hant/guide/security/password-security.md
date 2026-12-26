---
translation_locale: zh-hant
translation_source: /guide/security/password-security.md
translation_source_hash: 093be5b91700b9a6f85b45dc873c8c29d90397d5c9e3c842a77bfb03e97b37da
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# 密碼安全性 {#password-security}

密碼可以保護維運主控台、機密資訊儲存區、備份與本機金鑰檔案。密碼只是其中一項控制措施，應與安全的金鑰保管、存取控制，以及可用時的多因素驗證搭配使用。

## 使用個別產生的唯一密碼 {#use-unique-generated-passwords}

- 為每個帳戶與環境產生不同的密碼。
- 使用密碼管理工具建立並儲存長的隨機密碼。
- 只有在各單字都是從足夠大的清單中隨機選出時，才使用多字組成的通行片語。
- 密碼中不要包含姓名、日期、地址、引文、鍵盤排列樣式與重複使用的片段。
- 當服務支援時，使用由服務產生的權杖或密碼學金鑰，而不要使用人工輸入的密碼。

長度與不可預測性比裝飾性的字元替換更重要。在可預測的單字中加入一個符號，並不會讓結果變得安全。

## 保護使用密碼的帳戶 {#protect-password-based-accounts}

- 在可用的地方啟用能抵禦網路釣魚的多因素驗證。
- 對重複的身分驗證失敗套用速率限制、鎖定政策與警示。
- 只透過經過身分驗證且加密的管道傳送密碼。
- 不要讓密碼與復原碼出現在日誌、命令列、原始碼儲存庫、設定檔、工單與聊天中。
- 儲存伺服器端的密碼驗證資料時，使用加鹽且需要大量記憶體的密碼雜湊函式，並採用適合該部署的參數。

## 儲存、復原與替換 {#storage-recovery-and-replacement}

- 使用經過稽核的密碼管理工具，並備有經過測試的加密備份。
- 將復原碼與其所復原的裝置分開存放。對於復原資料，受到保護的離線紙本副本可能是合適的做法。
- 限制對密碼管理工具匯出檔與備份媒體的存取。
- 在懷疑密碼外洩、發現未經授權的重複使用，或發生政策要求更換的情況後，更換密碼。
- 在正式環境上線之前，測試帳戶復原程序。

::: warning

用來解鎖私鑰的密碼，無法讓該金鑰已外洩的副本變得安全。如果懷疑私鑰外洩，請遵循該部署的金鑰更換或撤銷程序。

:::

請參閱[維運安全](./operational-security.md)與[儲存密碼學金鑰](./storing-cryptographic-keys.md)。
