---
translation_locale: zh-hant
translation_source: /guide/security/vpn.md
translation_source_hash: 10d5236f3c1b252f5b90347791580363e4fae1e5d306fc2aacdfffdf8cf94e9e
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 虛擬私人網路 {#virtual-private-networks}

<abbr title="Virtual Private Network">VPN</abbr> 是一種網路控制措施，用來限制誰可以連線至 Iroha 服務。它最適合私有與聯盟部署，在這類部署中，驗證節點、應用程式後端與維運人員應透過私有位址通訊，而不是透過開放的網際網路路由。

VPN 不能取代 Iroha 對等節點金鑰、帳戶金鑰、權限、防火牆規則、監控或安全的金鑰儲存。請將它視為部署邊界中的一層：VPN 縮小網路可連線的範圍，而由 Iroha 設定與治理決定信任哪些對等節點與帳戶。

## 何時使用 VPN {#when-to-use-a-vpn}

在下列情況使用 VPN：

- 驗證節點由不同組織維運，或位於不同的代管環境
- Torii 應只供應用程式後端、維運人員或受信任的用戶端連線
- 指標、日誌、SSH 或其他管理端點必須留在私有的維運網路上
- 測試或預備網路應具備類似正式環境的存取控制，但不暴露公開端點

並非每個部署都需要 VPN。公開網路可以有意透過公開閘道、負載平衡器或反向代理公開 Torii。即使在這種情況下，仍應盡可能將驗證節點的點對點流量與管理端點留在受限制的網路上。

::: tip

瀏覽器 VPN 只保護來自該瀏覽器的流量。除非 `iroha3d`、CLI、SDK、SSH、指標或備份的處理程序也經由同一個私有網路路由，否則它不會保護這些流量。

:::

## 部署模式 {#deployment-pattern}

若要建立私有的驗證節點網狀網路，請為每個驗證節點指派固定的 VPN 位址或私有 DNS 名稱。建立每個節點時傳入 VPN 位址：

```bash
kagami node init --dir ./node \
  --public-address 10.20.0.11:1337 --api-address 10.20.0.11:8080
```

接著，`kagami network create` 會將所有 VPN 位址寫入共用的 `network.toml`：

```toml
trusted_peers = [
  "PUBLIC_KEY_1@10.20.0.11:1337",
  "PUBLIC_KEY_2@10.20.0.12:1337",
  "PUBLIC_KEY_3@10.20.0.13:1337",
  "PUBLIC_KEY_4@10.20.0.14:1337",
]
```

在每個節點各自的 `config.toml` 中，也要將點對點接聽程式繫結至 VPN 位址。`kagami node init` 會將其繫結至所有介面，即 `0.0.0.0`：

```toml
[network]
address = "10.20.0.11:1337"
public_address = "10.20.0.11:1337"

[torii]
address = "10.20.0.11:8080"
```

在 `network.address` 與 `network.public_address` 中，使用指派給目前對等節點的位址。`trusted_peers` 中的位址必須能從每個對等節點的 VPN 路由表連線到達。

用戶端與 CLI 設定應指向可透過 VPN 或受控內部閘道連線的 Torii 端點：

```toml
torii_url = "http://10.20.0.11:8080"
```

如果 Torii 必須可從 VPN 外部使用，請將它置於提供 TLS、身分驗證、速率限制與日誌記錄的反向代理或負載平衡器之後。避免將原始的點對點連接埠或管理端點直接公開到公用網際網路。

## 防火牆規則 {#firewall-rules}

即使已有 VPN，仍應使用主機與雲端防火牆規則：

| 服務 | 建議的存取範圍 |
| --- | --- |
| 點對點連接埠 | 僅限其他驗證節點的 VPN 位址 |
| Torii | 應用程式後端、維運人員或受信任用戶端的 VPN 範圍 |
| 指標與健康檢查 | 維運網路上的監控系統 |
| SSH 與管理 | 堡壘主機、特權維運人員的 VPN 範圍，或緊急存取程序 |
| 備份與儲存複寫 | 私有網路上的備份系統 |

預設拒絕的規則比寬鬆的允許規則更容易稽核。當新的對等節點加入網路時，先更新 VPN 成員資格與防火牆允許清單，再啟動該對等節點。

## 維運檢查清單 {#operational-checklist}

- 選擇經過稽核且持續維護的 VPN 實作，例如 WireGuard、IPsec，或組織核准的受管私有網路。
- 為每部主機與每位維運人員使用唯一的 VPN 認證資訊。不要在驗證節點之間共用 VPN 金鑰。
- 將 VPN 認證資訊與 Iroha 私鑰及創世區塊簽署資料分開存放。
- 監控 VPN 延遲、封包遺失、重新連線與路由變更。共識對持續的網路不穩定很敏感。
- 測試有效 MTU。封包分段可能看起來像是間歇性的對等節點或 Torii 故障。
- 記錄哪些 VPN 範圍可以連線至點對點、Torii、指標、SSH 與備份端點。
- 當主機、維運人員帳戶或組織離開網路時，輪替 VPN 認證資訊。
- 避免以單一 VPN 閘道作為驗證節點之間的唯一路由。正式環境網路應規劃備援閘道或站對站路由。
- 將 VPN 故障納入事故應變演練，讓維運人員知道何時應區分網路分割與 Iroha 處理程序故障。

## 相關頁面 {#related-pages}

- [安全原則](/zh-hant/guide/security/security-principles.md)
- [維運安全](/zh-hant/guide/security/operational-security.md)
- [網路部署金鑰](/zh-hant/guide/configure/keys-for-network-deployment.md)
- [對等節點管理](/zh-hant/guide/configure/peer-management.md)
- [對等節點設定參考](/zh-hant/reference/peer-config/index.md)
