---
translation_locale: zh-hant
translation_source: /guide/configure/metadata-and-store-assets.md
translation_source_hash: 444ea6dbe14a1169815a19ec28b1dcb3888e9561718e348b5e46077ac2e56174
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 中繼資料與帳本儲存方式的選擇 {#metadata-and-ledger-storage-choices}

Iroha 3 資料模型沒有用於任意鍵值資料的獨立 `Store` 資產型別。請使用下列儲存方式。

## 中繼資料 {#metadata}

對於屬於某個帳本物件的小型 JSON 欄位，請使用[中繼資料](/zh-hant/blockchain/metadata.md)：

- 顯示名稱與標籤
- 整合 ID
- 小型的政策旗標
- 指向較大型酬載的雜湊、URI、CID 或 SoraFS 路徑

中繼資料是世界狀態的一部分，並會隨擁有它的物件一併回傳。請讓鍵保持穩定、值保持精簡，並明確設定權限。不要將大型文件、日誌或頻繁變動的應用程式狀態直接儲存在中繼資料中。

## 數值資產與 NFT {#numeric-assets-and-nfts}

當狀態具有價值時，請使用[資產](/zh-hant/blockchain/assets.md)與 [NFT](/zh-hant/blockchain/nfts.md)：

- 同質化餘額使用數值資產
- 具有唯一擁有者的記錄使用 NFT
- 當作用中的資料模型提供時，使用 [RWA](/zh-hant/blockchain/rwas.md) 與其他領域專屬的物件

資產與 NFT 有自己的 ID、生命週期事件、移轉行為與權限檢查。當擁有權、稀缺性或移轉歷史記錄很重要時，它們比中繼資料更合適。

## 鏈外資料 {#off-chain-data}

大型或可變的酬載請使用鏈外儲存。鏈上只儲存穩定的參照，例如：

- 內容雜湊
- 一 URI
- SoraFS 路徑或資訊清單參照
- 應用程式證明所使用的精簡承諾

這可以讓世界狀態檢視（WSV）保持精簡，同時仍讓應用程式能夠驗證鏈外酬載是否與鏈上參照相符。

## 選擇儲存位置 {#choosing-a-location}

請依照以下經驗法則：

- 如果是帳本物件的精簡屬性，請使用中繼資料。
- 如果具有價值或可以移轉，請將其建模為資產、NFT 或領域專屬的物件。
- 如果資料量大、頻繁變動或為應用程式私有，請儲存在 WSV 之外，並在鏈上放置可驗證的參照。

有關中繼資料權限，請參閱[權限權杖](/zh-hant/reference/permissions.md)。
