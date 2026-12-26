---
translation_locale: zh-hant
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 疑難排解 {#troubleshooting}

如果您在使用 Iroha 時遇到問題，本節可提供協助。如果出現問題，請先[檢查金鑰](#check-the-keys)。如果沒有幫助，請查看各階段的疑難排解說明：

- [安裝問題](./installation-issues.md)
- [設定問題](./configuration-issues.md)
- [部署問題](./deployment-issues.md)
- [整合問題](./integration-issues.md)

如果此處未說明您遇到的問題，請透過 [Telegram](https://t.me/hyperledgeriroha) 與我們聯絡。

## 檢查金鑰 {#check-the-keys}

大多數問題是因金鑰不相符而產生。因此，我們建議遵循這項規則：**如果出現問題，請先檢查金鑰**。

簡單說明：對等節點的金鑰與受信任對等節點陣列中的金鑰不符時，所產生的錯誤訊息無法加以區分，因為這樣會洩露對等節點的公鑰。在調查更高層級的失敗之前，請先在每個對等節點上比較下列值：

- [`public_key`](/zh-hant/reference/peer-config/params.md#param-public-key) 與節點 `secrets/validator.key` 中的金鑰
- [`trusted_peers`](/zh-hant/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/zh-hant/reference/peer-config/params.md#param-trusted-peers-pop)，其中必須包含每個驗證節點的持有證明

`iroha3d --config <file> --check-config` 會回報與 `public_key` 不相符的私鑰。

如有疑問，請[產生新的金鑰對](/zh-hant/guide/security/generating-cryptographic-keys.md)。
