---
translation_locale: zh-hant
translation_source: /guide/index.md
translation_source_hash: 7e687d88c968c38c1d459f20550a2dbc46d123f4e1c79bd32910b831aea81eac
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 指南 {#guide}

當您要建置、維運 Iroha 或與其整合時，請使用本節。先從 SDK 教學開始建立第一個用戶端，再閱讀最佳實務與維運參考，然後才部署到共用網路。

[建立一個應用程式](/zh-hant/guide/applications.md)

## 章節 {#sections}

| 章節 | 用途 |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| [SDK 教學](/zh-hant/guide/tutorials/) | 各語言專屬的用戶端設定與範例應用程式 |
| [最佳實務](/zh-hant/guide/best-practices/) | 開發、部署、維運、安全性與發布的正式環境指引 |
| [設定與管理](/zh-hant/guide/configure/overview.md) | 本機對等節點設定、創世區塊、用戶端設定、金鑰與對等節點管理 |
| [安全性](/zh-hant/guide/security/) | 金鑰處理、維運安全、VPN、詐欺監控與良好的權限管理習慣 |
| [進階維運](/zh-hant/guide/advanced/metrics.md) | 指標、效能檢查、混沌測試、熱重新載入與裸機維運 |

## 建議路徑 {#recommended-path}

1. [安裝 Iroha 3](/zh-hant/get-started/install-iroha.md) 並[啟動本機網路](/zh-hant/get-started/launch-iroha.md)。
2. 選擇一份 [SDK 教學](/zh-hant/guide/tutorials/)，並送出一筆小型交易。
3. 在規劃應用程式 API 之前，先閱讀[應用程式開發](/zh-hant/guide/best-practices/application-development.md)與[資料建模](/zh-hant/guide/best-practices/data-modeling.md)。
4. 在執行共用網路或正式環境網路之前，運用[網路部署](/zh-hant/guide/best-practices/network-deployment.md)、[維運](/zh-hant/guide/best-practices/operations.md)與[安全性與存取](/zh-hant/guide/best-practices/security-and-access.md)。
5. 從本機開發推進至 Taira、Minamoto 或其他實際部署時，遵循[發布準備](/zh-hant/guide/best-practices/release-readiness.md)。
