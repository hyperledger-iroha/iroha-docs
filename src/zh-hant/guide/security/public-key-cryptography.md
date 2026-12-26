---
translation_locale: zh-hant
translation_source: /guide/security/public-key-cryptography.md
translation_source_hash: c1cb678143fd2ccb8acb38549dfa34d3f09156bc99a11ee41dffef10849f585b
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# 公開金鑰密碼學 {#public-key-cryptography}

公開金鑰密碼學使用一組相關聯的公鑰與私鑰。公鑰可以分享，私鑰則必須始終由授權主體掌控。其安全性取決於使用受支援的演算法、以安全的隨機性產生金鑰，以及保護私鑰。

## 數位簽章 {#digital-signatures}

簽署者使用私鑰建立數位簽章。驗證方則使用對應的公鑰檢查該簽章。

有效的簽章顯示已簽署的位元組未遭變更，且私鑰持有者已核准這些位元組。簽章本身並不能識別個人身分。身分取決於公鑰或帳戶控制者的註冊與治理方式。

簽章可證明完整性與授權，但不會加密已簽署的內容。

Iroha 支援多種簽章演算法，包括 Ed25519、secp256k1 與 ML-DSA-65。ML-DSA-65 的設計目的是抵抗量子電腦的攻擊。每個網路自行決定其帳戶可以使用哪些演算法。請參閱[演算法](./generating-cryptographic-keys.md#algorithms)。

## 公開金鑰加密 {#public-key-encryption}

有些公開金鑰機制會以接收者的公鑰加密資料，接收者再使用對應的私鑰解密該資料。加密與簽章是各自獨立的操作，可以使用不同的金鑰或演算法。

Iroha 的交易簽署不會讓公開的帳本資料變成機密。酬載內容必須保密時，請使用該部署核准的機密性機制。

## 用戶端的金鑰 {#keys-on-the-client-side}

每筆交易都必須符合所設定的帳戶控制者政策。簡單的帳戶可以使用一把簽署金鑰，受治理的帳戶則可以使用較複雜的控制者政策。

用戶端軟體必須保護私鑰與其他控制者資料。純文字的用戶端設定只適用於本機開發與受控測試。正式環境的整合應使用機密資訊管理服務、硬體支援的金鑰儲存、隔離的簽署服務，或其他經過稽核的簽署邊界。

不同的環境與用途應使用不同的金鑰。重複使用同一把金鑰會使這些用途產生關聯，並擴大外洩時的影響。

請參閱[產生密碼學金鑰](./generating-cryptographic-keys.md)、[儲存密碼學金鑰](./storing-cryptographic-keys.md)與[維運安全](./operational-security.md)。
