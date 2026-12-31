---
translation_locale: zh-hant
translation_source: /index.md
translation_source_hash: 2ec2ad659514f1262798ae8cd29b444f08f083d09938e7c18f55a7f2a8072b43
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6

layout: home

hero:
  name: Hyperledger Iroha 3
  text: "說明文件"
  tagline: "了解帳本的運作方式、執行自己的網路，並在 SORA Nexus 上進行開發"
  image:
    src: /icon.svg
    alt: "Hyperledger Iroha 3 標誌"
  actions:
    - theme: brand
      text: "開始使用"
      link: /zh-hant/get-started/
    - theme: alt
      text: "了解運作方式"
      link: /zh-hant/blockchain/iroha-explained

journey:
  title: "從簽署到最終狀態"
  details: "帳本的每一項變更都會經過相同的路徑。您可以跟著一筆交易走過整個網路，也可以選取其中一個步驟深入了解。"
  steps:
    - title: "用戶端簽署交易，並將其傳送至 Torii，也就是對等節點的網路閘道。"
    - title: "Torii 檢查簽章、網路與限制，然後將交易放入佇列。"
    - title: "Sumeragi 領導者取出佇列中的交易，向驗證節點委員會提議下一個區塊。"
    - title: "驗證節點執行區塊、投票並提交。世界狀態隨之更新，Kura 則儲存該區塊。"
    - title: "事件會回報已提交的結果，用戶端由此得知交易已最終確認。"

capabilities:
  title: "Iroha 的功能"
  details: "平台的各個領域，以及對應的說明頁面。"
  groups:
    - crest: sumeragi
      title: "共識與擴展"
      items:
        - title: "Sumeragi 共識"
          link: /zh-hant/blockchain/consensus
        - title: "通道與資料空間"
          link: /zh-hant/blockchain/lanes-and-dataspaces
        - title: "驗證節點與質押"
          link: /zh-hant/blockchain/staking
        - title: "世界狀態與區塊儲存"
          link: /zh-hant/blockchain/world
    - crest: asset
      title: "資產與記錄"
      items:
        - title: "資產"
          link: /zh-hant/blockchain/assets
        - title: "NFT"
          link: /zh-hant/blockchain/nfts
        - title: "現實世界資產"
          link: /zh-hant/blockchain/rwas
        - title: "金融工具"
          link: /zh-hant/blockchain/financial-instruments
    - crest: account
      title: "帳戶與存取"
      items:
        - title: "帳戶與別名"
          link: /zh-hant/blockchain/accounts
        - title: "網域"
          link: /zh-hant/blockchain/domains
        - title: "權限與角色"
          link: /zh-hant/blockchain/permissions
        - title: "多重簽章帳戶"
          link: /zh-hant/cookbook/multisig
    - crest: ivm
      title: "合約與自動化"
      items:
        - title: "智慧合約"
          link: /zh-hant/blockchain/smart-contracts
        - title: "觸發器"
          link: /zh-hant/blockchain/triggers
        - title: "事件"
          link: /zh-hant/blockchain/events
        - title: "Musubi 套件"
          link: /zh-hant/guide/tutorials/musubi
    - crest: bank
      title: "支付與結算"
      items:
        - title: "支付"
          link: /zh-hant/blockchain/payments
        - title: "原生託管"
          link: /zh-hant/blockchain/escrow
        - title: "跨資料空間結算"
          link: /zh-hant/get-started/atomic-private-settlement
        - title: "費用贊助"
          link: /zh-hant/get-started/private-dataspace-fee-sponsor
    - crest: shield
      title: "隱私與證明"
      items:
        - title: "匿名交易"
          link: /zh-hant/blockchain/anonymous-transactions
        - title: "隱私識別碼"
          link: /zh-hant/blockchain/ram-lfe
        - title: "FastPQ 執行證明"
          link: /zh-hant/blockchain/fastpq
    - crest: parliament
      title: "治理與維運"
      items:
        - title: "議會與不停機升級"
          link: /zh-hant/blockchain/governance
        - title: "建立並執行網路"
          link: /zh-hant/guide/configure/peer-management
        - title: "設定"
          link: /zh-hant/guide/configure/overview
        - title: "指標"
          link: /zh-hant/guide/advanced/metrics
    - crest: bridge
      title: "SORA Nexus 服務"
      items:
        - title: "雲端、儲存與串流"
          link: /zh-hant/blockchain/sora-nexus-services
        - title: "連接其他鏈的跨鏈橋"
          link: /zh-hant/blockchain/interoperability
        - title: "Kaigi 通話"
          link: /zh-hant/guide/tutorials/kaigi
        - title: "錢包連線"
          link: /zh-hant/cookbook/wallet-connect
    - crest: norito
      title: "開發者工具"
      items:
        - title: "適用於六種平台的 SDK"
          link: /zh-hant/guide/tutorials/
        - title: "Torii API"
          link: /zh-hant/reference/torii-endpoints
        - title: "Norito 資料格式"
          link: /zh-hant/reference/norito
        - title: "命令列用戶端"
          link: /zh-hant/get-started/operate-iroha-via-cli

nexusPortal:
  eyebrow: SORA Nexus
  title: "在 Iroha 3 / SORA Nexus 上開發"
  details: "從 Taira 測試網開始，了解目前的交易流程，並運用主題明確的範例建置應用程式。"
  primaryAction:
    text: "從 Taira 開始"
    link: /zh-hant/get-started/sora-nexus-dataspaces
  secondaryAction:
    text: "瀏覽實作範例"
    link: /zh-hant/cookbook/
  recipes:
    title: "熱門範例"
    items:
      - title: "提交並驗證交易"
        link: /zh-hant/cookbook/submit-and-verify-transactions
      - title: "移轉同質化資產"
        link: /zh-hant/cookbook/fungible-assets
      - title: "查詢帳本狀態"
        link: /zh-hant/cookbook/query-ledger-state
      - title: "串流接收事件"
        link: /zh-hant/cookbook/stream-events

features:
  - icon:
      dark: /start.svg
      light: /start-light.svg
    title: "開始使用"
    details: "建置目前的工作區、啟動本機網路，並開始使用 Iroha 3 CLI"
    link: /zh-hant/get-started/
  - icon:
      dark: /build.svg
      light: /build-light.svg
    title: "指南"
    details: "查閱 SDK、最佳實務、設定、安全性與維運人員工作流程"
    link: /zh-hant/guide/
  - icon:
      dark: /explained.svg
      light: /explained-light.svg
    title: "架構"
    details: "了解 Torii、Sumeragi、Norito、IVM 與 SORA Nexus 資料空間模型"
    link: /zh-hant/blockchain/iroha-explained
  - icon:
      dark: /reference.svg
      light: /reference-light.svg
    title: "參考"
    details: "查閱目前的二進位檔、創世區塊、Torii 與相容性參考頁面"
    link: /zh-hant/reference/
footer: true
---

<hr style="margin-top: 3rem;">
<p style="font-weight: 200; font-size: 0.875rem;">Hyperledger Iroha 是 <a href="https://www.lfdecentralizedtrust.org/projects/tag/ledger-technology" target="_blank">LF Decentralized Trust</a> 的一部分。更多資訊請造訪 <a href="https://iroha.tech/" target="_blank">iroha.tech</a>。</p>
