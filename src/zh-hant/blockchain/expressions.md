---
translation_locale: zh-hant
translation_source: /blockchain/expressions.md
translation_source_hash: 4d8b08b24d706210d724dfdf68b033f0cf1943a749eb7e1d8c760b7503c6a442
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 運算式、條件與邏輯 {#expressions-conditionals-logic}

[Iroha 特殊指令](./instructions.md)包含的是確切的值，而不是運算式。`Transfer` 指明一個來源、一個目的地與一個金額，其結果不是成功就是失敗。需要計算、條件，或依帳本狀態做出決定時，請選擇本頁介紹的其中一種工具。

| 您想要 | 使用 |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 執行多個步驟，且要求全部套用或全部不套用 | 包含多個指令的單筆交易，或 `Batch` |
| 在鏈上計算值或進行分支判斷 | 以 Kotodama 撰寫的[智慧合約](./smart-contracts.md) |
| 在某件事發生時做出反應 | 搭配[事件篩選器](./filters.md)的[觸發器](./triggers.md) |
| 在條件滿足之前保留資產 | [原生資產託管](./escrow.md) |
| 只允許特定帳戶執行某項操作 | [權限與角色](./permissions.md) |
| 依帳本外部的資料做決定 | 在應用程式中計算，然後送出帶有確切值的指令 |

## 不使用合約的條件 {#conditions-without-a-contract}

指令會檢查自己的先決條件。對不存在的資產定義執行 `Mint` 會失敗，以超過餘額的金額執行 `Transfer` 也會失敗。只要有一個指令失敗，整筆交易就會遭到拒絕，因此請將彼此相依的指令放在同一筆交易中。

請勿以[查詢](./queries.md)讀取狀態，然後假設狀態會維持不變。在您的交易執行之前，其他交易可能已改變狀態。請讓指令或合約在執行時檢查條件。

## 合約中的條件 {#conditions-in-a-contract}

Kotodama 具有算術、比較與邏輯運算子、`if` 以及迴圈。此合約會為每杯咖啡回傳 10 點，並拒絕計算負數：

```kotodama
seiyaku CoffeeClub {
    fn points(int coffees) -> int {
        if coffees < 0 {
            return 0;
        }
        return coffees * 10;
    }

    view fn quote(int coffees) authorize(anyone) -> int {
        return points(coffees: coffees);
    }
}
```

`quote` 是唯讀進入點：任何人都可以呼叫，而且它不會變更任何內容。每個驗證節點都以相同的輸入執行相同的位元組碼，因此都會得到相同的結果。如何編譯、部署及呼叫合約，請參閱[智慧合約](./smart-contracts.md)。
