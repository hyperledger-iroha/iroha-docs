---
translation_locale: zh-hant
translation_source: /reference/naming.md
translation_source_hash: 1a648111770bb75b100a4935c879ed8eb3cfa794fcdf535743d5886d33895dfb
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 命名慣例 {#naming-conventions}

帳戶、網域、資產與其他物件都使用相同的名稱規則。本頁列出名稱可以包含的字元，並說明名稱如何組合成別名與識別碼。

## 名稱的規則 {#rules-for-a-name}

名稱必須：

- 包含至少 1 個、最多 255 個位元組的 UTF-8
- 不含空白字元、控制字元或會變更文字方向的字元
- 不含任何保留字元 `@`、`#` 與 `$`
- 已採用 Unicode 的組合形式 NFC。Iroha 會拒絕 `e` 後接組合重音符號的寫法，而接受單一字元 `é`。它不會為您轉換文字。

名稱區分大小寫。

網域與資料空間標籤的規則更嚴格，因為它們遵循網際網路主機名稱的規則。每個標籤有 1–63 個字元，使用小寫，且只包含 ASCII 字母、數字與連字號。請先將國際化名稱轉換為 `xn--` 形式。

## 分隔符號 {#separators}

分隔符號將名稱連接成較長的識別碼：

| 分隔符號 | 用途 | 形式 | 範例 |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.` | 資料空間中的網域 | `domain.dataspace` | `wonderland.universal` |
| `@` | 帳戶別名 | `name@dataspace` 或 `name@domain.dataspace` | `alice@wonderland.universal` |
| `#` | 資產定義別名 | `name#dataspace` 或 `name#domain.dataspace` | `usd#wonderland.universal` |
| `#` | 帳戶中單一資產的餘額 | `definition#account`，資料空間餘額則另加 `#dataspace:<id>` | 請參閱[資產](/zh-hant/blockchain/assets.md) |
| `$` | NFT | `name$domain.dataspace` | `ticket$wonderland.universal` |
| `$` | 現實世界資產批次 | `hash$domain.dataspace` | 請參閱 [RWA](/zh-hant/blockchain/rwas.md) |
| `::` | 合約別名 | `name::dataspace` 或 `name::domain.dataspace` | `router::dex.universal` |

別名是指向物件的易讀標籤。標籤可以改為指向其他物件，但規範 ID 無法變更：

- 帳戶 ID 是 [I105 位址](./i105.md)，而不是名稱。
- 資產定義 ID 是 Base58 字串。

如果付款或權限取決於規範 ID，請儲存該規範 ID；每次接受他人提供的別名時，請重新解析。

## 在 Taira 上試用 {#try-it-on-taira}

將公開資產別名解析為其規範的資產定義 ID：

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

將該結果與資產定義清單比較：

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

如果 Taira 上沒有使用該別名的資產，第一個命令會回傳錯誤。請從第二份清單中選擇一個別名，然後再試一次。
