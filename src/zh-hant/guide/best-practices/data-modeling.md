---
translation_locale: zh-hant
translation_source: /guide/best-practices/data-modeling.md
translation_source_hash: 0d75717181cf9b5931d9330e9b774c4909ea9a3dd90d56d23854fa22aea5f02a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 資料建模 {#data-modeling}

帳本資料應圍繞擁有權、移轉行為、權限邊界與查詢模式來建模。請選擇能夠支援可稽核性與確定性執行的最小鏈上表示法。

## 網域與帳戶 {#domains-and-accounts}

- 使用網域表示行政與政策邊界。網域名稱應保持穩定，因為它們會出現在帳戶別名與資產別名中。帳戶 ID 不包含網域。
- 避免讓單一帳戶承擔互不相關的責任。使用者、服務、觸發器、維運人員與費用贊助者應使用不同的帳戶。
- 在設定與測試中使用規範的帳戶與網域識別碼。Iroha 名稱在規範剖析後區分大小寫。
- 讓測試與正式環境的身分，在名稱、網域與設定檔路徑上能夠明顯區分。

請參閱[網域](/zh-hant/blockchain/domains.md)、[帳戶](/zh-hant/blockchain/accounts.md)與[命名慣例](/zh-hant/reference/naming.md)。

## 資產與 NFT {#assets-and-nfts}

- 對同質化餘額與可移轉的數量使用數值資產。
- 對具有唯一擁有者的記錄使用 NFT 或領域專屬的物件。
- 避免只在中繼資料中編碼承載價值的狀態。資產與 NFT 提供中繼資料所沒有的生命週期事件、移轉語意與權限檢查。
- 在向應用程式公開資產之前，先定義精確度、供應政策、發行方責任，以及銷毀與鑄造的授權主體。

請參閱[資產](/zh-hant/blockchain/assets.md)、[NFT](/zh-hant/blockchain/nfts.md) 與[現實世界資產（RWA）](/zh-hant/blockchain/rwas.md)。

## 中繼資料 {#metadata}

- 使用中繼資料存放帳本物件的精簡屬性，例如標籤、整合 ID、政策旗標、雜湊、URI 或以內容定址的參照。
- 讓中繼資料鍵保持穩定並加以記錄。在用戶端依賴鍵名稱之後才變更鍵名稱，會造成遷移問題。
- 不要將大型文件、日誌、使用者的私人資料或頻繁變動的應用程式狀態直接儲存在中繼資料中。
- 當中繼資料指向鏈外資料時，請儲存可驗證的參照，例如內容雜湊、URI、SoraFS 路徑、資訊清單參照或精簡的承諾。

請參閱[中繼資料與帳本儲存方式的選擇](/zh-hant/guide/configure/metadata-and-store-assets.md)與[中繼資料](/zh-hant/blockchain/metadata.md)。

## 依模型設計權限 {#permissions-by-model}

- 圍繞業務操作設計角色，而不是圍繞實作上的便利。以職務或服務命名的角色，比以廣泛技術能力命名的角色更容易稽核。
- 將權限權杖的範圍限縮至能滿足工作流程的最小物件。
- 將鑄造、銷毀、對等節點管理、執行器變更、觸發器管理與中繼資料變更的權限，視為高影響權限。
- 在上線之前決定由誰持有全網路範圍的權限。在預設執行器下，其中部分權限只能由創世區塊授予，包括 `CanManagePeers`、`CanManageRoles` 與 `CanUpgradeExecutor`。
- 為暫時性權限加入明確的撤銷與輪替程序。

請參閱[權限](/zh-hant/blockchain/permissions.md)與[權限權杖](/zh-hant/reference/permissions.md)。

## 查詢設計 {#query-shape}

- 選擇能支援應用程式最常用查詢的識別碼與中繼資料鍵。
- 對大範圍的結果集進行分頁，並避免讓使用者介面的一般動作需要不受限制地掃描整個帳本。
- 只要鏈外索引用於關鍵的應用程式行為，就應確保可以從帳本資料與事件重建這些索引。
